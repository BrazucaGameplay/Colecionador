import test from 'node:test';
import assert from 'node:assert/strict';
import { rollHecathriaQuality } from '../src/systems/progression/HecathriaQualityRoll.js';

test('a rolagem respeita as faixas exatas de probabilidade de cada qualidade', () => {
  const cases = [
    [0, 'S'], [0.000999, 'S'],
    [0.001, 'A'], [0.020999, 'A'],
    [0.021, 'B'], [0.050999, 'B'],
    [0.051, 'C'], [0.090999, 'C'],
    [0.091, 'D'], [0.999999, 'D']
  ];
  for (const [ticket, expected] of cases) {
    assert.equal(rollHecathriaQuality(() => ticket), expected, 'ticket ' + ticket);
  }
});

test('a rolagem limita valores aleatórios fora do intervalo esperado', () => {
  assert.equal(rollHecathriaQuality(() => -1), 'S');
  assert.equal(rollHecathriaQuality(() => 1), 'D');
});
