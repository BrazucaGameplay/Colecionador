export const ISLAND_03_CONFIG = Object.freeze({
  id: 'island-03',
  name: 'Nova Ilha',
  world: Object.freeze({ width: 3072, height: 3072 }),
  shape: Object.freeze({ centerX: 1536, centerY: 1536, coreRadius: 1050, baseRadius: 1480, inset: 24 }),
  assetVersion: '20261203-island-03-v1',
  assets: Object.freeze({
    terrain: Object.freeze({
      key: 'island-03-terrain',
      path: 'assets/world/islands/island-03/ilha_pantano_sem_arvores_3072x3072_q95.webp'
    }),
    trees: Object.freeze([])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: Object.freeze([]),
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 1536, y: 1536 })
});
