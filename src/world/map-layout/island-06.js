/**
 * Estruturas fixas do Bosque do Guardião.
 * Coordenadas no mundo 4096 × 3598, proporcionais ao terreno original 1200 × 1054.
 * Árvores distribuídas pelas bordas da clareira para preservar a área central de combate.
 */
const treeCollision = height => Object.freeze({
  offsetY: -Math.round(height * 0.038),
  radiusX: Math.round(height * 0.088),
  radiusY: Math.round(height * 0.073)
});

export const ISLAND_06_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-06-tree-autumn-west', assetKey: 'tree-bosque-autumn', x: 900, y: 1300, targetHeight: 420, sizeTier: 'medium', collision: treeCollision(420) }),
  Object.freeze({ id: 'island-06-tree-autumn-east', assetKey: 'tree-bosque-autumn', x: 2800, y: 1300, targetHeight: 330, sizeTier: 'small', collision: treeCollision(330) }),
  Object.freeze({ id: 'island-06-tree-autumn-south', assetKey: 'tree-bosque-autumn', x: 2000, y: 2350, targetHeight: 520, sizeTier: 'large', collision: treeCollision(520) }),
  Object.freeze({ id: 'island-06-tree-purple-north', assetKey: 'tree-bosque-purple', x: 1500, y: 850, targetHeight: 420, sizeTier: 'medium', collision: treeCollision(420) }),
  Object.freeze({ id: 'island-06-tree-purple-east', assetKey: 'tree-bosque-purple', x: 3500, y: 1900, targetHeight: 520, sizeTier: 'large', collision: treeCollision(520) }),
  Object.freeze({ id: 'island-06-tree-purple-west', assetKey: 'tree-bosque-purple', x: 750, y: 1900, targetHeight: 330, sizeTier: 'small', collision: treeCollision(330) }),
  Object.freeze({ id: 'island-06-tree-yellow-north', assetKey: 'tree-bosque-yellow', x: 2500, y: 850, targetHeight: 330, sizeTier: 'small', collision: treeCollision(330) }),
  Object.freeze({ id: 'island-06-tree-yellow-east', assetKey: 'tree-bosque-yellow', x: 3200, y: 2100, targetHeight: 520, sizeTier: 'large', collision: treeCollision(520) }),
  Object.freeze({ id: 'island-06-tree-yellow-center', assetKey: 'tree-bosque-yellow', x: 1500, y: 1900, targetHeight: 420, sizeTier: 'medium', collision: treeCollision(420) })
]);

export const ISLAND_06_STRUCTURE_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-06-bosque-log', assetKey: 'island-06-bosque-log', x: 2350, y: 2350, targetHeight: 430, depthRole: 'structure', collision: Object.freeze({ offsetY: -35, radiusX: 92, radiusY: 68 }) })
]);
