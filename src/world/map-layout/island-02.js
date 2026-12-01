/**
 * Pontos de interesse naturais e marcos visuais do Pântano das Brumas.
 * Coordenadas no mundo 3072 × 3072; a âncora Y corresponde à base de cada asset.
 */
export const ISLAND_02_LAYOUT = Object.freeze([
  {
    id: 'swamp-rock-mountain',
    assetKey: 'island-02-rock-mountain',
    x: 1850,
    y: 1900,
    targetHeight: 1200,
    collision: Object.freeze({ offsetY: -84, radiusX: 350, radiusY: 184 })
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
    id: 'swamp-demonic-portal',
    assetKey: 'island-02-demonic-portal',
    x: 1120,
    y: 1320,
    targetHeight: 500
  },
  {
    id: 'swamp-dry-tree',
    assetKey: 'island-02-dry-tree',
    x: 900,
    y: 2250,
    targetHeight: 384
  },
  {
    id: 'swamp-wizard-statue',
    assetKey: 'island-02-wizard-statue',
    x: 2240,
    y: 2320,
    targetHeight: 420
  }
]);
