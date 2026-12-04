/**
 * Posicionamento inicial da decoração da Ilha Glacial.
 * Coordenadas no mundo 6000 × 6000; Y é a âncora inferior de cada asset.
 * As posições são uma primeira distribuição e poderão ser refinadas no editor.
 */
const ellipse = (offsetY, radiusX, radiusY) => Object.freeze({
  offsetY, radiusX, radiusY
});

export const ISLAND_04_LAYOUT = Object.freeze([
  { id: 'island-04-dungeon', assetKey: 'island-04-dungeon', x: 2820, y: 2740, targetHeight: 1080, collision: ellipse(-42, 250, 105) },
  { id: 'island-04-fortress', assetKey: 'island-04-fortress', x: 4470, y: 1910, targetHeight: 820, collision: ellipse(-36, 205, 90) },
  { id: 'island-04-ice-hand', assetKey: 'island-04-ice-hand', x: 1510, y: 4140, targetHeight: 650, collision: ellipse(-28, 125, 70) },

  { id: 'island-04-glacial-crystal-01', assetKey: 'island-04-glacial-crystal', x: 1900, y: 2180, targetHeight: 310, collision: ellipse(-12, 48, 34) },
  { id: 'island-04-glacial-crystal-02', assetKey: 'island-04-glacial-crystal', x: 3940, y: 3650, targetHeight: 340, collision: ellipse(-12, 52, 36) },

  { id: 'island-04-snow-pine-01', assetKey: 'island-04-snow-pine', x: 1190, y: 1580, targetHeight: 330, collision: ellipse(-18, 34, 24) },
  { id: 'island-04-snow-pine-02', assetKey: 'island-04-snow-pine', x: 4650, y: 1280, targetHeight: 350, collision: ellipse(-18, 36, 25) },
  { id: 'island-04-snow-pine-03', assetKey: 'island-04-snow-pine', x: 4310, y: 4520, targetHeight: 320, collision: ellipse(-18, 33, 23) },
  { id: 'island-04-snow-pine-04', assetKey: 'island-04-snow-pine', x: 1510, y: 4820, targetHeight: 360, collision: ellipse(-18, 36, 25) },

  { id: 'island-04-snow-log-01', assetKey: 'island-04-snow-log', x: 2290, y: 1580, targetHeight: 190, collision: ellipse(-12, 55, 28) },
  { id: 'island-04-snow-log-02', assetKey: 'island-04-snow-log', x: 3650, y: 3020, targetHeight: 210, collision: ellipse(-12, 60, 30) },
  { id: 'island-04-snow-log-03', assetKey: 'island-04-snow-log', x: 2490, y: 4550, targetHeight: 180, collision: ellipse(-12, 52, 26) },

  { id: 'island-04-dry-bush-01', assetKey: 'island-04-dry-bush', x: 920, y: 2700, targetHeight: 145 },
  { id: 'island-04-dry-bush-02', assetKey: 'island-04-dry-bush', x: 5100, y: 3000, targetHeight: 155 },
  { id: 'island-04-dry-bush-03', assetKey: 'island-04-dry-bush', x: 3510, y: 5070, targetHeight: 140 },

  { id: 'island-04-snow-rock-01', assetKey: 'island-04-snow-rock', x: 1790, y: 3390, targetHeight: 165, collision: ellipse(-8, 43, 30) },
  { id: 'island-04-snow-rock-02', assetKey: 'island-04-snow-rock', x: 4170, y: 2600, targetHeight: 180, collision: ellipse(-8, 46, 32) },
  { id: 'island-04-snow-rock-03', assetKey: 'island-04-snow-rock', x: 3250, y: 4900, targetHeight: 155, collision: ellipse(-8, 40, 28) },

  { id: 'island-04-ice-well-01', assetKey: 'island-04-ice-well', x: 3020, y: 1190, targetHeight: 205, collision: ellipse(-10, 55, 38) },
  { id: 'island-04-ice-well-02', assetKey: 'island-04-ice-well', x: 4980, y: 4080, targetHeight: 195, collision: ellipse(-10, 52, 36) },
  { id: 'island-04-ice-well-03', assetKey: 'island-04-ice-well', x: 960, y: 4210, targetHeight: 185, collision: ellipse(-10, 50, 34) },

  { id: 'island-04-crystal-l3-01', assetKey: 'island-04-crystal-l3', x: 3500, y: 2040, targetHeight: 245, collision: ellipse(-10, 40, 30) },
  { id: 'island-04-crystal-l3-02', assetKey: 'island-04-crystal-l3', x: 2190, y: 3820, targetHeight: 230, collision: ellipse(-10, 38, 28) }
]);
