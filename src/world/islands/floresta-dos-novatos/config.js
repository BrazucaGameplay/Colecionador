import { ISLAND_01_LAYOUT } from '../../map-layout/island-01.js';
import validatedTreeManifest from '../../map-layout/island-01.validated.json' with { type: 'json' };
import { ISLAND_01_MONSTER_SPAWNS } from '../../spawn-layout/island-01.js';
import { ISLAND_SHAPE } from '../../IslandShape.js';

export const ISLAND_01_CONFIG = Object.freeze({
  id: 'island-01',
  name: 'Floresta dos Novatos',
  world: Object.freeze({ width: 4096, height: 4096 }),
  shape: ISLAND_SHAPE,
  assetVersion: '20261201-island-01-v1',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-01-terrain', path: 'assets/world/terrain/terreno-floresta.webp' }),
    trees: Object.freeze([
      Object.freeze({ key: 'island-01-tree-forest-broad', path: 'assets/world/vegetation/arvore-floresta-256.webp' }),
      Object.freeze({ key: 'island-01-tree-forest-pine', path: 'assets/world/vegetation/pinheiro-floresta-384.webp' }),
      Object.freeze({ key: 'island-01-tree-ancestral', path: 'assets/world/vegetation/arvore_ancestral_toca_webp_640.webp' })
    ])
  }),
  treeKeyMap: Object.freeze({
    'tree-forest-broad': 'island-01-tree-forest-broad',
    'tree-forest-pine': 'island-01-tree-forest-pine',
    'tree-ancestral': 'island-01-tree-ancestral'
  }),
  treeLayout: ISLAND_01_LAYOUT,
  validatedTreeIds: validatedTreeManifest.treeIds,
  treeTextureKeys: Object.freeze(['island-01-tree-forest-broad', 'island-01-tree-forest-pine', 'island-01-tree-ancestral']),
  treeMipmapsEnabled: false,
  spawnZones: ISLAND_01_MONSTER_SPAWNS,
  spawn: Object.freeze({ x: 2048, y: 2048 }),
  audioRegionId: 'island-01',
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'ancestral-tree-hollow', targetObjectId: 'tree-ancestral-north', x: 2048, y: 620, radiusX: 125, radiusY: 105,
      touchArea: Object.freeze({ offsetY: -590, width: 520, height: 170 }),
      activationRange: 300, approach: Object.freeze({ x: 2048, y: 840 })
    })
  })
});
