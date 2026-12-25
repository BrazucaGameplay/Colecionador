import { ISLAND_06_LAYOUT, ISLAND_06_STRUCTURE_LAYOUT } from '../../map-layout/island-06.js';

export const ISLAND_06_CONFIG = Object.freeze({
  id: 'island-06',
  name: 'Bosque do Guardião',
  world: Object.freeze({ width: 4096, height: 3598 }),
  shape: Object.freeze({ centerX: 2048, centerY: 1799, coreRadius: 1450, baseRadius: 1980, inset: 32 }),
  worldBounds: Object.freeze({ margin: 240, panBufferFactor: 1.3, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 0, width: 4096, height: 3598 }),
  // Polígono da superfície superior (coordenadas do WebP original 1200 × 1054).
  // A máscara alfa também inclui as faces verticais do penhasco; por isso ela não
  // pode, sozinha, definir onde personagens e objetos podem ficar.
  walkableArea: Object.freeze([
    [92, 420], [112, 355], [158, 292], [220, 242], [292, 202],
    [372, 170], [458, 145], [548, 132], [642, 132], [738, 145],
    [828, 172], [865, 194], [1165, 8], [1194, 38], [925, 245], [988, 258], [1055, 318], [1108, 388],
    [1140, 462], [1145, 530], [1118, 592], [1070, 645], [1008, 694],
    [932, 735], [846, 774], [752, 806], [654, 822], [560, 816],
    [470, 790], [382, 750], [300, 700], [228, 644], [166, 580],
    [120, 510], [96, 458]
  ]),
  assetVersion: '20261215-island-06-v4',
  audioRegionId: 'island-01',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-06-terrain', path: 'assets/world/islands/bosque-do-guardiao/terreno-bosque-1200.webp' }),
    trees: Object.freeze([
      Object.freeze({ key: 'island-06-tree-autumn', path: 'assets/world/islands/bosque-do-guardiao/arvore_outonal_original_256.webp' }),
      Object.freeze({ key: 'island-06-tree-purple', path: 'assets/world/islands/bosque-do-guardiao/arvore_roxa_256.webp' }),
      Object.freeze({ key: 'island-06-tree-yellow', path: 'assets/world/islands/bosque-do-guardiao/arvore-copa-amarela.webp' })
    ]),
    structures: Object.freeze([
      Object.freeze({ key: 'island-06-bosque-log', path: 'assets/world/islands/bosque-do-guardiao/tronco_bosque_256.webp' })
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
      id: 'island-06-bridge-exit', type: 'bridge', showPortalMarker: true,
      x: 3500, y: 360, radiusX: 180, radiusY: 150,
      hitArea: Object.freeze({ offsetY: -190, width: 1100, height: 900 }),
      activationRange: 160, discoveryLabelOffsetY: 520, portalMarkerScale: 1.15,
      approach: Object.freeze({ x: 3400, y: 430 })
    })
  })
});
