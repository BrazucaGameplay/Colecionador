export const ISLAND_02_CONFIG = Object.freeze({
  id: 'island-02',
  name: 'Pântano das Brumas',
  world: Object.freeze({ width: 3072, height: 3072 }),
  shape: Object.freeze({ centerX: 1536, centerY: 1536, coreRadius: 1050, baseRadius: 1480, inset: 24 }),
  assetVersion: '20261201-island-02-v4-portal-position',
  audioRegionId: 'island-02',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-02-terrain', path: 'assets/world/islands/island-02/terrain.webp' }),
    trees: Object.freeze([]),
    portal: Object.freeze({ key: 'island-02-stone-portal', path: 'assets/world/islands/island-02/portal_pedra_525.webp' })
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
      x: 1330,
      y: 1000,
      radiusX: 180,
      radiusY: 300,
      activationRange: 360,
      approach: Object.freeze({ x: 1330, y: 1200 }),
      visualScale: 0.66
    })
  })
});
