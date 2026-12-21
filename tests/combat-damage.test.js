import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDamageAfterDefense,
  calculateDamageReduction,
  MAX_DEFENSE_DAMAGE_REDUCTION
} from '../src/entities/combat-damage.js';

test('defesa equivalente ao dano reduz o golpe pela metade', () => {
  assert.equal(calculateDamageReduction(100, 100), 0.5);
  assert.equal(calculateDamageAfterDefense(100, 100), 50);
});

test('armadura é mais eficiente contra golpes menores e menos eficiente contra golpes fortes', () => {
  assert.equal(calculateDamageAfterDefense(55, 100), 35);
  assert.equal(calculateDamageAfterDefense(100, 100), 50);
  assert.equal(calculateDamageAfterDefense(200, 100), 133);
  assert.ok(calculateDamageReduction(55, 100) > calculateDamageReduction(100, 100));
  assert.ok(calculateDamageReduction(100, 100) > calculateDamageReduction(200, 100));
});

test('penetração reduz a armadura antes da mitigação', () => {
  assert.equal(calculateDamageAfterDefense(100, 100, 50), 67);
  assert.equal(calculateDamageAfterDefense(100, 100, 100), 100);
  assert.equal(calculateDamageAfterDefense(100, 100, 150), 100);
});

test('mitigação tem limite de 75% e não concede imunidade', () => {
  assert.equal(calculateDamageReduction(100, 1000), MAX_DEFENSE_DAMAGE_REDUCTION);
  assert.equal(calculateDamageAfterDefense(100, 1000), 25);
  assert.equal(calculateDamageAfterDefense(1, 100000), 1);
});

test('valores inválidos ou dano não positivo não geram dano', () => {
  assert.equal(calculateDamageAfterDefense(0, 100), 0);
  assert.equal(calculateDamageAfterDefense(-10, 100), 0);
  assert.equal(calculateDamageAfterDefense(Number.NaN, 100), 0);
  assert.equal(calculateDamageReduction(100, Number.NaN), 0);
});
