/**
 * Pontos de interesse naturais e marcos visuais do Cordilheira Nefasta.
 * Coordenadas no mundo 3072 × 3072; a âncora Y corresponde à base de cada asset.
 */
export const ISLAND_02_LAYOUT = Object.freeze([
  {
    id: 'cordilheira-rock-mountain',
    assetKey: 'island-02-rock-mountain',
    x: 1616,
    y: 864,
    targetHeight: 1200,
    collision: Object.freeze({ offsetY: -84, radiusX: 350, radiusY: 184 })
  },
  {
    id: 'cordilheira-moss-cave',
    assetKey: 'island-02-moss-cave',
    x: 1960,
    y: 936,
    targetHeight: 425,
    collision: Object.freeze({
      shapes: Object.freeze([
        Object.freeze({ offsetX: -245, offsetY: -70, radiusX: 135, radiusY: 90 }),
        Object.freeze({ offsetX: 245, offsetY: -70, radiusX: 135, radiusY: 90 }),
        Object.freeze({ offsetY: -285, radiusX: 245, radiusY: 80 })
      ])
    })
  },
  {
    id: 'cordilheira-demonic-portal',
    assetKey: 'island-02-demonic-portal',
    x: 464,
    y: 1369,
    targetHeight: 500
  },
  {
    id: 'cordilheira-dry-tree',
    assetKey: 'island-02-dry-tree',
    x: 669,
    y: 1188,
    targetHeight: 384,
    collision: Object.freeze({ offsetY: -30, radiusX: 40, radiusY: 30 })
  },
  {
    id: 'cordilheira-dry-tree-east',
    assetKey: 'island-02-dry-tree',
    x: 2450,
    y: 1550,
    targetHeight: 384,
    collision: Object.freeze({ offsetY: -30, radiusX: 40, radiusY: 30 })
  },
  {
    id: 'cordilheira-dry-tree-southwest',
    assetKey: 'island-02-dry-tree',
    x: 1040,
    y: 2130,
    targetHeight: 384,
    collision: Object.freeze({ offsetY: -30, radiusX: 40, radiusY: 30 })
  },
  {
    id: 'cordilheira-wizard-statue',
    assetKey: 'island-02-wizard-statue',
    x: 1454,
    y: 1488,
    targetHeight: 941,
    collision: Object.freeze({ offsetY: -26, radiusX: 250, radiusY: 36 })
  }
]);
