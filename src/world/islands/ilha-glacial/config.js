export const ISLAND_04_CONFIG = Object.freeze({
  id: 'island-04',
  name: 'Ilha Glacial',
  world: Object.freeze({ width: 4096, height: 4096 }),
  shape: Object.freeze({ centerX: 2048, centerY: 2048, coreRadius: 1400, baseRadius: 1973, inset: 32 }),
  assetVersion: '20261204-island-04-v2',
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
  spawn: Object.freeze({ x: 2048, y: 2048 })
});
