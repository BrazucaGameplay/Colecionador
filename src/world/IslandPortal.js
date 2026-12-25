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
    container.setData('portalHitTarget', portalImage);
    container.add(portalImage);
  }

  // Portais ilustrados recebem o texto acima do topo real da imagem, considerando
  // o tamanho final após escala. O acesso da Árvore Ancestral mantém sua posição aprovada.
  const labelOffset = isBridge
    ? (Number(definition.discoveryLabelOffsetY) || 0)
    : (Number(definition.discoveryLabelOffsetY) || (hasPortalAsset ? portalImageHeight + 70 : 590));

  const isReturnPortal = config?.id !== 'island-07';
  const title = isReturnPortal ? 'RETORNO' : 'PORTAL';
  const markerY = -labelOffset;
  const markerBaseScale = Number(definition.portalMarkerScale) > 0 ? Number(definition.portalMarkerScale) : 0.82;
  const marker = scene.add.container(Number(definition.discoveryLabelOffsetX) || 0, 0)
    .setScale(markerBaseScale);
  // Compensa o zoom lógico para manter o indicador legível sem ampliar a ponte.
  const updateMarkerScale = () => {
    const zoom = scene.cameraController?.inputCamera?.zoom || 0.12;
    marker.setScale(markerBaseScale / Math.max(0.12, zoom));
  };
  updateMarkerScale();
  scene.events.on('update', updateMarkerScale);
  scene.events.once('shutdown', () => scene.events.off('update', updateMarkerScale));
  const glow = scene.add.circle(0, markerY - 44, 22, 0xf4c76a, 0.2)
    .setStrokeStyle(4, 0xffe0a0, 0.95);
  const titleText = scene.add.text(0, markerY, title, {
    fontFamily: 'Almendra, Georgia, serif',
    fontSize: '25px',
    fontStyle: 'bold',
    color: '#ffe8a6',
    stroke: '#281307',
    strokeThickness: 5,
    backgroundColor: 'rgba(20, 12, 28, 0.9)',
    padding: { x: 12, y: 6 },
    align: 'center'
  }).setOrigin(0.5);
  const actionText = scene.add.text(0, markerY + 48, (isReturnPortal ? 'TOQUE PARA VOLTAR' : 'TOQUE PARA VIAJAR'), {
    fontFamily: 'Cormorant Garamond, Georgia, serif',
    fontSize: '16px',
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#21150d',
    strokeThickness: 4,
    backgroundColor: 'rgba(38, 24, 12, 0.92)',
    padding: { x: 10, y: 5 },
    align: 'center'
  }).setOrigin(0.5);

  marker.add([glow, titleText, actionText]);
  container.add(marker);
  scene.tweens.add({
    targets: glow,
    alpha: { from: 0.5, to: 1 },
    scale: { from: 0.86, to: 1.18 },
    duration: 900,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  return container;
}
