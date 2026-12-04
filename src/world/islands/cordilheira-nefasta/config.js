import { ISLAND_02_LAYOUT } from '../../map-layout/island-02.js';

export const ISLAND_02_CONFIG = Object.freeze({
  id: 'island-02',
  name: 'Cordilheira Nefasta',
  world: Object.freeze({ width: 3072, height: 3072 }),
  shape: Object.freeze({ centerX: 1536, centerY: 1536, coreRadius: 1050, baseRadius: 1480, inset: 24 }),
  assetVersion: '20261201-island-02-v20-wizard-statue-minus-20',
  audioRegionId: 'island-02',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-02-terrain', path: 'assets/world/islands/island-02/terrain.webp' }),
    trees: Object.freeze([]),
    portal: Object.freeze({ key: 'island-02-stone-portal', path: 'assets/world/islands/island-02/portal_pedra_525.webp' }),
    structures: Object.freeze([
      Object.freeze({ key: 'island-02-rock-mountain', path: 'assets/world/islands/island-02/montanha_pedras_525.webp' }),
      Object.freeze({ key: 'island-02-moss-cave', path: 'assets/world/islands/island-02/caverna_musgo_525.webp' }),
      Object.freeze({ key: 'island-02-demonic-portal', path: 'assets/world/islands/island-02/portal_cranio_525.webp' }),
      Object.freeze({ key: 'island-02-dry-tree', path: 'assets/world/vegetation/arvore_seca_webp_384.webp' }),
      Object.freeze({ key: 'island-02-wizard-statue', path: 'assets/world/islands/island-02/estatua_hq_1024x1536.webp' })
    ])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: ISLAND_02_LAYOUT,
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 1536, y: 2500 }),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'cordilheira-return-portal',
      type: 'portal',
      x: 1672,
      y: 2372,
      radiusX: 180,
      radiusY: 300,
      activationRange: 360,
      approach: Object.freeze({ x: 1672, y: 2572 }),
      visualScale: 1.1088
    }),
    statueExchange: Object.freeze({
      id: 'cordilheira-wizard-statue',
      x: 1454,
      y: 1488,
      hitArea: Object.freeze({ offsetY: -470, radiusX: 340, radiusY: 480 }),
      activationRange: 360,
      approach: Object.freeze({ x: 1454, y: 1550 })
    })
  })
});
