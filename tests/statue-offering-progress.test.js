import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceStatueOffering,
  normalizeStatueOffering,
  STATUE_REQUIRED_CARDS
} from '../src/systems/progression/StatueOfferingProgress.js';

test('a oferenda mantém o progresso parcial e reinicia ao completar 20 cartas', () => {
  assert.equal(STATUE_REQUIRED_CARDS, 20);
  assert.deepEqual(normalizeStatueOffering({ offeredCount: 7 }), { offeredCount: 7 });
  assert.deepEqual(advanceStatueOffering({ offeredCount: 7 }, 12), { offeredCount: 19, rewarded: false });
  assert.deepEqual(advanceStatueOffering({ offeredCount: 19 }, 1), { offeredCount: 0, rewarded: true });
});

test('a estátua permite ciclos consecutivos sem limite de recompensas', () => {
  let offering = { offeredCount: 0 };
  let rewards = 0;
  for (let cycle = 0; cycle < 4; cycle += 1) {
    const result = advanceStatueOffering(offering, STATUE_REQUIRED_CARDS);
    offering = { offeredCount: result.offeredCount };
    if (result.rewarded) rewards += 1;
  }
  assert.equal(rewards, 4);
  assert.deepEqual(offering, { offeredCount: 0 });
});

test('progresso antigo já concluído inicia um novo ciclo sem bloquear a estátua', () => {
  assert.deepEqual(normalizeStatueOffering({ offeredCount: 20, completed: true }), { offeredCount: 0 });
  assert.deepEqual(normalizeStatueOffering({ offeredCount: 43, completed: true }), { offeredCount: 3 });
});

test('não aceita quantidade inválida ou acima do restante do ciclo', () => {
  assert.throws(() => advanceStatueOffering({ offeredCount: 19 }, 2), RangeError);
  assert.throws(() => advanceStatueOffering({ offeredCount: 0 }, 0), RangeError);
});
