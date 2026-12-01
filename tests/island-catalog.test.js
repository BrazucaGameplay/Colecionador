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

test('portal do Pântano das Brumas fica na marcação amarela com aproximação caminhável', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const hub = ISLAND_02_CONFIG.interactions.islandHub;
  assert.equal(ISLAND_02_CONFIG.assets.terrain.path, 'assets/world/islands/island-02/terrain.webp');
  assert.equal(ISLAND_02_CONFIG.assets.portal.path, 'assets/world/islands/island-02/portal_pedra_525.webp');
  assert.equal(ISLAND_02_CONFIG.assets.portal.key, 'island-02-stone-portal');
  assert.equal(ISLAND_02_CONFIG.world.width, 3072);
  assert.equal(ISLAND_02_CONFIG.world.height, 3072);
  assert.equal(hub.x, 650);
  assert.equal(hub.y, 1320, 'portal deve ficar na posição amarela marcada');
  assert.equal(hub.visualScale, 2.64, 'portal deve ter o dobro da escala anterior');
  assert.equal(hub.approach.x, 650);
  assert.equal(hub.approach.y, 1520);
  assert.ok(hub.x > 0 && hub.x < ISLAND_02_CONFIG.world.width);
  assert.ok(hub.y > 0 && hub.y < ISLAND_02_CONFIG.world.height);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
});


test('Pântano das Brumas carrega somente montanha e caverna como pontos naturais', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const expected = [
    ['island-02-rock-mountain', 'assets/world/islands/island-02/montanha_pedras_525.webp', 'swamp-rock-mountain'],
    ['island-02-moss-cave', 'assets/world/islands/island-02/caverna_musgo_525.webp', 'swamp-moss-cave']
  ];
  assert.equal(ISLAND_02_CONFIG.assets.structures.length, 2);
  assert.equal(ISLAND_02_CONFIG.structureLayout.length, 2);
  for (const [key, path, id] of expected) {
    assert.ok(ISLAND_02_CONFIG.assets.structures.some(asset => asset.key === key && asset.path === path));
    assert.ok(ISLAND_02_CONFIG.structureLayout.some(item => item.id === id && item.assetKey === key));
  }
  const activeKeys = ISLAND_02_CONFIG.assets.structures.map(asset => asset.key);
  for (const removed of ['island-02-watermill', 'island-02-wizard-tower', 'island-02-forge', 'island-02-pots-fountain']) {
    assert.ok(!activeKeys.includes(removed), 'construção removida do mapa: ' + removed);
  }
});

test('Pântano mantém as escalas naturais definidas para montanha e caverna', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const byId = Object.fromEntries(ISLAND_02_CONFIG.structureLayout.map(item => [item.id, item]));
  assert.equal(byId['swamp-moss-cave'].targetHeight, 425);
  assert.equal(byId['swamp-rock-mountain'].targetHeight, 1200);
});

test('Pântano posiciona montanha no antigo agrupamento de casas e portal na marcação amarela', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const byId = Object.fromEntries(ISLAND_02_CONFIG.structureLayout.map(item => [item.id, item]));
  assert.deepEqual([byId['swamp-rock-mountain'].x, byId['swamp-rock-mountain'].y], [2050, 1100]);
  assert.deepEqual([byId['swamp-moss-cave'].x, byId['swamp-moss-cave'].y], [690, 1810]);
  const hub = ISLAND_02_CONFIG.interactions.islandHub;
  assert.deepEqual([hub.x, hub.y], [650, 1320]);
  assert.deepEqual([hub.approach.x, hub.approach.y], [650, 1520]);
  assert.equal(hub.visualScale, 2.64);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
});
