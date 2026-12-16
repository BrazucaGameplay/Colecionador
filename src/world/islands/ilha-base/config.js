import { ISLAND_07_LAYOUT } from '../../map-layout/island-07.js';

export const ISLAND_07_CONFIG = Object.freeze({
  id: 'island-07',
  name: 'Ilha-Base',
  world: Object.freeze({ width: 4096, height: 3072 }),
  shape: Object.freeze({ centerX: 2048, centerY: 1536, coreRadius: 1260, baseRadius: 1900, inset: 32 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 0, width: 4096, height: 3072 }),
  walkableArea: Object.freeze([
    [270, 318], [342, 275], [430, 232], [520, 190], [594, 161],
    [650, 153], [690, 166], [724, 206], [760, 254], [810, 227],
    [878, 252], [956, 291], [1040, 334], [1120, 379], [1180, 426],
    [1218, 475], [1225, 526], [1194, 572], [1138, 619], [1064, 668],
    [980, 716], [892, 765], [806, 807], [730, 834], [660, 838],
    [588, 818], [514, 784], [438, 741], [364, 692], [294, 640],
    [230, 585], [183, 529], [178, 478], [202, 425], [238, 369]
  ]),
  assetVersion: '20261216-island-07-base-v3',
  assets: Object.freeze({
    terrain: Object.freeze({
      key: 'island-07-terrain',
      path: 'assets/world/islands/Island_base/ilha_base.webp'
    }),
    trees: Object.freeze([]),
    structures: Object.freeze([
      Object.freeze({ key: 'island-07-house', path: 'assets/world/islands/Island_base/casa_ilha_base_500px_q90.webp' }),
      Object.freeze({ key: 'island-07-shop', path: 'assets/world/islands/Island_base/loja_256px_q90.webp' }),
      Object.freeze({ key: 'island-07-bestiary', path: 'assets/world/islands/Island_base/bestiario_ilha_base_500px_q90.webp' }),
      Object.freeze({ key: 'island-07-chest', path: 'assets/world/islands/Island_base/bau_256px_q90.webp' }),
      Object.freeze({ key: 'island-07-cage', path: 'assets/world/islands/Island_base/jaula_256px_q90.webp' })
    ])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: ISLAND_07_LAYOUT,
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 2048, y: 1900 })
});
