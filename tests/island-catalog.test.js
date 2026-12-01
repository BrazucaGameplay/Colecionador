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
  assert.equal(hub.x, 1672);
  assert.equal(hub.y, 2372, 'portal deve ficar na posição definida no mapa do Pântano');
  assert.equal(hub.visualScale, 1.1088, 'portal deve manter a escala visual atual');
  assert.equal(hub.approach.x, 1672);
  assert.equal(hub.approach.y, 2572);
  assert.ok(hub.x > 0 && hub.x < ISLAND_02_CONFIG.world.width);
  assert.ok(hub.y > 0 && hub.y < ISLAND_02_CONFIG.world.height);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
});


test('Pântano das Brumas registra os assets atuais de estruturas e seus pontos no layout', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/pantano-das-brumas/config.js');
  const expected = [
    ['island-02-rock-mountain', 'assets/world/islands/island-02/montanha_pedras_525.webp', 'swamp-rock-mountain'],
    ['island-02-moss-cave', 'assets/world/islands/island-02/caverna_musgo_525.webp', 'swamp-moss-cave'],
    ['island-02-demonic-portal', 'assets/world/islands/island-02/portal_cranio_525.webp', 'swamp-demonic-portal'],
    ['island-02-dry-tree', 'assets/world/vegetation/arvore_seca_webp_384.webp', 'swamp-dry-tree'],
    ['island-02-wizard-statue', 'assets/world/islands/island-02/estatua_hq_1024x1536.webp', 'swamp-wizard-statue']
  ];
  assert.equal(ISLAND_02_CONFIG.assets.structures.length, 5);
  assert.equal(ISLAND_02_CONFIG.structureLayout.length, 7);
  assert.equal(ISLAND_02_CONFIG.structureLayout.filter(item => item.assetKey === 'island-02-dry-tree').length, 3);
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
  assert.deepEqual([byId['swamp-rock-mountain'].x, byId['swamp-rock-mountain'].y], [1616, 864]);
  assert.deepEqual([byId['swamp-moss-cave'].x, byId['swamp-moss-cave'].y], [1960, 936]);
  const hub = ISLAND_02_CONFIG.interactions.islandHub;
  assert.deepEqual([hub.x, hub.y], [1672, 2372]);
  assert.deepEqual([hub.approach.x, hub.approach.y], [1672, 2572]);
  assert.equal(hub.visualScale, 1.1088);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
});
