const visibleTopRatioByTexture = new WeakMap();

function getVisibleTopRatio(sprite) {
  const texture = sprite?.texture;
  if (!texture || (typeof texture !== 'object' && typeof texture !== 'function')) return 0;
  const cached = visibleTopRatioByTexture.get(texture);
  if (cached !== undefined) return cached;

  let visibleTopRatio = 0;
  try {
    if (typeof document === 'undefined') return 0;
    const frames = texture.getFramesFromTextureSource?.(0, false)
      || texture.getFrameNames?.().map(name => texture.get(name)).filter(Boolean)
      || (sprite.frame ? [sprite.frame] : []);
    const firstFrame = frames[0] || sprite.frame;
    const sourceImage = firstFrame?.source?.image
      || texture.getSourceImage?.(firstFrame?.name)
      || texture.getSourceImage?.();
    const sourceWidth = Number(sourceImage?.naturalWidth || sourceImage?.width);
    const sourceHeight = Number(sourceImage?.naturalHeight || sourceImage?.height);
    if (!sourceImage || !(sourceWidth > 0) || !(sourceHeight > 0) || !frames.length) {
      visibleTopRatioByTexture.set(texture, 0);
      return 0;
    }

    const canvas = document.createElement('canvas');
    canvas.width = sourceWidth;
    canvas.height = sourceHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      visibleTopRatioByTexture.set(texture, 0);
      return 0;
    }
    context.drawImage(sourceImage, 0, 0, sourceWidth, sourceHeight);
    const pixels = context.getImageData(0, 0, sourceWidth, sourceHeight).data;
    let minimumRatio = 1;
    let foundVisiblePixel = false;

    for (const frame of frames) {
      const frameX = Math.max(0, Math.floor(Number(frame.cutX) || 0));
      const frameY = Math.max(0, Math.floor(Number(frame.cutY) || 0));
      const frameWidth = Math.max(1, Math.floor(Number(frame.cutWidth || frame.width) || 1));
      const frameHeight = Math.max(1, Math.floor(Number(frame.cutHeight || frame.height) || 1));
      const right = Math.min(sourceWidth, frameX + frameWidth);
      const bottom = Math.min(sourceHeight, frameY + frameHeight);
      let top = -1;

      for (let y = frameY; y < bottom && top < 0; y++) {
        for (let x = frameX; x < right; x++) {
          if (pixels[(y * sourceWidth + x) * 4 + 3] > 8) {
            top = y - frameY;
            break;
          }
        }
      }

      if (top >= 0) {
        foundVisiblePixel = true;
        minimumRatio = Math.min(minimumRatio, top / frameHeight);
      }
    }

    visibleTopRatio = foundVisiblePixel ? minimumRatio : 0;
    visibleTopRatioByTexture.set(texture, visibleTopRatio);
    canvas.width = 0;
    canvas.height = 0;
    return visibleTopRatio;
  } catch {
    visibleTopRatioByTexture.set(texture, 0);
    return 0;
  }
}

export function getVisibleSpriteTopY(sprite, anchorY, fallbackHeight = 0, fallbackOriginY = 0.5) {
  const displayHeight = Number(sprite?.displayHeight);
  const height = Number.isFinite(displayHeight) && displayHeight > 0
    ? displayHeight
    : fallbackHeight;
  const originY = Number.isFinite(sprite?.originY) ? sprite.originY : fallbackOriginY;
  return anchorY - height * originY + height * getVisibleTopRatio(sprite);
}
