/**
 * Estruturas da Base.
 * Coordenadas no mundo 4096 × 3072; Y ancora o centro inferior da fundação.
 */
const collision = (offsetY, radiusX, radiusY) => Object.freeze({
  shapes: Object.freeze([
    Object.freeze({ type: 'ellipse', offsetY, radiusX, radiusY })
  ])
});
export const ISLAND_07_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-07-chest', assetKey: 'island-07-chest', x: 1489, y: 759, targetHeight: 260, depthRole: 'structure', collision: collision(-30, 120, 70) }),
  Object.freeze({ id: 'island-07-cage-1', assetKey: 'island-07-cage', x: 3144, y: 1564, targetHeight: 340, depthRole: 'structure', collision: collision(-38, 140, 82) }),
  Object.freeze({ id: 'island-07-cage-2', assetKey: 'island-07-cage', x: 3362, y: 1436, targetHeight: 340, depthRole: 'structure', collision: collision(-38, 140, 82) }),
  Object.freeze({ id: 'island-07-cage-3', assetKey: 'island-07-cage', x: 3575, y: 1321, targetHeight: 340, depthRole: 'structure', collision: collision(-38, 140, 82) }),
  Object.freeze({ id: 'island-07-bestiary', assetKey: 'island-07-bestiary', x: 1136, y: 832, targetHeight: 340, depthRole: 'structure', collision: collision(-38, 140, 82) }),
  Object.freeze({ id: 'island-07-shop', assetKey: 'island-07-shop', x: 1901, y: 768, targetHeight: 620, depthRole: 'structure', collision: collision(-72, 235, 112) }),
  Object.freeze({ id: 'island-07-house', assetKey: 'island-07-house', x: 3017, y: 1115, targetHeight: 700, depthRole: 'structure', collision: collision(-86, 260, 126) }),
  Object.freeze({ id: 'island-07-altar-sacrifice', assetKey: 'island-07-altar', x: 850, y: 1550, targetHeight: 500, depthRole: 'structure', animation: Object.freeze({ key: 'island-07-altar-sacrifice-loop', frameCount: 12, frameRate: 8, repeat: -1 }), collision: collision(-70, 250, 110) }),
  Object.freeze({ id: 'island-07-quest-npc', assetKey: 'island-07-quest-npc', x: 2480, y: 1540, targetHeight: 420, depthRole: 'structure', animation: Object.freeze({ key: 'island-07-quest-npc-training-loop', frameCount: 12, frameRate: 8, repeat: -1 }), collision: collision(-32, 145, 72) })
]);
