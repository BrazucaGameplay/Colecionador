import test from 'node:test';
import assert from 'node:assert/strict';
import { executeProgressionCommand, initializeProtectedState, mergeClientState } from '../backend/worker/src/progression.js';
import { DEFAULT_CHARACTER_SKIN } from '../src/data/characters/CharacterSkinCatalog.js';
import { getDemonAltarReward } from '../src/data/economy/demon-altar.js';

function createCommandDatabase() {
  return {
    prepare(sql) {
      return {
        sql,
        params: [],
        bind(...params) { this.params = params; return this; },
        async first() { return null; }
      };
    },
    async batch(statements) {
      return statements.map(() => ({ meta: { changes: 1 } }));
    }
  };
}

test('Novato é a carta inicial e a coleção permanece única e protegida', () => {
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    skinCards: ['skin_01', 'skin_2', 'skin_2'],
    selectedSkinId: 'skin_2'
  });
  const merged = mergeClientState(state, {
    skinCards: ['skin_novato'],
    selectedSkinId: 'skin_2'
  });
  assert.deepEqual(merged.skinCards, [DEFAULT_CHARACTER_SKIN, 'skin_01', 'skin_2']);
  assert.equal(merged.selectedSkinId, 'skin_2');
});

test('seleção não pode apontar para uma carta que a conta não possui', () => {
  const state = initializeProtectedState({ progressionAuthorityVersion: 1 });
  const merged = mergeClientState(state, { selectedSkinId: 'skin_2' });
  assert.deepEqual(state.skinCards, ['skin_novato']);
  assert.equal(merged.selectedSkinId, 'skin_novato');
});

test('migração transfere Skin 2 sem remover a carta inicial Novato', () => {
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    activeWaifuSkinIds: ['slime-skin-transformation']
  });
  assert.deepEqual(state.skinCards, ['skin_novato', 'skin_2']);
  assert.equal(state.selectedSkinId, 'skin_2');
  assert.equal('activeWaifuSkinIds' in state, false);
});

test('servidor bloqueia a compra de todas as skins pela Loja', async () => {
  const db = { DB: createCommandDatabase() };
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    inventoryGold: 100,
    skinCards: ['skin_novato', 'skin_01'],
    selectedSkinId: 'skin_01'
  });
  for (const [index, skinId] of ['skin_01', 'skin_2', 'skin_lobo'].entries()) {
    await assert.rejects(
      executeProgressionCommand(db, 'uid-test', {
        commandId: 'b0f2b02c-0ed2-4c0b-a3b4-5ed48c5d4b' + (20 + index),
        type: 'skin.purchase',
        expectedRevision: 0,
        payload: { skinId }
      }, { state, revision: 0 }),
      error => error.code === 'INVALID_SKIN_PURCHASE'
    );
  }
  assert.equal(state.inventoryGold, 100);
  assert.deepEqual(state.skinCards, ['skin_novato', 'skin_01']);
  assert.equal(state.selectedSkinId, 'skin_01');
});

test('qualidade Rainha rende 50 Moedas Demoníacas no cálculo do Altar', async () => {
  const definition = (await import('../src/data/waifus/catalog.js')).WAIFU_CATALOG[0];
  assert.equal(getDemonAltarReward({ waifuId: definition.id, quality: 'Rainha' }), 50);
  assert.equal(getDemonAltarReward({ waifuId: definition.id, quality: 'S' }), 50);
});

test('sacrifício remove cartas e credita Moedas Demoníacas na transação protegida', async () => {
  const definition = (await import('../src/data/waifus/catalog.js')).WAIFU_CATALOG[0];
  const card = {
    instanceId: 'waifu-sacrifice-test',
    waifuId: definition.id,
    quality: 'Rainha',
    intimacy: { level: 1, experience: 0, experienceToNextLevel: 100 }
  };
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    waifus: [card],
    waifuIntimacy: { [card.instanceId]: card.intimacy },
    waifuHouseSlots: Array(12).fill(null),
    inventoryItems: { 'demon-coin': 5 }
  });
  const reward = getDemonAltarReward(card);
  assert.equal(reward, 50);
  const response = await executeProgressionCommand(
    { DB: createCommandDatabase() },
    'uid-sacrifice-test',
    {
      commandId: 'b0f2b02c-0ed2-4c0b-a3b4-5ed48c5d4b21',
      type: 'waifu.sacrifice',
      expectedRevision: 0,
      payload: { instanceIds: [card.instanceId] }
    },
    { state, revision: 0 }
  );
  assert.equal(response.result.changed, true);
  assert.equal(response.result.consumedCount, 1);
  assert.equal(response.result.reward, reward);
  assert.equal(response.account.state.waifus.length, 0);
  assert.equal(response.account.state.inventoryItems['demon-coin'], 5 + reward);
  assert.equal(response.account.state.waifuIntimacy[card.instanceId], undefined);
});

test('servidor rejeita sacrifício de carta alocada na Casa sem alterar a conta', async () => {
  const definition = (await import('../src/data/waifus/catalog.js')).WAIFU_CATALOG[0];
  const card = { instanceId: 'waifu-housed-test', waifuId: definition.id, quality: 'D' };
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    waifus: [card],
    waifuHouseSlots: [card.instanceId, ...Array(11).fill(null)],
    inventoryItems: { 'demon-coin': 5 }
  });
  await assert.rejects(
    executeProgressionCommand(
      { DB: createCommandDatabase() },
      'uid-sacrifice-test',
      {
        commandId: 'b0f2b02c-0ed2-4c0b-a3b4-5ed48c5d4b22',
        type: 'waifu.sacrifice',
        expectedRevision: 0,
        payload: { instanceIds: [card.instanceId] }
      },
      { state, revision: 0 }
    ),
    error => error.code === 'CARD_UNAVAILABLE'
  );
  assert.equal(state.waifus.length, 1);
  assert.equal(state.inventoryItems['demon-coin'], 5);
});
