import test from 'node:test';
import assert from 'node:assert/strict';
import CameraController from '../src/systems/camera/CameraController.js';

function makeCamera() {
  return {
    width: 400, height: 300, zoom: 0.4, scrollX: 0, scrollY: 0,
    setBounds(x, y, width, height) { this.bounds = { x, y, width, height }; return this; },
    setZoom(value) { this.zoom = value; return this; },
    startFollow(target, roundPixels, lerpX, lerpY) { this.follow = { target, roundPixels, lerpX, lerpY }; },
    stopFollow() { this.follow = null; },
    setViewport(_x, _y, width, height) { this.width = width; this.height = height; }
  };
}

test('retorno após arraste interpola até o sprite sem salto de câmera', () => {
  const camera = makeCamera();
  const resizeHandlers = new Map();
  const scene = {
    game: { events: { on() {}, off() {} } },
    cameras: { main: camera },
    scale: {
      width: 400, height: 300,
      on(event, callback, context) { resizeHandlers.set(event, { callback, context }); },
      off(event, callback, context) {
        const current = resizeHandlers.get(event);
        if (current?.callback === callback && current?.context === context) resizeHandlers.delete(event);
      }
    },
    oceanBounds: { x: -1000, y: -1000, width: 4000, height: 4000 }
  };
  const target = { x: 100, y: 120 };
  const controller = new CameraController(scene);
  controller.initialize(target);
  controller.inputCamera.setZoom(0.4);
  assert.equal(camera.follow.target, target);

  controller.handleManualPan();
  controller.inputCamera.scrollX = 80;
  controller.inputCamera.scrollY = 60;
  target.x = 700;
  target.y = 650;
  controller.followPlayer({ smoothReturn: true });

  assert.equal(camera.follow, null);
  assert.equal(controller.manualFollow, true);
  controller.update(16.67);
  assert.ok(controller.inputCamera.scrollX > 80 && controller.inputCamera.scrollX < 500);
  assert.ok(controller.inputCamera.scrollY > 60 && controller.inputCamera.scrollY < 450);

  for (let i = 0; i < 240; i++) controller.update(16.67);
  assert.ok(Math.abs(controller.inputCamera.scrollX - 500) < 1);
  assert.ok(Math.abs(controller.inputCamera.scrollY - 500) < 1);
  controller.destroy();
  assert.equal(resizeHandlers.size, 0);
});
