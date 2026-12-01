import { getRenderPixelRatio, toRenderPixels } from '../../core/rendering/CanvasResolutionController.js';

const CAMERA_ZOOM = Object.freeze({ min: 0.18, max: 0.6, default: 0.18 });
const CAMERA_FOLLOW_LERP = 0.06;
const CAMERA_RETURN_SPEED = 2.0; // exponential smoothing rate per second

/** Owns world-camera framing, follow, zoom limits and the screen-space HUD camera. */
export default class CameraController {
  constructor(scene) {
    if (!scene) throw new TypeError('CameraController precisa de uma cena.');
    this.scene = scene;
    this.camera = null;
    this.uiCamera = null;
    this.target = null;
    this.followActive = false;
    this.manualFollow = false;
    this.pixelRatio = getRenderPixelRatio();
    this.viewportWidth = 0;
    this.viewportHeight = 0;
  }

  initialize(target) {
    if (this.camera) throw new Error('CameraController já foi inicializado.');
    if (!target) throw new TypeError('CameraController precisa do sprite seguido.');
    const scene = this.scene;
    const bounds = scene.oceanBounds;
    if (!bounds) throw new Error('Os limites do oceano precisam existir antes da câmera.');
    this.target = target;
    this.pixelRatio = getRenderPixelRatio();
    this.camera = scene.cameras.main;
    this.camera.setViewport(0, 0, toRenderPixels(scene.scale.width), toRenderPixels(scene.scale.height));
    this.viewportWidth = this.camera.width;
    this.viewportHeight = this.camera.height;
    this.camera.setBounds(bounds.x, bounds.y, bounds.width, bounds.height);
    // O mundo usa zoom fracionário (0.18x–0.6x) e arte pintada, não pixel art.
    // O Phaser alerta que roundPixels pode gerar jitter com zoom não inteiro.
    this.camera.roundPixels = false;
    this.camera.setZoom(Math.max(this.getMinimumZoom(), CAMERA_ZOOM.default) * this.pixelRatio);
    this.clampToWorld();
    this.followPlayer();
    return this.camera;
  }

  getMinimumZoom() { return CAMERA_ZOOM.min; }
  getMaximumZoom() { return CAMERA_ZOOM.max; }

  followPlayer({ smoothReturn = false } = {}) {
    if (!this.camera || !this.target || this.followActive) return;
    if (smoothReturn) {
      // startFollow immediately rewrites scrollX/scrollY to the target position.
      // Keep the current view and ease it toward the player in update() instead.
      this.camera.stopFollow();
      this.manualFollow = true;
      this.followActive = true;
      return;
    }
    this.manualFollow = false;
    this.camera.startFollow(this.target, false, CAMERA_FOLLOW_LERP, CAMERA_FOLLOW_LERP);
    this.followActive = true;
  }

  update(delta = 16.67) {
    if (!this.manualFollow || !this.camera || !this.target) return;
    const elapsed = Math.max(0, Number(delta) || 0);
    if (elapsed === 0) return;
    const alpha = 1 - Math.exp(-CAMERA_RETURN_SPEED * elapsed / 1000);
    const desiredX = this.target.x - this.camera.width / 2;
    const desiredY = this.target.y - this.camera.height / 2;
    this.camera.scrollX += (desiredX - this.camera.scrollX) * alpha;
    this.camera.scrollY += (desiredY - this.camera.scrollY) * alpha;
    this.clampToWorld();
  }

  handleManualPan() {
    this.followActive = false;
    this.manualFollow = false;
  }

  clampToWorld() {
    const bounds = this.scene?.oceanBounds;
    const camera = this.camera;
    if (!camera || !bounds) return;
    const ratio = this.pixelRatio || 1;
    const logicalWidth = camera.width / ratio;
    const logicalHeight = camera.height / ratio;
    const logicalZoom = camera.zoom / ratio;
    const physicalOffsetX = (camera.width - logicalWidth) / 2;
    const physicalOffsetY = (camera.height - logicalHeight) / 2;
    const logicalScrollX = camera.scrollX + physicalOffsetX;
    const logicalScrollY = camera.scrollY + physicalOffsetY;
    const visibleWidth = logicalWidth / logicalZoom;
    const visibleHeight = logicalHeight / logicalZoom;
    const maxScrollX = bounds.x + bounds.width - visibleWidth;
    const maxScrollY = bounds.y + bounds.height - visibleHeight;
    const clampedScrollX = maxScrollX < bounds.x
      ? bounds.x + (bounds.width - visibleWidth) / 2
      : Math.max(bounds.x, Math.min(logicalScrollX, maxScrollX));
    const clampedScrollY = maxScrollY < bounds.y
      ? bounds.y + (bounds.height - visibleHeight) / 2
      : Math.max(bounds.y, Math.min(logicalScrollY, maxScrollY));
    camera.scrollX = clampedScrollX - physicalOffsetX;
    camera.scrollY = clampedScrollY - physicalOffsetY;
  }

  createHudCamera(excludedLayer) {
    if (!this.camera || this.uiCamera) throw new Error('Câmera principal ausente ou HUD já criada.');
    const scene = this.scene;
    this.uiCamera = scene.cameras.add(0, 0, toRenderPixels(scene.scale.width), toRenderPixels(scene.scale.height), false);
    this.uiCamera.setZoom(this.pixelRatio).setScroll(0, 0);
    this.uiCamera.roundPixels = true;
    this.camera.ignore(excludedLayer);
    this.uiCamera.ignore(scene.children.list.filter(child => child !== excludedLayer));
    scene.scale.on('resize', this.resize, this);
    // Reaplica a viewport física caso a tela tenha sido redimensionada durante o carregamento da ilha.
    this.resize({ width: scene.scale.width, height: scene.scale.height });
    return this.uiCamera;
  }

  resize(gameSize) {
    if (!this.uiCamera || !this.camera) return;
    const scene = this.scene;
    const width = gameSize?.width || scene.scale.width;
    const height = gameSize?.height || scene.scale.height;
    const previousCenterX = this.camera.scrollX + this.viewportWidth / 2;
    const previousCenterY = this.camera.scrollY + this.viewportHeight / 2;
    const nextPixelRatio = getRenderPixelRatio();
    const logicalZoom = this.camera.zoom / this.pixelRatio;
    this.pixelRatio = nextPixelRatio;
    this.camera.setViewport(0, 0, toRenderPixels(width), toRenderPixels(height));
    this.camera.scrollX = previousCenterX - this.camera.width / 2;
    this.camera.scrollY = previousCenterY - this.camera.height / 2;
    this.viewportWidth = this.camera.width;
    this.viewportHeight = this.camera.height;
    this.uiCamera.setViewport(0, 0, toRenderPixels(width), toRenderPixels(height));
    this.uiCamera.setZoom(nextPixelRatio);
    scene.worldBootstrap.updateOceanBounds(width, height);
    const bounds = scene.oceanBounds;
    this.camera.setBounds(bounds.x, bounds.y, bounds.width, bounds.height);
    this.camera.setZoom(Math.max(this.getMinimumZoom(), logicalZoom) * nextPixelRatio);
    this.clampToWorld();
  }

  destroy() {
    if (!this.scene) return;
    this.scene.scale.off('resize', this.resize, this);
    if (this.uiCamera) this.scene.cameras.remove(this.uiCamera);
    this.uiCamera = null;
    this.camera = null;
    this.target = null;
    this.followActive = false;
    this.manualFollow = false;
    this.scene = null;
  }
}
