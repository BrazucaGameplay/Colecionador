import { ISLAND_05_LAYOUT } from '../../map-layout/island-05.js';

export const ISLAND_05_CONFIG = Object.freeze({
  id: 'island-05',
  name: 'Masmorra Glacial',
  world: Object.freeze({ width: 5574, height: 3240 }),
  shape: Object.freeze({ centerX: 2787, centerY: 1620, coreRadius: 1575, baseRadius: 2700, inset: 36 }),
  oceanBounds: Object.freeze({ margin: 240, panBufferFactor: 1.02, minZoom: 0.18 }),
  terrainPlacement: Object.freeze({ x: 0, y: 0, width: 5574, height: 3240 }),
  // Limite interno do piso em pixels da arte original 800 × 465; o muro permanece intransponível.
  walkableArea: Object.freeze([
    [110, 154], [138, 169], [174, 160], [220, 153], [270, 148], [330, 145],
    [400, 143], [470, 145], [530, 151], [585, 160], [635, 172], [675, 184],
    [704, 193], [728, 208], [742, 230], [746, 259], [744, 292], [736, 326],
    [721, 355], [700, 377], [670, 393], [640, 406], [600, 416], [550, 423],
    [500, 428], [450, 431], [400, 432], [350, 431], [300, 428], [250, 423],
    [205, 416], [165, 405], [130, 390], [105, 372], [80, 350], [65, 324],
    [56, 294], [53, 262], [54, 230], [62, 202], [76, 179], [91, 163]
  ]),
  assetVersion: '20261214-island-05-v2-map-scale-150-portal-standard',
  assets: Object.freeze({
    terrain: Object.freeze({ key: 'island-05-terrain', path: 'assets/world/islands/island-05/terrain.webp' }),
    trees: Object.freeze([]),
    portal: Object.freeze({
      key: 'island-05-portal',
      path: 'assets/world/islands/island-04/idle_strip9.png',
      frameWidth: 192,
      frameHeight: 192,
      frameCount: 9,
      frameRate: 9
    }),
    structures: Object.freeze([])
  }),
  treeKeyMap: Object.freeze({}),
  treeLayout: Object.freeze([]),
  structureLayout: ISLAND_05_LAYOUT,
  validatedTreeIds: Object.freeze([]),
  treeTextureKeys: Object.freeze([]),
  spawnZones: Object.freeze([]),
  spawn: Object.freeze({ x: 2787, y: 2400 }),
  interactions: Object.freeze({
    islandHub: Object.freeze({
      id: 'island-05-return-portal',
      type: 'portal',
      x: 2787,
      y: 2925,
      radiusX: 180,
      radiusY: 260,
      activationRange: 360,
      approach: Object.freeze({ x: 2787, y: 2625 }),
      visualScale: 3.375
    })
  })
});
