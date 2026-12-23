import test from 'node:test';
import assert from 'node:assert/strict';
import { getIslandCatalog, getIslandDefinition, isIslandAvailable } from '../src/world/islands/IslandCatalog.js';

test('catálogo coloca a Base em primeiro lugar e mantém os sete destinos disponíveis', () => {
  const entries = getIslandCatalog();
  assert.deepEqual(entries.slice(0, 7).map(({ id, name, available }) => [id, name, available]), [
    ['island-07', 'Base', true],
    ['island-01', 'Floresta dos Novatos', true],
    ['island-02', 'Cordilheira Nefasta', true],
    ['island-03', 'Pântano dos Olhos', true],
    ['island-04', 'Tundra Boreal', true],
    ['island-05', 'Masmorra Glacial', true],
    ['island-06', 'Bosque do Guardião', true]
  ]);
  assert.ok(entries.every(entry => !/ilha/i.test(entry.name)), 'nenhum destino deve conter “ilha” no nome');
  assert.equal(entries[7].id, 'future-islands');
  assert.equal(entries[7].available, false);
  assert.equal(entries[7].placeholder, true);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
});

test('Base mantém o centro do mundo como fallback e define entrada em frente ao portal', async () => {
  const { ISLAND_07_CONFIG } = await import('../src/world/islands/base/config.js');
  assert.deepEqual(ISLAND_07_CONFIG.spawn, { x: 2048, y: 1536 });
  assert.deepEqual(ISLAND_07_CONFIG.interactions.islandHub.approach, { x: 2450, y: 850 });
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

test('portal do Cordilheira Nefasta fica na marcação amarela com aproximação caminhável', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/cordilheira-nefasta/config.js');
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


test('Cordilheira Nefasta registra os assets atuais de estruturas e seus pontos no layout', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/cordilheira-nefasta/config.js');
  const expected = [
    ['island-02-rock-mountain', 'assets/world/islands/island-02/montanha_pedras_525.webp', 'cordilheira-rock-mountain'],
    ['island-02-moss-cave', 'assets/world/islands/island-02/caverna_musgo_525.webp', 'cordilheira-moss-cave'],
    ['island-02-demonic-portal', 'assets/world/islands/island-02/portal_cranio_525.webp', 'cordilheira-demonic-portal'],
    ['island-02-dry-tree', 'assets/world/vegetation/arvore_seca_webp_384.webp', 'cordilheira-dry-tree'],
    ['island-02-wizard-statue', 'assets/world/islands/island-02/estatua_hq_1024x1536.webp', 'cordilheira-wizard-statue']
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
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/cordilheira-nefasta/config.js');
  const byId = Object.fromEntries(ISLAND_02_CONFIG.structureLayout.map(item => [item.id, item]));
  assert.equal(byId['cordilheira-moss-cave'].targetHeight, 425);
  assert.equal(byId['cordilheira-rock-mountain'].targetHeight, 1200);
});

test('Pântano posiciona montanha no antigo agrupamento de casas e portal na marcação amarela', async () => {
  const { ISLAND_02_CONFIG } = await import('../src/world/islands/cordilheira-nefasta/config.js');
  const byId = Object.fromEntries(ISLAND_02_CONFIG.structureLayout.map(item => [item.id, item]));
  assert.deepEqual([byId['cordilheira-rock-mountain'].x, byId['cordilheira-rock-mountain'].y], [1616, 864]);
  assert.deepEqual([byId['cordilheira-moss-cave'].x, byId['cordilheira-moss-cave'].y], [1960, 936]);
  const hub = ISLAND_02_CONFIG.interactions.islandHub;
  assert.deepEqual([hub.x, hub.y], [1672, 2372]);
  assert.deepEqual([hub.approach.x, hub.approach.y], [1672, 2572]);
  assert.equal(hub.visualScale, 1.1088);
  assert.ok(Math.hypot(hub.approach.x - hub.x, hub.approach.y - hub.y) < hub.activationRange);
});
