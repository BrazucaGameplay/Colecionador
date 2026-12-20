import { ANIMATION_SPEED_MULTIPLIER } from '../core/config/animation.js';
/**
 * Renderiza o portal regional e sua orientação explícita de uso.
 * A indicação acompanha o objeto no mundo e utiliza o fluxo de toque existente
 * em Game.tryInteractWithIslandHub, que abre o painel de destinos.
 */
export function createIslandPortal(scene, config) {
  const definition = config?.interactions?.islandHub;
  const isBridge = definition?.type === 'bridge';
  if (!definition || definition.showPortalMarker === false ||
      (isBridge && definition.showPortalMarker !== true) ||
      !Number.isFinite(definition.x) || !Number.isFinite(definition.y)) return null;

  const asset = config?.assets?.portal;
  if (asset?.key && !scene.textures.exists(asset.key)) {
    throw new Error('Textura do portal da ilha não foi carregada: ' + asset.key);
  }

  const hasPortalAsset = Boolean(asset?.key);
  const container = scene.add.container(definition.x, definition.y)
    .setDepth(definition.y * 100 + 10);
  let portalImageHeight = 0;

  if (hasPortalAsset) {
    let portalImage;
    if (asset.frameWidth && asset.frameHeight && asset.frameCount > 1) {
      const animationKey = asset.animationKey || config.id + '-portal-idle';
      if (!scene.anims.exists(animationKey)) {
        scene.anims.create({
          key: animationKey,
          frames: scene.anims.generateFrameNumbers(asset.key, { start: 0, end: asset.frameCount - 1 }),
          frameRate: (asset.frameRate || 9) * ANIMATION_SPEED_MULTIPLIER,
          repeat: -1
        });
      }
      portalImage = scene.add.sprite(0, 0, asset.key)
        .setOrigin(0.5, 1)
        .setScale(Number(definition.visualScale) || 0.55)
        .play(animationKey);
      container.setData('portalAnimationKey', animationKey);
    } else {
      portalImage = scene.add.image(0, 0, asset.key)
        .setOrigin(0.5, 1)
        .setScale(Number(definition.visualScale) || 0.55);
    }
    portalImageHeight = portalImage.displayHeight;
    container.add(portalImage);
  }

  // Portais ilustrados recebem o texto acima do topo real da imagem, considerando
  // o tamanho final após escala. O acesso da Árvore Ancestral mantém sua posição aprovada.
  const labelOffset = isBridge
    ? (Number(definition.discoveryLabelOffsetY) || 0)
    : (Number(definition.discoveryLabelOffsetY) || (hasPortalAsset ? portalImageHeight + 70 : 590));

  const title = hasPortalAsset || isBridge
    ? 'PORTAL'
    : 'PORTAL DA ÁRVORE ANCESTRAL';
  const markerY = -labelOffset;
  const marker = scene.add.container(0, 0)
    .setScale(Number(definition.portalMarkerScale) > 0 ? Number(definition.portalMarkerScale) : 1);
  const glow = scene.add.circle(0, markerY - 52, 24, 0x54d9ff, 0.18)
    .setStrokeStyle(3, 0x9cecff, 0.95);
  const core = scene.add.circle(0, markerY - 52, 9, 0x9cecff, 0.95);
  const titleText = scene.add.text(0, markerY, title, {
    fontFamily: 'Almendra, Georgia, serif',
    fontSize: '22px',
    fontStyle: 'bold',
    color: '#ffe8a6',
    stroke: '#281307',
    strokeThickness: 5,
    backgroundColor: 'rgba(20, 12, 28, 0.88)',
    padding: { x: 12, y: 7 },
    align: 'center'
  }).setOrigin(0.5);
  const actionText = scene.add.text(0, markerY + 39, 'TOQUE PARA VIAJAR', {
    fontFamily: 'Cormorant Garamond, Georgia, serif',
    fontSize: '18px',
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#10202d',
    strokeThickness: 5,
    backgroundColor: 'rgba(12, 35, 54, 0.9)',
    padding: { x: 11, y: 6 },
    align: 'center'
  }).setOrigin(0.5);

  marker.add([glow, core, titleText, actionText]);
  container.add(marker);
  scene.tweens.add({
    targets: [glow, core],
    alpha: { from: 0.58, to: 1 },
    scale: { from: 0.86, to: 1.18 },
    duration: 850,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  return container;
}
