/**
 * Pontos de interesse naturais do Pântano das Brumas.
 * Coordenadas no mundo 3072 × 3072; a âncora Y corresponde à base de cada asset.
 * Casas e construções foram removidas do mapa; permanecem apenas montanha e caverna.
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
  }
]);
