import test from 'node:test';
import assert from 'node:assert/strict';
import { rollBossDrops } from '../src/systems/bosses/BossDropResolver.js';
function sequence(...values) { let index = 0; return () => values[index++] ?? 0.999999; }
test('Sentinela Caído concede Azrathia, mas não concede Orca', () => {
 const drops = rollBossDrops('sentinela-caido', { random: sequence(0.199999, 0.999999) });
 assert.deepEqual(drops.map(drop => drop.waifuId), ['azrathia']);
 assert.deepEqual(rollBossDrops('sentinela-caido', { random: sequence(0.2) }), []);
});
