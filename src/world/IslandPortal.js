/**
 * Cria a representação visual do ponto de viagem da ilha, quando configurado.
 * O portal é um elemento leve da cena e é destruído junto com o WorldBootstrap.
 */
export function createIslandPortal(scene, config) {
  const definition = config?.interactions?.islandHub;
  if (definition?.type !== 'portal') return null;

  const width = Math.max(48, Number(definition.visualWidth) || 112);
  const height = Math.max(72, Number(definition.visualHeight) || 164);
  const container = scene.add.container(definition.x, definition.y).setDepth(definition.y * 100 + 10);
  const aura = scene.add.ellipse(0, 0, width * 1.55, height * 1.3, 0x22d3ee, 0.12);
  aura.setStrokeStyle(5, 0x67e8f9, 0.5);
  const frame = scene.add.ellipse(0, 0, width, height, 0x0f172a, 0.94);
  frame.setStrokeStyle(7, 0x5eead4, 0.95);
  const core = scene.add.ellipse(0, 0, width * 0.66, height * 0.82, 0x164e63, 0.88);
  core.setStrokeStyle(2, 0xa5f3fc, 0.9);
  const light = scene.add.ellipse(0, 0, width * 0.28, height * 0.58, 0x67e8f9, 0.24);
  container.add([aura, frame, core, light]);
  return container;
}
