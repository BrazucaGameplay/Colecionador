export const ISLAND_02_CONFIG = Object.freeze({
  id: 'island-02',
  name: 'Pântano das Brumas',
  world: Object.freeze({ width: 3072, height: 3072 }),
  shape: Object.freeze({ centerX: 1536, centerY: 1536, coreRadius: 1050, baseRadius: 1480, inset: 24 }),
  assetVersion: '20261201-island-02-v1',
  audioRegionId: 'island-02',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-02-terrain', path: 'assets/world/islands/island-02/terrain.webp' }),
    trees: Object.freeze([])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 1536, y: 2500 }),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'swamp-return-portal',
      type: 'portal',
      x: 1536,
      y: 2580,
      radiusX: 100,
      radiusY: 110,
      activationRange: 300,
      approach: Object.freeze({ x: 1536, y: 2500 }),
      visualWidth: 112,
      visualHeight: 164
    })
  })
});
