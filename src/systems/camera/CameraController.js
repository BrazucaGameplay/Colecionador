import { getCanvasLogicalSize, getRenderPixelRatio, toRenderPixels } from '../../core/rendering/CanvasResolutionController.js';

const CAMERA_ZOOM = Object.freeze({ min: 0.18, max: 0.6, default: 0.18 });
const CAMERA_MODE = Object.freeze({ FOLLOW: 'follow', MANUAL: 'manual', RETURN: 'return' });
const CAMERA_FOLLOW_SPEED = 8;
const CAMERA_RETURN_SPEED = 12;
const CAMERA_SETTLE_DISTANCE = 0.5;

/** Exposes logical CSS-pixel camera coordinates over Phaser's physical render viewport. */
export default class CameraController {
  constructor(scene) {
    if (!scene) throw new TypeError('CameraController precisa de uma cena.');
    this.scene = scene;
    this.camera = null;
    this.uiCamera = null;
    this.target = null;
    this.mode = CAMERA_MODE.MANUAL;
    this.pixelRatio = getRenderPixelRatio();
    this.inputCamera = this.createLogicalCameraAdapter();
    this.handleCanvasResolutionChange = this.resize.bind(this);
  }

  initialize(target) {
    if (this.camera) throw new Error('CameraController já foi inicializado.');
    if (!target) throw new TypeError('CameraController precisa do sprite seguido.');
    const scene = this.scene;
    if (!scene.worldBounds) throw new Error('Os limites do oceano precisam existir antes da câmera.');
    this.target = target;
    this.pixelRatio = getRenderPixelRatio();
    this.camera = scene.cameras.main;
    const logicalSize = getCanvasLogicalSize(scene.game);
    this.applyRenderViewport(this.camera, logicalSize.width, logicalSize.height);
    scene.worldBootstrap?.updateWorldBounds(logicalSize.width, logicalSize.height);
    this.camera.roundPixels = false;
    this.camera.setZoom(CAMERA_ZOOM.default * this.pixelRatio);
    this.followPlayer();
    this.clampToWorld();
    scene.game.events.on('canvasresolutionchange', this.handleCanvasResolutionChange);
    return this.camera;
  }

  createLogicalCameraAdapter() {
    const owner = this;
    return {
      get width() { return owner.getLogicalWidth(); },
      get height() { return owner.getLogicalHeight(); },
      get zoom() { return owner.camera ? owner.camera.zoom / owner.pixelRatio : CAMERA_ZOOM.default; },
      set zoom(value) { this.setZoom(value); },
      get scrollX() { return owner.getLogicalScrollX(); },
      set scrollX(value) { owner.setLogicalScrollX(value); },
      get scrollY() { return owner.getLogicalScrollY(); },
      set scrollY(value) { owner.setLogicalScrollY(value); },
      setZoom(value) {
        if (owner.camera) owner.camera.setZoom(value * owner.pixelRatio);
        return this;
      },
      getWorldPoint(x, y) {
        return owner.camera
          ? owner.camera.getWorldPoint(x * owner.pixelRatio, y * owner.pixelRatio)
          : { x: 0, y: 0 };
      },
      stopFollow() {
        owner.handleManualPan();
        return this;
      }
    };
  }

  getLogicalWidth() { return this.camera ? this.camera.width / this.pixelRatio : 0; }
  getLogicalHeight() { return this.camera ? this.camera.height / this.pixelRatio : 0; }
  getLogicalOffsetX() { return this.camera ? (this.camera.width - this.getLogicalWidth()) / 2 : 0; }
  getLogicalOffsetY() { return this.camera ? (this.camera.height - this.getLogicalHeight()) / 2 : 0; }
  getLogicalScrollX() { return this.camera ? this.camera.scrollX + this.getLogicalOffsetX() : 0; }
  getLogicalScrollY() { return this.camera ? this.camera.scrollY + this.getLogicalOffsetY() : 0; }
  setLogicalScrollX(value) { if (this.camera) this.camera.scrollX = value - this.getLogicalOffsetX(); }
  setLogicalScrollY(value) { if (this.camera) this.camera.scrollY = value - this.getLogicalOffsetY(); }
  applyRenderViewport(camera, width, height) { camera.setViewport(0, 0, toRenderPixels(width), toRenderPixels(height)); }
  getInputCamera() { return this.inputCamera; }
  getWorldPoint(screenX, screenY) { return this.inputCamera.getWorldPoint(screenX, screenY); }
  getMinimumZoom() { return CAMERA_ZOOM.min; }
  getMaximumZoom() { return CAMERA_ZOOM.max; }

  followPlayer({ smoothReturn = false } = {}) {
    if (!this.camera || !this.target) return;
    this.mode = smoothReturn ? CAMERA_MODE.RETURN : CAMERA_MODE.FOLLOW;
  }

  update(delta = 16.67) {
    if (!this.camera || !this.target || this.mode === CAMERA_MODE.MANUAL) return;
    const elapsed = Math.max(0, Number(delta) || 0);
    if (elapsed === 0) return;

    const desiredX = this.target.x - this.inputCamera.width / 2;
    const desiredY = this.target.y - this.inputCamera.height / 2;
    const deltaX = desiredX - this.inputCamera.scrollX;
    const deltaY = desiredY - this.inputCamera.scrollY;
    const distance = Math.hypot(deltaX, deltaY);

    if (this.mode === CAMERA_MODE.RETURN && distance <= CAMERA_SETTLE_DISTANCE) {
      this.inputCamera.scrollX = desiredX;
      this.inputCamera.scrollY = desiredY;
      this.mode = CAMERA_MODE.FOLLOW;
    } else {
      const speed = this.mode === CAMERA_MODE.RETURN ? CAMERA_RETURN_SPEED : CAMERA_FOLLOW_SPEED;
      const alpha = 1 - Math.exp(-speed * elapsed / 1000);
      this.inputCamera.scrollX += deltaX * alpha;
      this.inputCamera.scrollY += deltaY * alpha;
    }

    this.clampToWorld();
  }

  handleManualPan() {
    if (this.camera) this.mode = CAMERA_MODE.MANUAL;
  }

  clampToWorld() {
    const bounds = this.scene?.worldBounds;
    if (!this.camera || !bounds) return;
    const visibleWidth = this.inputCamera.width / this.inputCamera.zoom;
    const visibleHeight = this.inputCamera.height / this.inputCamera.zoom;
    // Phaser's scroll is centered around the viewport origin. Convert world
    // edges into that scroll space instead of clamping scroll to world.x/y.
    const minScrollX = bounds.x + (visibleWidth - this.inputCamera.width) / 2;
    const maxScrollX = bounds.x + bounds.width - (visibleWidth + this.inputCamera.width) / 2;
    const minScrollY = bounds.y + (visibleHeight - this.inputCamera.height) / 2;
    const maxScrollY = bounds.y + bounds.height - (visibleHeight + this.inputCamera.height) / 2;
    this.inputCamera.scrollX = maxScrollX < minScrollX
      ? bounds.x + bounds.width / 2 - this.inputCamera.width / 2
      : Math.max(minScrollX, Math.min(this.inputCamera.scrollX, maxScrollX));
    this.inputCamera.scrollY = maxScrollY < minScrollY
      ? bounds.y + bounds.height / 2 - this.inputCamera.height / 2
      : Math.max(minScrollY, Math.min(this.inputCamera.scrollY, maxScrollY));
  }

  createHudCamera(excludedLayer) {
    if (!this.camera || this.uiCamera) throw new Error('Câmera principal ausente ou HUD já criada.');
    const scene = this.scene;
    const logicalSize = getCanvasLogicalSize(scene.game);
    this.uiCamera = scene.cameras.add(0, 0, toRenderPixels(logicalSize.width), toRenderPixels(logicalSize.height), false);
    this.uiCamera.setOrigin(0, 0).setZoom(this.pixelRatio).setScroll(0, 0);
    this.uiCamera.roundPixels = true;
    this.camera.ignore(excludedLayer);
    this.uiCamera.ignore(scene.children.list.filter(child => child !== excludedLayer));
    return this.uiCamera;
  }

  resize({ width, height, pixelRatio } = {}) {
    if (!this.camera || !this.scene) return;
    const scene = this.scene;
    const logicalSize = getCanvasLogicalSize(scene.game);
    const nextWidth = Number(width) > 0 ? Number(width) : logicalSize.width;
    const nextHeight = Number(height) > 0 ? Number(height) : logicalSize.height;
    const nextRatio = Number(pixelRatio) > 0 ? Number(pixelRatio) : getRenderPixelRatio();
    const centerX = this.inputCamera.scrollX + this.inputCamera.width / 2;
    const centerY = this.inputCamera.scrollY + this.inputCamera.height / 2;
    const logicalZoom = this.inputCamera.zoom;
    this.pixelRatio = nextRatio;
    this.applyRenderViewport(this.camera, nextWidth, nextHeight);
    this.camera.setZoom(logicalZoom * nextRatio);
    this.inputCamera.scrollX = centerX - this.inputCamera.width / 2;
    this.inputCamera.scrollY = centerY - this.inputCamera.height / 2;
    if (this.uiCamera) {
      this.applyRenderViewport(this.uiCamera, nextWidth, nextHeight);
      this.uiCamera.setOrigin(0, 0).setZoom(nextRatio).setScroll(0, 0);
    }
    scene.worldBootstrap?.updateWorldBounds(nextWidth, nextHeight);
    this.clampToWorld();
  }

  destroy() {
    if (!this.scene) return;
    this.scene.game.events.off('canvasresolutionchange', this.handleCanvasResolutionChange);
    if (this.uiCamera) this.scene.cameras.remove(this.uiCamera);
    this.uiCamera = null;
    this.camera = null;
    this.target = null;
    this.mode = CAMERA_MODE.MANUAL;
    this.inputCamera = null;
    this.scene = null;
  }
}
