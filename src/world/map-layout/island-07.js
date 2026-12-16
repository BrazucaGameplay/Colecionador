/**
 * Estruturas fixas da Ilha-Base.
 * Coordenadas no mundo 4096 × 3072; Y ancora a base de cada asset.
 * Loja e Bestiário ficam junto à muralha superior; baú e jaula ocupam as laterais.
 */
const collision = (offsetY, radiusX, radiusY) => Object.freeze({
  shapes: Object.freeze([
    Object.freeze({ type: 'ellipse', offsetY, radiusX, radiusY })
  ])
});

export const ISLAND_07_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-07-shop', assetKey: 'island-07-shop', x: 1320, y: 1050, targetHeight: 500, depthRole: 'structure', collision: collision(-34, 170, 82) }),
  Object.freeze({ id: 'island-07-bestiary', assetKey: 'island-07-bestiary', x: 2770, y: 1050, targetHeight: 500, depthRole: 'structure', collision: collision(-34, 165, 82) }),
  Object.freeze({ id: 'island-07-chest', assetKey: 'island-07-chest', x: 950, y: 1700, targetHeight: 260, depthRole: 'structure', collision: collision(-18, 92, 58) }),
  Object.freeze({ id: 'island-07-cage', assetKey: 'island-07-cage', x: 3150, y: 1700, targetHeight: 340, depthRole: 'structure', collision: collision(-24, 112, 68) })
]);
