/**
 * Renderiza o asset visual do portal regional.
 * A interação usa a mesma definição islandHub e é tratada pelo fluxo de toque
 * existente em Game.tryInteractWithIslandHub, que abre o painel de destinos.
 */
export function createIslandPortal(scene, config) {
  const definition = config?.interactions?.islandHub;
  const asset = config?.assets?.portal;
  if (definition?.type !== 'portal' || !asset?.key) return null;
  if (!scene.textures.exists(asset.key)) {
    throw new Error('Textura do portal da ilha não foi carregada: ' + asset.key);
  }

  return scene.add.image(definition.x, definition.y, asset.key)
    .setOrigin(0.5, 1)
    .setScale(Number(definition.visualScale) || 0.55)
    .setDepth(definition.y * 100 + 10);
}
