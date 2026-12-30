import { ISLAND_07_LAYOUT } from '../../map-layout/island-07.js';
export const ISLAND_07_CONFIG = Object.freeze({
  id: 'island-07', name: 'Base',
  world: Object.freeze({ width: 4096, height: 3072 }),
  shape: Object.freeze({ centerX: 2048, centerY: 1536, coreRadius: 1260, baseRadius: 1900, inset: 32 }),
  worldBounds: Object.freeze({ margin: 240, panBufferFactor: 1.3, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 0, width: 4096, height: 3072 }),
  walkableArea: Object.freeze([
    [270, 318], [342, 275], [430, 232], [520, 190], [594, 161], [650, 153], [690, 166], [724, 206], [760, 254], [810, 227],
    [878, 252], [956, 291], [1040, 334], [1120, 379], [1180, 426], [1300, 475], [1300, 526], [1194, 572], [1138, 619], [1064, 668],
    [980, 716], [892, 765], [806, 807], [730, 834], [660, 838], [588, 818], [514, 784], [438, 741], [364, 692], [294, 640],
    [230, 585], [183, 529], [178, 478], [202, 425], [238, 369]
  ]),
  assetVersion: '20261228-island-07-base-v16',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-07-terrain', path: 'assets/world/islands/base/terreno-base.webp' }),
    trees: Object.freeze([]),
    structures: Object.freeze([
      Object.freeze({ key: 'island-07-chest', path: 'assets/world/islands/base/bau_256px_q90.webp' }),
      Object.freeze({ key: 'island-07-cage', path: 'assets/world/islands/base/jaula2_256px.webp' }),
      Object.freeze({ key: 'island-07-bestiary', path: 'assets/world/islands/base/bestiario_256px.webp' }),
      Object.freeze({ key: 'island-07-shop', path: 'assets/world/islands/base/loja_356px.webp' }),
      Object.freeze({ key: 'island-07-house', path: 'assets/world/islands/base/casa.webp' }),
      Object.freeze({ key: 'island-07-altar', path: 'assets/world/islands/base/altar-sacrificio.webp', frameWidth: 156, frameHeight: 156, frameCount: 12 }),
      Object.freeze({ key: 'island-07-quest-npc', path: 'assets/npc/erza-training-sprite-sheet-6x2-magenta-key.png', frameWidth: 181, frameHeight: 181, frameCount: 12 })
    ])
  }),
  treeKeyMap: Object.freeze({}), treeLayout: Object.freeze([]), structureLayout: ISLAND_07_LAYOUT,
  validatedTreeIds: Object.freeze([]), treeTextureKeys: Object.freeze([]), spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 2048, y: 1536 }),
  interactions: Object.freeze({
    demonAltar: Object.freeze({ id: 'island-07-altar-sacrifice', x: 850, y: 1550, hitArea: Object.freeze({ width: 500, height: 500 }), activationRange: 390, approach: Object.freeze({ x: 850, y: 1800 }) }),
    questNpc: Object.freeze({ id: 'island-07-quest-npc', x: 2480, y: 1540, hitArea: Object.freeze({ width: 360, height: 360 }), activationRange: 300, approach: Object.freeze({ x: 2480, y: 1780 }) }),
    inventoryChest: Object.freeze({
      id: 'island-07-chest', x: 1489, y: 759,
      hitArea: Object.freeze({ radiusX: 138, radiusY: 128 }),
      activationRange: 270,
      approach: Object.freeze({ x: 1489, y: 1010 })
    }),
    shop: Object.freeze({
      id: 'island-07-shop', x: 1901, y: 768,
      hitArea: Object.freeze({ width: 620, height: 620, offsetY: -310 }),
      activationRange: 500,
      approach: Object.freeze({ x: 1901, y: 1050 })
    }),
    house: Object.freeze({
      id: 'island-07-house', x: 3017, y: 1115,
      hitArea: Object.freeze({ radiusX: 320, radiusY: 270 }),
      activationRange: 500,
      approach: Object.freeze({ x: 3017, y: 1410 })
    }),
    cage: Object.freeze({ id: 'island-07-cage-2', x: 3362, y: 1436, hitArea: Object.freeze({ radiusX: 220, radiusY: 190 }), activationRange: 500, approach: Object.freeze({ x: 3362, y: 1690 }) }),
    bestiary: Object.freeze({ id: 'island-07-bestiary', x: 1136, y: 832, hitArea: Object.freeze({ radiusX: 230, radiusY: 205 }), activationRange: 500, approach: Object.freeze({ x: 1136, y: 1090 }) }),
    islandHub: Object.freeze({
      id: 'island-07-main-portal',
      type: 'portal',
      x: 2450,
      y: 420,
      radiusX: 330,
      radiusY: 430,
      activationRange: 520,
      approach: Object.freeze({ x: 2450, y: 850 }),
      discoveryLabelOffsetX: 0,
      discoveryLabelOffsetY: 560,
      showPortalMarker: true
    })
  })
});
