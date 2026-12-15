import { ISLAND_06_LAYOUT, ISLAND_06_STRUCTURE_LAYOUT } from '../../map-layout/island-06.js';

export const ISLAND_06_CONFIG = Object.freeze({
  id: 'island-06',
  name: 'Ilha do Bosque',
  world: Object.freeze({ width: 4096, height: 3598 }),
  shape: Object.freeze({ centerX: 2048, centerY: 1799, coreRadius: 1450, baseRadius: 1980, inset: 32 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 0, width: 4096, height: 3598 }),
  assetVersion: '20261215-island-06-v2',
  audioRegionId: 'island-01',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-06-terrain', path: 'assets/world/islands/Island_bosque/ilha_bosque_1200.webp' }),
    trees: Object.freeze([
      Object.freeze({ key: 'island-06-tree-autumn', path: 'assets/world/islands/Island_bosque/arvore_outonal_original_256.webp' }),
      Object.freeze({ key: 'island-06-tree-purple', path: 'assets/world/islands/Island_bosque/arvore_roxa_256.webp' }),
      Object.freeze({ key: 'island-06-tree-yellow', path: 'assets/world/islands/Island_bosque/árvore_copa_amarela.webp' })
    ]),
    structures: Object.freeze([
      Object.freeze({ key: 'island-06-bosque-log', path: 'assets/world/islands/Island_bosque/tronco_bosque_256.webp' })
    ])
  }),
  treeKeyMap: Object.freeze({
    'tree-bosque-autumn': 'island-06-tree-autumn',
    'tree-bosque-purple': 'island-06-tree-purple',
    'tree-bosque-yellow': 'island-06-tree-yellow'
  }),
  treeLayout: ISLAND_06_LAYOUT,
  validatedTreeIds: Object.freeze([
    'island-06-tree-autumn-west', 'island-06-tree-autumn-east', 'island-06-tree-autumn-south',
    'island-06-tree-purple-north', 'island-06-tree-purple-east', 'island-06-tree-purple-west',
    'island-06-tree-yellow-north', 'island-06-tree-yellow-east', 'island-06-tree-yellow-center'
  ]),
  treeTextureKeys: Object.freeze(['island-06-tree-autumn', 'island-06-tree-purple', 'island-06-tree-yellow']),
  treeMipmapsEnabled: false,
  structureLayout: ISLAND_06_STRUCTURE_LAYOUT,
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 2048, y: 1799 }),
  navigationObstacles: Object.freeze([
    Object.freeze({ x: 1297, y: 580, radiusX: 290, radiusY: 239 }),
    Object.freeze({ x: 1058, y: 2544, radiusX: 392, radiusY: 239 }),
    Object.freeze({ x: 3072, y: 2492, radiusX: 410, radiusY: 273 })
  ]),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'island-06-bridge-exit', type: 'bridge',
      x: 3560, y: 340, radiusX: 450, radiusY: 300,
      activationRange: 420, approach: Object.freeze({ x: 3300, y: 590 })
    })
  })
});
