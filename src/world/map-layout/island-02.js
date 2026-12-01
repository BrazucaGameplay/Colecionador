/**
 * Estruturas decorativas do Pântano das Brumas.
 * Coordenadas no mundo 3072 × 3072; a âncora Y corresponde à base de cada asset.
 * As posições aproximam os círculos de referência enviados pelo usuário.
 */
export const ISLAND_02_LAYOUT = Object.freeze([
  {
    id: 'swamp-rock-mountain',
    assetKey: 'island-02-rock-mountain',
    x: 820,
    y: 1190,
    targetHeight: 1200,
    collision: Object.freeze({ offsetY: -84, radiusX: 350, radiusY: 184 })
  },
  {
    id: 'swamp-wizard-tower',
    assetKey: 'island-02-wizard-tower',
    x: 1980,
    y: 760,
    targetHeight: 920,
    collision: Object.freeze({ offsetY: -84, radiusX: 208, radiusY: 156 })
  },
  {
    id: 'swamp-watermill',
    assetKey: 'island-02-watermill',
    x: 1780,
    y: 900,
    targetHeight: 705,
    collision: Object.freeze({ offsetY: -69, radiusX: 225, radiusY: 141 })
  },
  {
    id: 'swamp-moss-cave',
    assetKey: 'island-02-moss-cave',
    x: 690,
    y: 1810,
    targetHeight: 425,
    collision: Object.freeze({ offsetY: -24, radiusX: 200, radiusY: 66 })
  },
  {
    id: 'swamp-forge',
    assetKey: 'island-02-forge',
    x: 2630,
    y: 2050,
    targetHeight: 780,
    collision: Object.freeze({ offsetY: -72, radiusX: 172, radiusY: 140 })
  },
  {
    id: 'swamp-pots-fountain',
    assetKey: 'island-02-pots-fountain',
    x: 2820,
    y: 2200,
    targetHeight: 320,
    collision: Object.freeze({ offsetY: -30, radiusX: 62, radiusY: 54 })
  }
]);
