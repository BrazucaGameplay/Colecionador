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
  Object.freeze({ id: 'island-07-chest', assetKey: 'island-07-chest', x: 1418, y: 786, targetHeight: 260, depthRole: 'structure', collision: collision(-18, 92, 58) }),
  Object.freeze({ id: 'island-07-cage-1', assetKey: 'island-07-cage', x: 3146, y: 1625, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-cage-2', assetKey: 'island-07-cage', x: 3365, y: 1490, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-cage-3', assetKey: 'island-07-cage', x: 3586, y: 1353, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-bestiary', assetKey: 'island-07-bestiary', x: 1118, y: 843, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) }),
  Object.freeze({ id: 'island-07-shop', assetKey: 'island-07-shop', x: 1932, y: 769, targetHeight: 620, depthRole: 'structure', collision: collision(-34, 155, 88) }),
  Object.freeze({ id: 'island-07-house', assetKey: 'island-07-house', x: 3074, y: 1113, targetHeight: 680, depthRole: 'structure', collision: collision(-36, 160, 92) })
]);
