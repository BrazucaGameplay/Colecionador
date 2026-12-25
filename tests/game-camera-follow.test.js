import test from 'node:test';
import assert from 'node:assert/strict';
import CameraController from '../src/systems/camera/CameraController.js';

function makeCamera() {
  return {
    width: 400, height: 300, zoom: 0.4, scrollX: 0, scrollY: 0,
    setZoom(value) { this.zoom = value; return this; },
    setViewport(_x, _y, width, height) { this.width = width; this.height = height; }
  };
}

test('retorno após arraste converge rapidamente sem salto e mantém acompanhamento contínuo', () => {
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
    worldBounds: { x: -1000, y: -1000, width: 4000, height: 4000 }
  };
  const target = { x: 100, y: 120 };
  const controller = new CameraController(scene);
  controller.initialize(target);
  controller.inputCamera.setZoom(0.4);

  assert.equal(controller.mode, 'follow');
  controller.handleManualPan();
  controller.inputCamera.scrollX = 80;
  controller.inputCamera.scrollY = 60;
  target.x = 700;
  target.y = 650;
  controller.followPlayer({ smoothReturn: true });

  assert.equal(controller.mode, 'return');
  controller.update(16.67);
  assert.ok(controller.inputCamera.scrollX > 80 && controller.inputCamera.scrollX < 500);
  assert.ok(controller.inputCamera.scrollY > 60 && controller.inputCamera.scrollY < 500);

  for (let i = 0; i < 240; i++) controller.update(16.67);
  assert.equal(controller.mode, 'follow');
  assert.ok(Math.abs(controller.inputCamera.scrollX - 500) < 0.5);
  assert.ok(Math.abs(controller.inputCamera.scrollY - 500) < 0.5);

  target.x = 900;
  target.y = 850;
  const beforeX = controller.inputCamera.scrollX;
  const beforeY = controller.inputCamera.scrollY;
  controller.update(16.67);
  assert.ok(controller.inputCamera.scrollX > beforeX);
  assert.ok(controller.inputCamera.scrollY > beforeY);

  controller.destroy();
  assert.equal(resizeHandlers.size, 0);
});
