import { ISLAND_SHAPE } from './IslandShape.js';

const WORLD_MARGIN = 256;
const WORLD_PAN_BUFFER_FACTOR = 1.3;
const MIN_CAMERA_ZOOM = 0.18;

/** Returns centered world bounds that preserve the island margin and viewport pan buffer. */
export function calculateWorldBounds(viewWidth, viewHeight, shape = ISLAND_SHAPE, world = null, options = null) {
  const widthInView = Math.max(1, Number(viewWidth) || 1);
  const heightInView = Math.max(1, Number(viewHeight) || 1);
  if (world && options) {
    const margin = Math.max(0, Number(options.margin) || 0);
    const panBufferFactor = Math.max(1, Number(options.panBufferFactor) || 1);
    const minZoom = Math.max(0.01, Number(options.minZoom) || MIN_CAMERA_ZOOM);
    const width = Math.max(world.width + margin * 2, widthInView / minZoom * panBufferFactor);
    const height = Math.max(world.height + margin * 2, heightInView / minZoom * panBufferFactor);
    return Object.freeze({
      x: shape.centerX - width / 2,
      y: shape.centerY - height / 2,
      width,
      height
    });
  }
  // A geometria vem da ilha ativa; não reutilize o centro/raio da ilha inicial.
  const baseDiameter = (Math.max(1, Number(shape.baseRadius) || 1) + WORLD_MARGIN) * 2;
  const aspect = Math.max(0.1, widthInView / heightInView);
  const width = Math.max(
    baseDiameter * Math.max(1, aspect) * WORLD_PAN_BUFFER_FACTOR,
    widthInView / MIN_CAMERA_ZOOM * WORLD_PAN_BUFFER_FACTOR
  );
  const height = Math.max(
    baseDiameter * Math.max(1, 1 / aspect) * WORLD_PAN_BUFFER_FACTOR,
    heightInView / MIN_CAMERA_ZOOM * WORLD_PAN_BUFFER_FACTOR
  );
  return Object.freeze({
    x: shape.centerX - width / 2,
    y: shape.centerY - height / 2,
    width,
    height
  });
}
