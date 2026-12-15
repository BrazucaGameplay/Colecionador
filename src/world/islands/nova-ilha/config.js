import { ISLAND_03_LAYOUT, ISLAND_03_VERTICAL_OFFSET } from '../../map-layout/island-03.js';

export const ISLAND_03_CONFIG = Object.freeze({
  id: 'island-03',
  name: 'Nova Ilha',
  world: Object.freeze({ width: 3072, height: 4472 }),
  shape: Object.freeze({ centerX: 1536, centerY: 1536 + ISLAND_03_VERTICAL_OFFSET, coreRadius: 1050, baseRadius: 1480, inset: 24 }),
  terrainPlacement: Object.freeze({ x: 0, y: ISLAND_03_VERTICAL_OFFSET, width: 3072, height: 3072 }),
  assetVersion: '20261203-island-03-v7-north-extension',
  assets: Object.freeze({
    terrain: Object.freeze({
      key: 'island-03-terrain',
      path: 'assets/world/islands/island-03/ilha_pantano_sem_arvores_3072x3072_q95.webp'
    }),
    terrainExtensions: Object.freeze([
      Object.freeze({ key: 'island-03-terrain-north-extension', path: 'assets/world/islands/island-03/ilha3_parte2.webp', x: 1379, y: 0, width: 1084, height: 1451 })
    ]),
    portal: Object.freeze({
      key: 'island-03-stone-portal',
      path: 'assets/world/islands/island-03/portal_pedra_525.webp'
    }),
    trees: Object.freeze([]),
    structures: Object.freeze([
      Object.freeze({ key: 'island-03-spike-plant', path: 'assets/world/islands/island-03/spike_plant_shadow1_4.webp' }),
      Object.freeze({ key: 'island-03-bones', path: 'assets/world/islands/island-03/bones_shadow2_4.webp' }),
      Object.freeze({ key: 'island-03-ruins-01', path: 'assets/world/islands/island-03/ruins_shadow1_4.webp' }),
      Object.freeze({ key: 'island-03-many-eyes-plant', path: 'assets/world/islands/island-03/many_eyes_plant_shadow2_1.webp' }),
      Object.freeze({ key: 'island-03-tentacle-plant', path: 'assets/world/islands/island-03/tentacle_plant_shadow2_3.webp' }),
      Object.freeze({ key: 'island-03-ruins-02', path: 'assets/world/islands/island-03/ruins_shadow2_3.webp' }),
      Object.freeze({ key: 'island-03-rock-eyes', path: 'assets/world/islands/island-03/rock_eyes_shadow2_1.webp' }),
      Object.freeze({ key: 'island-03-eye-plant', path: 'assets/world/islands/island-03/eye_plant_shadow2_1.webp' })
    ])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: ISLAND_03_LAYOUT,
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([
    Object.freeze({
      Object.freeze({
      id: 'orc-island-03',
      speciesId: 'orc',
      minLevel: 10,
      x: 1536,
      y: 1536 + ISLAND_03_VERTICAL_OFFSET,
      radius: 1000,
      maxAlive: 30,
      minPlayerDistance: 0,
      collisionRadius: 22,
      respawnMs: 1000,
      retryMs: 1000,
      spawnIntervalMs: 1000,
      enabled: true
    }),
    Object.freeze({
      id: 'goblin-island-03',
      speciesId: 'goblin',
      minLevel: 10,
      x: 1536,
      y: 1536 + ISLAND_03_VERTICAL_OFFSET,
      radius: 1000,
      maxAlive: 60,
      minPlayerDistance: 0,
      collisionRadius: 22,
      respawnMs: 1000,
      retryMs: 1000,
      spawnIntervalMs: 1000,
      enabled: true
    })]),
  spawn: Object.freeze({ x: 1536, y: 1536 + ISLAND_03_VERTICAL_OFFSET }),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'island-03-return-portal',
      type: 'portal',
      x: 1621,
      y: 271 + ISLAND_03_VERTICAL_OFFSET,
      radiusX: 180,
      radiusY: 300,
      activationRange: 360,
      approach: Object.freeze({ x: 1621, y: 471 + ISLAND_03_VERTICAL_OFFSET }),
      visualScale: 1.1088
    })
  })
});