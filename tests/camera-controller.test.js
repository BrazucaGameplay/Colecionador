import test from 'node:test';
import assert from 'node:assert/strict';
import CameraController from '../src/systems/camera/CameraController.js';

function createCamera() {
  return {
    width: 400, height: 300, zoom: 1, scrollX: 0, scrollY: 0,
    ignored: [], roundPixels: false,
    setZoom(value) { this.zoom = value; return this; },
    ignore(items) { this.ignored.push(items); },
    setViewport(x, y, width, height) { this.viewport = { x, y, width, height }; this.width = width; this.height = height; return this; },
    setScroll(x, y) { this.scrollX = x; this.scrollY = y; return this; },
    setOrigin() { return this; }
  };
}

function createScene() {
  const mainCamera = createCamera();
  const hudCamera = createCamera();
  const listeners = new Map();
  const removed = [];
  const scene = {
    game: { events: {
      on(event, callback, context) { listeners.set(event, { callback, context }); },
      off(event, callback, context) { const current = listeners.get(event); if (current?.callback === callback && current?.context === context) listeners.delete(event); },
      emit(event, payload) { const current = listeners.get(event); current?.callback.call(current.context, payload); }
    } },
    cameras: { main: mainCamera, add: () => hudCamera, remove: camera => removed.push(camera) },
    scale: { width: 400, height: 300 },
    children: { list: ['world', 'hud', 'monitor'] },
    worldBounds: { x: -1000, y: -1000, width: 3000, height: 3000 },
    worldBootstrap: { updateWorldBounds(width, height) {
      scene.worldBounds = { x: -width, y: -height, width: width * 3, height: height * 3 };
    } }
  };
  return { scene, mainCamera, hudCamera, listeners, removed };
}

test('inicializa no zoom mínimo 0.12x e segue o sprite visual pelo controlador', () => {
  const f = createScene();
  const controller = new CameraController(f.scene);
  const sprite = { id: 'rendered-player', x: 600, y: 500 };
  assert.equal(controller.initialize(sprite), f.mainCamera);
  assert.equal(controller.inputCamera.zoom, 0.12);
  assert.equal(controller.mode, 'follow');
  assert.equal(f.mainCamera.follow, undefined);
  assert.deepEqual(f.mainCamera.viewport, { x: 0, y: 0, width: 400, height: 300 });
  assert.equal(f.mainCamera.roundPixels, false);
  assert.equal(controller.getMinimumZoom(), 0.12);
  assert.equal(controller.getMaximumZoom(), 0.6);
  assert.ok(f.listeners.has('canvasresolutionchange'));
  controller.destroy();
  assert.equal(f.listeners.has('canvasresolutionchange'), false);
});

test('limita scroll dentro dos limites do mundo e centraliza quando viewport excede o mundo', () => {
  const f = createScene();
  const controller = new CameraController(f.scene);
  controller.camera = f.mainCamera;
  f.mainCamera.zoom = 1;
  f.mainCamera.scrollX = -2000;
  f.mainCamera.scrollY = 9000;
  controller.clampToWorld();
  assert.equal(f.mainCamera.scrollX, -1000);
  assert.equal(f.mainCamera.scrollY, 1700);
  f.mainCamera.width = 5000;
  f.mainCamera.height = 5000;
  controller.clampToWorld();
  assert.equal(f.mainCamera.scrollX, -2000);
  assert.equal(f.mainCamera.scrollY, -2000);
  controller.destroy();
});

test('pan manual suspende o acompanhamento; retorno converge e retoma FOLLOW', () => {
  const f = createScene();
  const controller = new CameraController(f.scene);
  const sprite = { x: 600, y: 500 };
  controller.initialize(sprite);
  controller.createHudCamera('monitor');
  assert.equal(f.hudCamera.roundPixels, true);
  assert.deepEqual(f.mainCamera.ignored, ['monitor']);

  controller.handleManualPan();
  controller.inputCamera.scrollX = 100;
  controller.inputCamera.scrollY = 50;
  sprite.x = 700;
  sprite.y = 650;
  controller.update(1000);
  assert.equal(controller.mode, 'manual');
  assert.equal(controller.inputCamera.scrollX, 100);
  assert.equal(controller.inputCamera.scrollY, 50);

  controller.followPlayer({ smoothReturn: true });
  assert.equal(controller.mode, 'return');
  controller.update(16.67);
  assert.ok(controller.inputCamera.scrollX > 100);
  assert.ok(controller.inputCamera.scrollY > 50);
  assert.ok(controller.inputCamera.scrollX < 500);
  assert.ok(controller.inputCamera.scrollY < 500);

  for (let i = 0; i < 240; i++) controller.update(16.67);
  assert.equal(controller.mode, 'follow');
  assert.ok(Math.abs(controller.inputCamera.scrollX - 500) < 0.5);
  assert.ok(Math.abs(controller.inputCamera.scrollY - 500) < 0.5);

  f.scene.game.events.emit('canvasresolutionchange', { width: 800, height: 600, pixelRatio: 1 });
  assert.deepEqual(f.mainCamera.viewport, { x: 0, y: 0, width: 800, height: 600 });
  assert.deepEqual(f.hudCamera.viewport, { x: 0, y: 0, width: 800, height: 600 });
  assert.equal(controller.inputCamera.zoom, 0.18);
  controller.destroy();
  assert.deepEqual(f.removed, [f.hudCamera]);
});

test('stopFollow do adaptador lógico entra no modo manual sem estado divergente', () => {
  const f = createScene();
  const controller = new CameraController(f.scene);
  controller.initialize({ x: 400, y: 400 });
  controller.inputCamera.stopFollow();
  assert.equal(controller.mode, 'manual');
  controller.destroy();
});
