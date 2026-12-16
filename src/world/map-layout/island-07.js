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
  Object.freeze({ id: 'island-07-shop', assetKey: 'island-07-shop', x: 1320, y: 820, targetHeight: 440, depthRole: 'structure', collision: collision(-20, 180, 64) }),
  Object.freeze({ id: 'island-07-house', assetKey: 'island-07-house', x: 2350, y: 1350, targetHeight: 500, depthRole: 'structure', collision: collision(-28, 245, 88) }),
  Object.freeze({ id: 'island-07-chest', assetKey: 'island-07-chest', x: 950, y: 1700, targetHeight: 260, depthRole: 'structure', collision: collision(-18, 92, 58) }),
  Object.freeze({ id: 'island-07-cage', assetKey: 'island-07-cage', x: 3150, y: 1700, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) })
]);
