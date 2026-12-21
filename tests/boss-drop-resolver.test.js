import test from 'node:test';
import assert from 'node:assert/strict';
import { rollBossDrops } from '../src/systems/bosses/BossDropResolver.js';

test('Bosses concedem Gold fixo em quantidades superiores às dos monstros comuns', () => {
  const expected = {
    'sentinela-caido': 250,
    'guardiao-do-pantano': 400,
    'guardiao-da-floresta': 500,
    'gigante-de-gelo-anciao': 1000,
    'northern-gothic-war-chieftain': 1500
  };
  for (const [bossId, amount] of Object.entries(expected)) {
    const gold = rollBossDrops(bossId, { random: () => 0.999999 }).find(entry => entry.kind === 'gold');
    assert.deepEqual(gold, { kind: 'gold', dropId: bossId + '-gold', amount });
  }
});

test('todo Boss concede Troféu Boss, incluindo Vigia do Pântano e Tharion', () => {
  const bossIds = [
    'sentinela-caido',
    'guardiao-do-pantano',
    'guardiao-da-floresta',
    'gigante-de-gelo-anciao',
    'northern-gothic-war-chieftain'
  ];
  for (const bossId of bossIds) {
    const trophy = rollBossDrops(bossId, { random: () => 0.999999 }).find(entry => entry.itemId === 'boss-trophy');
    assert.deepEqual(trophy, {
      kind: 'item',
      dropId: bossId + '-boss-trophy',
      itemId: 'boss-trophy',
      name: 'Troféu Boss'
    });
  }
});

test('Tharion concede Coração de Gelo e o Vigia concede Olho', () => {
  const random = () => 0.999999;
  const tharionDrops = rollBossDrops('northern-gothic-war-chieftain', { random });
  const watcherDrops = rollBossDrops('guardiao-do-pantano', { random });
  assert.equal(tharionDrops.filter(entry => entry.itemId === 'ice-heart').length, 1);
  assert.equal(watcherDrops.filter(entry => entry.itemId === 'swamp-watcher-eye').length, 1);
  assert.equal(tharionDrops.some(entry => entry.itemId === 'swamp-watcher-eye'), false);
  assert.equal(watcherDrops.some(entry => entry.itemId === 'ice-heart'), false);
});
