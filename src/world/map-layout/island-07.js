/**
 * Estruturas da Ilha-Base.
 * Coordenadas no mundo 4096 × 3072; Y ancora o centro inferior da fundação.
 */
const collision = (offsetY, radiusX, radiusY) => Object.freeze({
  shapes: Object.freeze([
    Object.freeze({ type: 'ellipse', offsetY, radiusX, radiusY })
  ])
});
export const ISLAND_07_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-07-chest', assetKey: 'island-07-chest', x: 950, y: 1700, targetHeight: 260, depthRole: 'structure', collision: collision(-18, 92, 58) }),
  Object.freeze({ id: 'island-07-cage-1', assetKey: 'island-07-cage', x: 2300, y: 1700, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-cage-2', assetKey: 'island-07-cage', x: 2750, y: 1700, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-cage-3', assetKey: 'island-07-cage', x: 3200, y: 1700, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-bestiary', assetKey: 'island-07-bestiary', x: 2200, y: 900, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-shop', assetKey: 'island-07-shop', x: 1640, y: 650, targetHeight: 620, depthRole: 'structure', collision: collision(-34, 155, 88) }),
  Object.freeze({ id: 'island-07-house', assetKey: 'island-07-house', x: 2970, y: 1120, targetHeight: 620, depthRole: 'structure', collision: collision(-36, 160, 92) })
]);
