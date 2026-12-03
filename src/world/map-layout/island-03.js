/**
 * Decoração estática da Nova Ilha.
 * Coordenadas no mundo 3072 × 3072; Y é a âncora inferior de cada asset.
 * Os quatro objetos destacados possuem duas instâncias cada; a armadilha foi removida.
 * Colisões elípticas representam somente a base física de cada decoração, não a arte inteira.
 */
export const ISLAND_03_LAYOUT = Object.freeze([
  { id: 'island-03-spike-plant', assetKey: 'island-03-spike-plant', x: 670, y: 742, targetHeight: 300, collision: Object.freeze({ offsetY: -16, radiusX: 34, radiusY: 26 }) },
  { id: 'island-03-bones', assetKey: 'island-03-bones', x: 2070, y: 680, targetHeight: 220, collision: Object.freeze({ offsetY: -10, radiusX: 36, radiusY: 22 }) },
  { id: 'island-03-ruins-01', assetKey: 'island-03-ruins-01', x: 2577, y: 1159, targetHeight: 340, collision: Object.freeze({ offsetY: -26, radiusX: 82, radiusY: 44 }) },
  { id: 'island-03-many-eyes-plant', assetKey: 'island-03-many-eyes-plant', x: 1409, y: 1249, targetHeight: 260, collision: Object.freeze({ offsetY: -18, radiusX: 46, radiusY: 32 }) },
  { id: 'island-03-tentacle-plant', assetKey: 'island-03-tentacle-plant', x: 1200, y: 2530, targetHeight: 230, collision: Object.freeze({ offsetY: -10, radiusX: 42, radiusY: 22 }) },
  { id: 'island-03-ruins-02', assetKey: 'island-03-ruins-02', x: 553, y: 2665, targetHeight: 280, collision: Object.freeze({ offsetY: -22, radiusX: 68, radiusY: 38 }) },
  { id: 'island-03-rock-eyes', assetKey: 'island-03-rock-eyes', x: 470, y: 1530, targetHeight: 320, collision: Object.freeze({ offsetY: -24, radiusX: 62, radiusY: 44 }) },
  { id: 'island-03-eye-plant', assetKey: 'island-03-eye-plant', x: 981, y: 1942, targetHeight: 200, collision: Object.freeze({ offsetY: -10, radiusX: 30, radiusY: 24 }) },
  { id: 'island-03-ruins-03', assetKey: 'island-03-ruins-01', x: 1117, y: 812, targetHeight: 240, collision: Object.freeze({ offsetY: -18, radiusX: 56, radiusY: 32 }) },
  { id: 'island-03-rock-eyes-02', assetKey: 'island-03-rock-eyes', x: 1742, y: 1606, targetHeight: 380, collision: Object.freeze({ offsetY: -28, radiusX: 72, radiusY: 50 }) },
  { id: 'island-03-eye-plant-02', assetKey: 'island-03-eye-plant', x: 2394, y: 1999, targetHeight: 290, collision: Object.freeze({ offsetY: -16, radiusX: 42, radiusY: 30 }) },
  { id: 'island-03-spike-plant-02', assetKey: 'island-03-spike-plant', x: 2498, y: 746, targetHeight: 280, collision: Object.freeze({ offsetY: -14, radiusX: 34, radiusY: 26 }) },
  { id: 'island-03-bones-02', assetKey: 'island-03-bones', x: 2636, y: 2375, targetHeight: 240, collision: Object.freeze({ offsetY: -11, radiusX: 38, radiusY: 24 }) },
  { id: 'island-03-many-eyes-plant-02', assetKey: 'island-03-many-eyes-plant', x: 2064, y: 2590, targetHeight: 260, collision: Object.freeze({ offsetY: -18, radiusX: 46, radiusY: 32 }) },
  { id: 'island-03-tentacle-plant-02', assetKey: 'island-03-tentacle-plant', x: 1650, y: 324, targetHeight: 250, collision: Object.freeze({ offsetY: -11, radiusX: 44, radiusY: 24 }) }
]);
