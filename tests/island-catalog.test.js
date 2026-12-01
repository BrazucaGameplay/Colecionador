import test from 'node:test';
import assert from 'node:assert/strict';
import { getIslandCatalog, getIslandDefinition, isIslandAvailable } from '../src/world/islands/IslandCatalog.js';

test('catálogo registra a Floresta dos Novatos e destinos futuros bloqueados', () => {
  const entries = getIslandCatalog();
  assert.equal(entries[0].id, 'island-01');
  assert.equal(entries[0].name, 'Floresta dos Novatos');
  assert.equal(entries[0].available, true);
  assert.equal(entries[1].available, false);
  assert.equal(entries[1].placeholder, true);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
});
test('somente ilhas disponíveis possuem configuração carregável', () => {
  assert.equal(getIslandDefinition('island-01').id, 'island-01');
  assert.equal(getIslandDefinition('future-islands'), null);
  assert.equal(isIslandAvailable('island-01'), true);
  assert.equal(isIslandAvailable('future-islands'), false);
});
