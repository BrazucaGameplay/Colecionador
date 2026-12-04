import { ISLAND_04_LAYOUT } from '../../map-layout/island-04.js';

export const ISLAND_04_CONFIG = Object.freeze({
  id: 'island-04',
  name: 'Ilha Glacial',
  world: Object.freeze({ width: 6000, height: 6000 }),
  shape: Object.freeze({ centerX: 3000, centerY: 3000, coreRadius: 2051, baseRadius: 2889, inset: 47 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  assetVersion: '20261204-island-04-v7-double-scale',
  assets: Object.freeze({
    terrain: Object.freeze({
      key: 'island-04-terrain',
      path: 'assets/world/islands/island-04/terrain.webp'
    }),
    trees: Object.freeze([]),
    structures: Object.freeze([
      Object.freeze({ key: 'island-04-dungeon', path: 'assets/world/islands/island-04/dungeon_glacial.webp' }),
      Object.freeze({ key: 'island-04-fortress', path: 'assets/world/islands/island-04/fortaleza_glacial.webp' }),
      Object.freeze({ key: 'island-04-ice-hand', path: 'assets/world/islands/island-04/mao_de_gelo.webp' }),
      Object.freeze({ key: 'island-04-glacial-crystal', path: 'assets/world/islands/island-04/cristal_glacial.webp' }),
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
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 3000, y: 3000 })
});
