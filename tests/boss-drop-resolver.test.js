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
