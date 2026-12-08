import { ISLAND_04_LAYOUT } from '../../map-layout/island-04.js';

export const ISLAND_04_CONFIG = Object.freeze({
  id: 'island-04',
  name: 'Ilha Glacial',
  world: Object.freeze({ width: 6000, height: 8400 }),
  shape: Object.freeze({ centerX: 3000, centerY: 4200, coreRadius: 2051, baseRadius: 2889, inset: 47 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 2400, width: 6000, height: 6000 }),
  assetVersion: '20261207-island-04-v14-lobo-invernal',
  assets: Object.freeze({
    terrain: Object.freeze({
      key: 'island-04-terrain',
      path: 'assets/world/islands/island-04/terrain.webp'
    }),
    trees: Object.freeze([]),
    portal: Object.freeze({
      key: 'island-04-portal',
      path: 'assets/world/islands/island-04/idle_strip9.png',
      frameWidth: 192,
      frameHeight: 192,
      frameCount: 9,
      frameRate: 9
    }),
    structures: Object.freeze([
      Object.freeze({ key: 'island-04-dungeon', path: 'assets/world/islands/island-04/dungeon_glacial.webp' }),
      Object.freeze({ key: 'island-04-fortress', path: 'assets/world/islands/island-04/fortaleza_glacial.webp' }),
      Object.freeze({ key: 'island-04-ice-hand', path: 'assets/world/islands/island-04/mao_de_gelo.webp' }),
      Object.freeze({ key: 'island-04-snow-pine', path: 'assets/world/islands/island-04/pinheiro_nevado.webp' }),
      Object.freeze({ key: 'island-04-snow-log', path: 'assets/world/islands/island-04/tronco_nevado.webp' }),
      Object.freeze({ key: 'island-04-dry-bush', path: 'assets/world/islands/island-04/arbustos_secos_neve.webp' }),
      Object.freeze({ key: 'island-04-snow-rock', path: 'assets/world/islands/island-04/rochas_neve.webp' }),
      Object.freeze({ key: 'island-04-ice-well', path: 'assets/world/islands/island-04/poco_gelo_neve.webp' }),
      Object.freeze({ key: 'island-04-crystal-l3', path: 'assets/world/islands/island-04/cristal_L3.webp' })
    ])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: ISLAND_04_LAYOUT,
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([
    Object.freeze({ id: 'ice-golem-northwest', speciesId: 'ice-golem', x: 1450, y: 4050, radius: 420, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-west', speciesId: 'ice-golem', x: 900, y: 5350, radius: 420, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-southwest', speciesId: 'ice-golem', x: 1750, y: 6500, radius: 420, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-north', speciesId: 'ice-golem', x: 2600, y: 3150, radius: 380, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-center', speciesId: 'ice-golem', x: 3250, y: 5200, radius: 450, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-northeast', speciesId: 'ice-golem', x: 4800, y: 4250, radius: 420, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-east', speciesId: 'ice-golem', x: 4950, y: 5700, radius: 420, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'ice-golem-southeast', speciesId: 'ice-golem', x: 4200, y: 6750, radius: 420, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 28, respawnMs: 15000, retryMs: 2500, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'lobo-invernal-west', speciesId: 'lobo-invernal', x: 700, y: 4450, radius: 300, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 20, respawnMs: 1000, retryMs: 1000, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'lobo-invernal-southwest', speciesId: 'lobo-invernal', x: 950, y: 6250, radius: 300, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 20, respawnMs: 1000, retryMs: 1000, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'lobo-invernal-south', speciesId: 'lobo-invernal', x: 2700, y: 7650, radius: 300, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 20, respawnMs: 1000, retryMs: 1000, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'lobo-invernal-southeast', speciesId: 'lobo-invernal', x: 5100, y: 7100, radius: 300, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 20, respawnMs: 1000, retryMs: 1000, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'lobo-invernal-east', speciesId: 'lobo-invernal', x: 5450, y: 4750, radius: 300, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 20, respawnMs: 1000, retryMs: 1000, spawnIntervalMs: 1000, enabled: true }),
    Object.freeze({ id: 'lobo-invernal-north', speciesId: 'lobo-invernal', x: 3650, y: 3250, radius: 300, maxAlive: 5, minPlayerDistance: 0, collisionRadius: 20, respawnMs: 1000, retryMs: 1000, spawnIntervalMs: 1000, enabled: true })
  ]),
  spawn: Object.freeze({ x: 3000, y: 5400 }),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'island-04-return-portal',
      type: 'portal',
      x: 4623,
      y: 7998,
      radiusX: 180,
      radiusY: 260,
      activationRange: 360,
      approach: Object.freeze({ x: 2800, y: 7000 }),
      visualScale: 3.375,
      discoveryLabelOffsetY: 718
    })
  })
});
