import { ISLAND_05_LAYOUT } from '../../map-layout/island-05.js';

export const ISLAND_05_CONFIG = Object.freeze({
  id: 'island-05',
  name: 'Masmorra Glacial',
  world: Object.freeze({ width: 3716, height: 2160 }),
  shape: Object.freeze({ centerX: 1858, centerY: 1080, coreRadius: 1050, baseRadius: 1800, inset: 24 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 0, width: 3716, height: 2160 }),
  assetVersion: '20261214-island-05-v1-arena-terrain',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-05-terrain', path: 'assets/world/islands/island-05/terrain.webp' }),
    trees: Object.freeze([]),
    portal: Object.freeze({
      key: 'island-05-portal',
      path: 'assets/world/islands/island-04/idle_strip9.png',
      frameWidth: 192,
      frameHeight: 192,
      frameCount: 9,
      frameRate: 9
    }),
    structures: Object.freeze([])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: ISLAND_05_LAYOUT,
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 1858, y: 1600 }),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'island-05-return-portal',
      type: 'portal',
      x: 1858,
      y: 1950,
      radiusX: 180,
      radiusY: 260,
      activationRange: 360,
      approach: Object.freeze({ x: 1858, y: 1750 }),
      visualScale: 1.1088
    })
  })
});
