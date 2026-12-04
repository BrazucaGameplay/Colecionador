/**
 * Posicionamento inicial da decoração da Ilha Glacial.
 * Coordenadas no mundo 6000 × 6000; Y é a âncora inferior de cada asset.
 * As posições são uma primeira distribuição e poderão ser refinadas no editor.
 */
const ellipse = (offsetY, radiusX, radiusY) => Object.freeze({
  offsetY, radiusX, radiusY
});

export const ISLAND_04_LAYOUT = Object.freeze([
  { id: 'island-04-dungeon', assetKey: 'island-04-dungeon', x: 2820, y: 2740, targetHeight: 2160, collision: ellipse(-84, 500, 210) },
  { id: 'island-04-fortress', assetKey: 'island-04-fortress', x: 4470, y: 1910, targetHeight: 820, collision: ellipse(-36, 205, 90) },
  { id: 'island-04-ice-hand', assetKey: 'island-04-ice-hand', x: 1510, y: 4140, targetHeight: 1300, collision: ellipse(-56, 250, 140) },

  { id: 'island-04-snow-pine-01', assetKey: 'island-04-snow-pine', x: 1190, y: 1580, targetHeight: 660, collision: ellipse(-36, 68, 48) },
  { id: 'island-04-snow-pine-02', assetKey: 'island-04-snow-pine', x: 4650, y: 1280, targetHeight: 700, collision: ellipse(-36, 72, 50) },
  { id: 'island-04-snow-pine-03', assetKey: 'island-04-snow-pine', x: 4310, y: 4520, targetHeight: 640, collision: ellipse(-36, 66, 46) },
  { id: 'island-04-snow-pine-04', assetKey: 'island-04-snow-pine', x: 1510, y: 4820, targetHeight: 720, collision: ellipse(-36, 72, 50) },

  { id: 'island-04-snow-log-01', assetKey: 'island-04-snow-log', x: 2290, y: 1580, targetHeight: 380, collision: ellipse(-24, 110, 56) },
  { id: 'island-04-snow-log-02', assetKey: 'island-04-snow-log', x: 3650, y: 3020, targetHeight: 420, collision: ellipse(-24, 120, 60) },
  { id: 'island-04-snow-log-03', assetKey: 'island-04-snow-log', x: 2490, y: 4550, targetHeight: 360, collision: ellipse(-24, 104, 52) },
  { id: 'island-04-snow-log-04', assetKey: 'island-04-snow-log', x: 3180, y: 1800, targetHeight: 380, collision: ellipse(-24, 110, 56) },
  { id: 'island-04-snow-log-05', assetKey: 'island-04-snow-log', x: 4500, y: 3300, targetHeight: 420, collision: ellipse(-24, 120, 60) },

  { id: 'island-04-dry-bush-01', assetKey: 'island-04-dry-bush', x: 920, y: 2700, targetHeight: 290 },
  { id: 'island-04-dry-bush-02', assetKey: 'island-04-dry-bush', x: 5100, y: 3000, targetHeight: 310 },
  { id: 'island-04-dry-bush-03', assetKey: 'island-04-dry-bush', x: 3510, y: 5070, targetHeight: 280 },
  { id: 'island-04-dry-bush-04', assetKey: 'island-04-dry-bush', x: 2500, y: 2600, targetHeight: 290 },
  { id: 'island-04-dry-bush-05', assetKey: 'island-04-dry-bush', x: 4800, y: 4700, targetHeight: 310 },

  { id: 'island-04-snow-rock-01', assetKey: 'island-04-snow-rock', x: 1790, y: 3390, targetHeight: 330, collision: ellipse(-16, 86, 60) },
  { id: 'island-04-snow-rock-02', assetKey: 'island-04-snow-rock', x: 4170, y: 2600, targetHeight: 360, collision: ellipse(-16, 92, 64) },
  { id: 'island-04-snow-rock-03', assetKey: 'island-04-snow-rock', x: 3250, y: 4900, targetHeight: 310, collision: ellipse(-16, 80, 56) },
  { id: 'island-04-snow-rock-04', assetKey: 'island-04-snow-rock', x: 2700, y: 1100, targetHeight: 330, collision: ellipse(-16, 86, 60) },
  { id: 'island-04-snow-rock-05', assetKey: 'island-04-snow-rock', x: 1200, y: 3600, targetHeight: 360, collision: ellipse(-16, 92, 64) },

  { id: 'island-04-ice-well-01', assetKey: 'island-04-ice-well', x: 3020, y: 1190, targetHeight: 410, collision: ellipse(-20, 110, 76) },
  { id: 'island-04-ice-well-02', assetKey: 'island-04-ice-well', x: 4980, y: 4080, targetHeight: 390, collision: ellipse(-20, 104, 72) },
  { id: 'island-04-ice-well-03', assetKey: 'island-04-ice-well', x: 960, y: 4210, targetHeight: 370, collision: ellipse(-20, 100, 68) },

  { id: 'island-04-crystal-l3-01', assetKey: 'island-04-crystal-l3', x: 3500, y: 2040, targetHeight: 490, collision: ellipse(-20, 80, 60) },
  { id: 'island-04-crystal-l3-02', assetKey: 'island-04-crystal-l3', x: 2190, y: 3820, targetHeight: 460, collision: ellipse(-20, 76, 56) }
]);
