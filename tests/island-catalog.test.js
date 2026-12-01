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
  assert.equal(hub.x, 1330);
  assert.equal(hub.y, 760, 'portal deve ficar junto à borda norte da ilha');
  assert.equal(hub.visualScale, 2.64, 'portal deve ter o dobro da escala anterior');
  assert.equal(hub.approach.x, 1330);
  assert.equal(hub.approach.y, 960);
  assert.ok(hub.x > 0 && hub.x < ISLAND_02_CONFIG.world.width);
  assert.ok(hub.y > 0 && hub.y < ISLAND_02_CONFIG.world.height);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
});

test('Pântano das Brumas registra e instancia os seis assets decorativos enviados', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const expected = [
    ['island-02-watermill', 'assets/world/islands/island-02/casa_moinho_525.webp', 'swamp-watermill'],
    ['island-02-wizard-tower', 'assets/world/islands/island-02/casa_torre_mago_525.webp', 'swamp-wizard-tower'],
    ['island-02-forge', 'assets/world/islands/island-02/forja_525.webp', 'swamp-forge'],
    ['island-02-rock-mountain', 'assets/world/islands/island-02/montanha_pedras_525.webp', 'swamp-rock-mountain'],
    ['island-02-moss-cave', 'assets/world/islands/island-02/caverna_musgo_525.webp', 'swamp-moss-cave'],
    ['island-02-pots-fountain', 'assets/world/islands/island-02/fonte_potes_525.webp', 'swamp-pots-fountain']
  ];
  assert.equal(ISLAND_02_CONFIG.assets.structures.length, expected.length);
  assert.equal(ISLAND_02_CONFIG.structureLayout.length, expected.length);
  for (const [key, path, id] of expected) {
    assert.ok(ISLAND_02_CONFIG.assets.structures.some(asset => asset.key === key && asset.path === path));
    assert.ok(ISLAND_02_CONFIG.structureLayout.some(item => item.id === id && item.assetKey === key));
  }
  assert.equal(new Set(ISLAND_02_CONFIG.structureLayout.map(item => item.id)).size, expected.length);
});

test('escala das estruturas do Pântano segue os ajustes visuais solicitados', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const byId = Object.fromEntries(ISLAND_02_CONFIG.structureLayout.map(item => [item.id, item]));
  assert.equal(byId['swamp-moss-cave'].targetHeight, 425, 'caverna reduzida em 15%');
  assert.equal(byId['swamp-forge'].targetHeight, 780, 'forja em dobro');
  assert.equal(byId['swamp-wizard-tower'].targetHeight, 920, 'torre do mago em dobro');
  assert.equal(byId['swamp-watermill'].targetHeight, 705, 'moinho aumentado em 50%');
  assert.deepEqual(byId['swamp-moss-cave'].collision, { offsetY: -24, radiusX: 200, radiusY: 66 });
  assert.deepEqual(byId['swamp-forge'].collision, { offsetY: -72, radiusX: 172, radiusY: 140 });
  assert.deepEqual(byId['swamp-wizard-tower'].collision, { offsetY: -84, radiusX: 208, radiusY: 156 });
  assert.deepEqual(byId['swamp-watermill'].collision, { offsetY: -69, radiusX: 225, radiusY: 141 });
});

test('Pântano posiciona estruturas nas marcações da referência e duplica a montanha', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const byId = Object.fromEntries(ISLAND_02_CONFIG.structureLayout.map(item => [item.id, item]));
  assert.equal(byId['swamp-rock-mountain'].targetHeight, 1200);
  assert.deepEqual([byId['swamp-wizard-tower'].x, byId['swamp-wizard-tower'].y], [1980, 760]);
  assert.deepEqual([byId['swamp-watermill'].x, byId['swamp-watermill'].y], [1780, 900]);
  assert.deepEqual([byId['swamp-moss-cave'].x, byId['swamp-moss-cave'].y], [690, 1810]);
  assert.deepEqual([byId['swamp-forge'].x, byId['swamp-forge'].y], [2630, 2050]);
  assert.deepEqual([byId['swamp-pots-fountain'].x, byId['swamp-pots-fountain'].y], [2820, 2200]);
  const hub = ISLAND_02_CONFIG.interactions.islandHub;
  assert.equal(hub.visualScale, 2.64);
  assert.equal(hub.y, 760);
});
