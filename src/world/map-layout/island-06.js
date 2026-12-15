/**
 * Estruturas fixas da Ilha do Bosque.
 * Coordenadas no mundo 4096 × 3598, proporcionais ao terreno original 1200 × 1054.
 * Árvores distribuídas pelas bordas da clareira para preservar a área central de combate.
 */
const TREE_COLLISION = Object.freeze({ offsetY: -20, radiusX: 46, radiusY: 38 });

export const ISLAND_06_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-06-tree-autumn-west', assetKey: 'tree-bosque-autumn', x: 900, y: 1300, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-autumn-east', assetKey: 'tree-bosque-autumn', x: 2800, y: 1300, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-autumn-south', assetKey: 'tree-bosque-autumn', x: 2000, y: 3000, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-purple-north', assetKey: 'tree-bosque-purple', x: 1500, y: 850, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-purple-east', assetKey: 'tree-bosque-purple', x: 3500, y: 1900, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-purple-west', assetKey: 'tree-bosque-purple', x: 750, y: 1900, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-yellow-north', assetKey: 'tree-bosque-yellow', x: 2500, y: 850, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-yellow-east', assetKey: 'tree-bosque-yellow', x: 3200, y: 2700, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION }),
  Object.freeze({ id: 'island-06-tree-yellow-center', assetKey: 'tree-bosque-yellow', x: 1500, y: 1900, targetHeight: 520, sizeTier: 'large', collision: TREE_COLLISION })
]);

export const ISLAND_06_STRUCTURE_LAYOUT = Object.freeze([
  Object.freeze({ id: 'island-06-bosque-log', assetKey: 'island-06-bosque-log', x: 2350, y: 2350, targetHeight: 430, depthRole: 'structure', collision: Object.freeze({ offsetY: -35, radiusX: 92, radiusY: 68 }) })
]);
