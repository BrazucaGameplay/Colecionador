/**
 * Estruturas decorativas do Pântano das Brumas.
 * Coordenadas no mundo 3072 × 3072; a âncora Y corresponde à base de cada asset.
 * Os obstáculos cobrem apenas a base física, sem bloquear toda a arte.
 */
export const ISLAND_02_LAYOUT = Object.freeze([
  {
    id: 'swamp-rock-mountain',
    assetKey: 'island-02-rock-mountain',
    x: 820,
    y: 1190,
    targetHeight: 600,
    collision: Object.freeze({ offsetY: -42, radiusX: 175, radiusY: 92 })
  },
  {
    id: 'swamp-wizard-tower',
    assetKey: 'island-02-wizard-tower',
    x: 2290,
    y: 1240,
    targetHeight: 460,
    collision: Object.freeze({ offsetY: -42, radiusX: 104, radiusY: 78 })
  },
  {
    id: 'swamp-watermill',
    assetKey: 'island-02-watermill',
    x: 690,
    y: 1810,
    targetHeight: 470,
    collision: Object.freeze({ offsetY: -46, radiusX: 150, radiusY: 94 })
  },
  {
    id: 'swamp-moss-cave',
    assetKey: 'island-02-moss-cave',
    x: 2370,
    y: 1900,
    targetHeight: 500,
    collision: Object.freeze({ offsetY: -28, radiusX: 235, radiusY: 78 })
  },
  {
    id: 'swamp-forge',
    assetKey: 'island-02-forge',
    x: 1050,
    y: 2320,
    targetHeight: 390,
    collision: Object.freeze({ offsetY: -36, radiusX: 86, radiusY: 70 })
  },
  {
    id: 'swamp-pots-fountain',
    assetKey: 'island-02-pots-fountain',
    x: 2070,
    y: 2320,
    targetHeight: 320,
    collision: Object.freeze({ offsetY: -30, radiusX: 62, radiusY: 54 })
  }
]);
