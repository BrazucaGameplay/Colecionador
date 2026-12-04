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
    thickness: 56,
    height: 66,
    segments: Object.freeze([
      Object.freeze({ id: 'glacial-maze-north-wall', orientation: 'horizontal', x1: 3240, y: 3140, x2: 3960 }),
      Object.freeze({ id: 'glacial-maze-east-wall', orientation: 'vertical', x: 3960, y1: 3140, y2: 3860 }),
      Object.freeze({ id: 'glacial-maze-south-wall', orientation: 'horizontal', x1: 3240, y: 3860, x2: 3960 }),
      Object.freeze({ id: 'glacial-maze-west-wall', orientation: 'vertical', x: 3240, y1: 3140, y2: 3860 })
    ])
  }),
  spawn: Object.freeze({ x: 3000, y: 3000 })
});
