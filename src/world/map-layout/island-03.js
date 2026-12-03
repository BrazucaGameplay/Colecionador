/**
 * Decoração estática da Nova Ilha.
 * Coordenadas no mundo 3072 × 3072; Y é a âncora inferior de cada asset.
 * Os quatro objetos destacados possuem duas instâncias cada; a armadilha foi removida.
 * Colisões elípticas representam somente a base física de cada decoração, não a arte inteira.
 */
const fullImageCollision = targetHeight => Object.freeze({
  type: 'rectangle',
  offsetY: -targetHeight / 2,
  halfWidth: targetHeight / 2,
  halfHeight: targetHeight / 2
});

const MAP_VERTICAL_OFFSET = 1400;
export const ISLAND_03_VERTICAL_OFFSET = MAP_VERTICAL_OFFSET;

export const ISLAND_03_LAYOUT = Object.freeze([
  { id: 'island-03-spike-plant', assetKey: 'island-03-spike-plant', x: 670, y: 742, targetHeight: 300, collision: fullImageCollision(300) },
  { id: 'island-03-bones', assetKey: 'island-03-bones', x: 2070, y: 680, targetHeight: 220, collision: fullImageCollision(220) },
  { id: 'island-03-ruins-01', assetKey: 'island-03-ruins-01', x: 2577, y: 1159, targetHeight: 340, collision: fullImageCollision(340) },
  { id: 'island-03-many-eyes-plant', assetKey: 'island-03-many-eyes-plant', x: 1409, y: 1249, targetHeight: 260, collision: fullImageCollision(260) },
  { id: 'island-03-tentacle-plant', assetKey: 'island-03-tentacle-plant', x: 1200, y: 2530, targetHeight: 230, collision: fullImageCollision(230) },
  { id: 'island-03-ruins-02', assetKey: 'island-03-ruins-02', x: 553, y: 2665, targetHeight: 280, collision: fullImageCollision(280) },
  { id: 'island-03-rock-eyes', assetKey: 'island-03-rock-eyes', x: 470, y: 1530, targetHeight: 320, collision: fullImageCollision(320) },
  { id: 'island-03-eye-plant', assetKey: 'island-03-eye-plant', x: 981, y: 1942, targetHeight: 200, collision: fullImageCollision(200) },
  { id: 'island-03-ruins-03', assetKey: 'island-03-ruins-01', x: 1117, y: 812, targetHeight: 240, collision: fullImageCollision(240) },
  { id: 'island-03-rock-eyes-02', assetKey: 'island-03-rock-eyes', x: 1742, y: 1606, targetHeight: 380, collision: fullImageCollision(380) },
  { id: 'island-03-eye-plant-02', assetKey: 'island-03-eye-plant', x: 2394, y: 1999, targetHeight: 290, collision: fullImageCollision(290) },
  { id: 'island-03-spike-plant-02', assetKey: 'island-03-spike-plant', x: 2498, y: 746, targetHeight: 280, collision: fullImageCollision(280) },
  { id: 'island-03-bones-02', assetKey: 'island-03-bones', x: 2636, y: 2375, targetHeight: 240, collision: fullImageCollision(240) },
  { id: 'island-03-many-eyes-plant-02', assetKey: 'island-03-many-eyes-plant', x: 2064, y: 2590, targetHeight: 260, collision: fullImageCollision(260) },
  { id: 'island-03-tentacle-plant-02', assetKey: 'island-03-tentacle-plant', x: 1650, y: 324, targetHeight: 250, collision: fullImageCollision(250) }
].map(item => ({ ...item, y: item.y + MAP_VERTICAL_OFFSET })));
