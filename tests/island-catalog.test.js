import test from 'node:test';
import assert from 'node:assert/strict';
import { getIslandCatalog, getIslandDefinition, isIslandAvailable } from '../src/world/islands/IslandCatalog.js';

test('catálogo registra as duas ilhas disponíveis e mantém destinos futuros bloqueados', () => {
  const entries = getIslandCatalog();
  assert.deepEqual(entries.slice(0, 2).map(({ id, name, available }) => [id, name, available]), [
    ['island-01', 'Floresta dos Novatos', true],
    ['island-02', 'Pântano das Brumas', true]
  ]);
  assert.equal(entries[2].available, false);
  assert.equal(entries[2].placeholder, true);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
});
test('somente ilhas disponíveis possuem configuração carregável', () => {
  assert.equal(getIslandDefinition('island-01').id, 'island-01');
  assert.equal(getIslandDefinition('island-02').id, 'island-02');
  assert.equal(getIslandDefinition('future-islands'), null);
  assert.equal(isIslandAvailable('island-01'), true);
  assert.equal(isIslandAvailable('island-02'), true);
  assert.equal(isIslandAvailable('future-islands'), false);
});

test('ponto de aproximação da Árvore Ancestral fica dentro do alcance de interação', async () => {
  const { ISLAND_01_CONFIG } = await import('../src/world/islands/floresta-dos-novatos/config.js');
  const hub = ISLAND_01_CONFIG.interactions.islandHub;
  const distance = Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y);
  assert.ok(distance < hub.activationRange);
});

test('portal do Pântano das Brumas possui ponto de retorno próximo ao spawn', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const hub = ISLAND_02_CONFIG.interactions.islandHub;
  assert.equal(ISLAND_02_CONFIG.assets.terrain.path, 'assets/world/islands/island-02/terrain.webp');
  assert.equal(ISLAND_02_CONFIG.assets.portal.path, 'assets/world/islands/island-02/portal_pedra_525.webp');
  assert.equal(ISLAND_02_CONFIG.assets.portal.key, 'island-02-stone-portal');
  assert.equal(ISLAND_02_CONFIG.world.width, 3072);
  assert.equal(ISLAND_02_CONFIG.world.height, 3072);
  assert.notEqual(hub.y, 2580, 'o portal não deve permanecer na posição anterior');
  assert.ok(hub.x > 0 && hub.x < ISLAND_02_CONFIG.world.width);
  assert.ok(hub.y > 0 && hub.y < ISLAND_02_CONFIG.world.height);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
  assert.ok(Math.hypot(hub.x - ISLAND_02_CONFIG.spawn.x, hub.y - ISLAND_02_CONFIG.spawn.y) < hub.activationRange, 'o portal deve poder abrir o painel a partir do spawn');
});
