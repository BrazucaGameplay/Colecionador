import test from 'node:test';
import assert from 'node:assert/strict';
import DemonAltarSystem from '../src/systems/progression/DemonAltarSystem.js';
import { WAIFU_CATALOG } from '../src/data/waifus/catalog.js';

test('sacrifício usa o comando protegido e não altera o estado local antes da confirmação', async () => {
  const card = { instanceId: 'waifu-local-test', waifuId: WAIFU_CATALOG[0].id, quality: 'D' };
  const inventory = { getQuantity: () => 7 };
  let commandArgs = null;
  const system = new DemonAltarSystem({
    collectionStore: { get: id => id === card.instanceId ? card : null },
    house: { getAvailableCards: () => [card] },
    inventory,
    canUse: () => true,
    command: async (...args) => {
      commandArgs = args;
      return { changed: true, consumedCount: 1, reward: 5, balance: 12 };
    }
  });

  const result = await system.sacrifice([card.instanceId]);
  assert.deepEqual(commandArgs, ['waifu.sacrifice', { instanceIds: [card.instanceId] }]);
  assert.equal(result.changed, true);
  assert.equal(system.getBalance(), 7);
  assert.equal(system.pending, false);
});

test('sacrifício é bloqueado quando o comando protegido não está disponível', async () => {
  const card = { instanceId: 'waifu-local-test', waifuId: WAIFU_CATALOG[0].id, quality: 'D' };
  const system = new DemonAltarSystem({
    collectionStore: { get: id => id === card.instanceId ? card : null },
    house: { getAvailableCards: () => [card] },
    inventory: { getQuantity: () => 0 },
    canUse: () => true
  });
  assert.deepEqual(await system.sacrifice([card.instanceId]), {
    changed: false, reason: 'command-unavailable'
  });
});
