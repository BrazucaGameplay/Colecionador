import test from 'node:test';
import assert from 'node:assert/strict';
import { rollHecathriaQuality } from '../src/systems/progression/HecathriaQualityRoll.js';

test('a rolagem respeita as faixas exatas de probabilidade de cada qualidade', () => {
  const cases = [
    [0, 'S'], [0.009999, 'S'],
    [0.01, 'A'], [0.029999, 'A'],
    [0.03, 'B'], [0.059999, 'B'],
    [0.06, 'C'], [0.099999, 'C'],
    [0.10, 'D'], [0.999999, 'D']
  ];
  for (const [ticket, expected] of cases) {
    assert.equal(rollHecathriaQuality(() => ticket), expected, 'ticket ' + ticket);
  }
});

test('a rolagem limita valores aleatórios fora do intervalo esperado', () => {
  assert.equal(rollHecathriaQuality(() => -1), 'S');
  assert.equal(rollHecathriaQuality(() => 1), 'D');
});
