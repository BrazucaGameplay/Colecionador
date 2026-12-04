export const ISLAND_04_CONFIG = Object.freeze({
  id: 'island-04',
  name: 'Ilha Glacial',
  world: Object.freeze({ width: 6000, height: 6000 }),
  shape: Object.freeze({ centerX: 3000, centerY: 3000, coreRadius: 2051, baseRadius: 2889, inset: 47 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  assetVersion: '20261204-island-04-v5',
  assets: Object.freeze({
    terrain: Object.freeze({
      key: 'island-04-terrain',
      path: 'assets/world/islands/island-04/terrain.webp'
    }),
    trees: Object.freeze([])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  mazePrototype: Object.freeze({
    thickness: 42,
    height: 58,
    segments: Object.freeze([
      Object.freeze({ id: 'glacial-maze-east-wall', orientation: 'horizontal', x1: 3600, y: 3300, x2: 3840 }),
      Object.freeze({ id: 'glacial-maze-south-wall', orientation: 'vertical', x: 3600, y1: 3300, y2: 3540 })
    ])
  }),
  spawn: Object.freeze({ x: 3000, y: 3000 })
});
