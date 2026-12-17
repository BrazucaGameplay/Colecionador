/**
 * Estruturas da Ilha-Base.
 * Coordenadas no mundo 4096 × 3072; Y ancora o centro inferior da fundação.
 */
const collision = (offsetY, radiusX, radiusY) => Object.freeze({
  shapes: Object.freeze([
    Object.freeze({ type: 'ellipse', offsetY, radiusX, radiusY })
  ])
});
const shopCollision = Object.freeze({
  offsetX: 231,
  offsetY: -79,
  shapes: Object.freeze([
    Object.freeze({ type: 'rectangle', halfWidth: 265, halfHeight: 79 })
  ])
});
export const ISLAND_07_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-07-shop', assetKey: 'island-07-shop', x: 1509, y: 801, targetHeight: 350, depthRole: 'structure', collision: shopCollision }),
  Object.freeze({ id: 'island-07-chest', assetKey: 'island-07-chest', x: 950, y: 1700, targetHeight: 260, depthRole: 'structure', collision: collision(-18, 92, 58) }),
  Object.freeze({ id: 'island-07-cage', assetKey: 'island-07-cage', x: 3150, y: 1700, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) })
]);
