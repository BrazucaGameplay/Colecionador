/**
 * Posicionamento inicial da decoração da Ilha Glacial.
 * Coordenadas no mundo 6000 × 8400; terreno começa em Y=2400; Y é a âncora inferior de cada asset.
 * As posições são uma primeira distribuição e poderão ser refinadas no editor.
 */
const ellipse = (offsetY, radiusX, radiusY) => Object.freeze({ type: 'ellipse', offsetY, radiusX, radiusY });

const pineFootprintEllipse = targetHeight => ellipse(
  -Math.round(targetHeight * 0.09),
  Math.round(targetHeight * 0.42),
  Math.round(targetHeight * 0.09)
);

const fullFootprintEllipse = targetHeight => Object.freeze({
  type: 'ellipse', offsetY: -targetHeight / 2,
  radiusX: targetHeight / 2, radiusY: targetHeight / 2
});

export const ISLAND_04_LAYOUT = Object.freeze([
  { id: 'island-04-dungeon', assetKey: 'island-04-dungeon', x: 3265, y: 2380, targetHeight: 2160, collision: ellipse(-84, 750, 315) },
  { id: 'island-04-fortress', assetKey: 'island-04-fortress', x: 3237, y: 2759, targetHeight: 820, collision: ellipse(-36, 308, 135) },
  { id: 'island-04-ice-hand', assetKey: 'island-04-ice-hand', x: 1227, y: 3370, targetHeight: 1300, collision: ellipse(-56, 375, 210) },

  { id: 'island-04-snow-pine-01', assetKey: 'island-04-snow-pine', x: 2581, y: 4759, targetHeight: 660, collision: pineFootprintEllipse(660) },
  { id: 'island-04-snow-pine-02', assetKey: 'island-04-snow-pine', x: 5460, y: 3650, targetHeight: 700, collision: pineFootprintEllipse(700) },
  { id: 'island-04-snow-pine-03', assetKey: 'island-04-snow-pine', x: 4312, y: 6985, targetHeight: 640, collision: pineFootprintEllipse(640) },
  { id: 'island-04-snow-pine-04', assetKey: 'island-04-snow-pine', x: 1510, y: 7220, targetHeight: 720, collision: pineFootprintEllipse(720) },

  { id: 'island-04-snow-log-01', assetKey: 'island-04-snow-log', x: 2338, y: 3031, targetHeight: 380, collision: ellipse(-24, 165, 84) },
  { id: 'island-04-snow-log-02', assetKey: 'island-04-snow-log', x: 3891, y: 8029, targetHeight: 420, collision: ellipse(-24, 180, 90) },
  { id: 'island-04-snow-log-03', assetKey: 'island-04-snow-log', x: 1083, y: 7918, targetHeight: 360, collision: ellipse(-24, 156, 78) },
  { id: 'island-04-snow-log-04', assetKey: 'island-04-snow-log', x: 3180, y: 4200, targetHeight: 380, collision: ellipse(-24, 165, 84) },
  { id: 'island-04-snow-log-05', assetKey: 'island-04-snow-log', x: 4500, y: 5700, targetHeight: 420, collision: ellipse(-24, 180, 90) },

  { id: 'island-04-dry-bush-01', assetKey: 'island-04-dry-bush', x: 920, y: 5100, targetHeight: 290, collision: fullFootprintEllipse(290) },
  { id: 'island-04-dry-bush-02', assetKey: 'island-04-dry-bush', x: 5100, y: 5400, targetHeight: 310, collision: fullFootprintEllipse(310) },
  { id: 'island-04-dry-bush-03', assetKey: 'island-04-dry-bush', x: 3510, y: 7470, targetHeight: 280, collision: fullFootprintEllipse(280) },
  { id: 'island-04-dry-bush-04', assetKey: 'island-04-dry-bush', x: 2500, y: 5000, targetHeight: 290, collision: fullFootprintEllipse(290) },
  { id: 'island-04-dry-bush-05', assetKey: 'island-04-dry-bush', x: 4800, y: 7100, targetHeight: 310, collision: fullFootprintEllipse(310) },

  { id: 'island-04-snow-rock-01', assetKey: 'island-04-snow-rock', x: 1790, y: 5790, targetHeight: 330, collision: ellipse(-16, 129, 90) },
  { id: 'island-04-snow-rock-02', assetKey: 'island-04-snow-rock', x: 4170, y: 5000, targetHeight: 360, collision: ellipse(-16, 138, 96) },
  { id: 'island-04-snow-rock-03', assetKey: 'island-04-snow-rock', x: 3250, y: 7300, targetHeight: 310, collision: ellipse(-16, 120, 84) },
  { id: 'island-04-snow-rock-04', assetKey: 'island-04-snow-rock', x: 2700, y: 3500, targetHeight: 330, collision: ellipse(-16, 129, 90) },
  { id: 'island-04-snow-rock-05', assetKey: 'island-04-snow-rock', x: 1200, y: 6000, targetHeight: 360, collision: ellipse(-16, 138, 96) },

  { id: 'island-04-ice-well-01', assetKey: 'island-04-ice-well', x: 3020, y: 3590, targetHeight: 460, depthRole: 'ground' },
  { id: 'island-04-ice-well-02', assetKey: 'island-04-ice-well', x: 4980, y: 6480, targetHeight: 460, depthRole: 'ground' },
  { id: 'island-04-ice-well-03', assetKey: 'island-04-ice-well', x: 960, y: 6610, targetHeight: 460, depthRole: 'ground' },
  { id: 'island-04-ice-well-04', assetKey: 'island-04-ice-well', x: 1900, y: 4700, targetHeight: 460, depthRole: 'ground' },
  { id: 'island-04-ice-well-05', assetKey: 'island-04-ice-well', x: 3900, y: 6100, targetHeight: 460, depthRole: 'ground' },

  { id: 'island-04-crystal-l3-01', assetKey: 'island-04-crystal-l3', x: 3500, y: 4440, targetHeight: 490, collision: ellipse(-20, 120, 90) },
  { id: 'island-04-crystal-l3-02', assetKey: 'island-04-crystal-l3', x: 2190, y: 6220, targetHeight: 460, collision: ellipse(-20, 114, 84) }
]);
