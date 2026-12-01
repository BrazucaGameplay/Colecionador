import test from 'node:test';
import assert from 'node:assert/strict';
import TouchInputController from '../src/systems/input/TouchInputController.js';

class NativePointerTarget {
  constructor() { this.listeners = new Map(); this.captured = new Set(); this.rect = { left: 0, top: 0, width: 960, height: 540 }; }
  addEventListener(name, callback, capture) { this.listeners.set(name, { callback, capture }); }
  removeEventListener(name, callback, capture) { const e = this.listeners.get(name); if (e?.callback === callback && e.capture === capture) this.listeners.delete(name); }
  getBoundingClientRect() { return this.rect; }
  setPointerCapture(id) { this.captured.add(id); }
  hasPointerCapture(id) { return this.captured.has(id); }
  releasePointerCapture(id) { this.captured.delete(id); }
  emit(name, p) { this.listeners.get(name)?.callback({ pointerId: p.id, clientX: p.x, clientY: p.y, target: p.target, preventDefault() {} }); }
}

function createController({ isUiPointer = () => false, gestureOverride = null } = {}) {
  const input = new NativePointerTarget();
  const scene = { scale: { width: 960, height: 540 }, inputElement: input };
  const camera = {
    zoom: 0.4, scrollX: 0, scrollY: 0, stopped: 0,
    stopFollow() { this.stopped += 1; },
    setZoom(value) { this.zoom = value; },
    getWorldPoint(x, y) {
      return { x: this.scrollX + x / this.zoom, y: this.scrollY + y / this.zoom };
    }
  };
  const taps = [];
  let pans = 0;
  const controller = new TouchInputController(scene, {
    camera,
    isUiPointer,
    gestureOverride,
    getMinZoom: () => 0.2,
    maxZoom: 0.6,
    onTap: (...args) => taps.push(args),
    onPan: () => { pans += 1; }
  });
  return { input, camera, taps, get pans() { return pans; }, controller };
}

test('toque curto emite destino sem interromper o follow da câmera', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerup', { id: 1, x: 100, y: 100 });
  assert.deepEqual(f.taps, [[100, 100]]);
  assert.equal(f.pans, 0);
  assert.equal(f.camera.stopped, 0);
  f.controller.destroy();
});

test('arraste interrompe follow e sinaliza retomada uma única vez', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointermove', { id: 1, x: 120, y: 100 });
  f.input.emit('pointermove', { id: 1, x: 140, y: 110 });
  f.input.emit('pointerup', { id: 1, x: 140, y: 110 });
  assert.equal(f.camera.stopped, 1);
  assert.equal(f.pans, 1);
  assert.deepEqual(f.taps, []);
  f.controller.destroy();
});


test('pinch mantém ancorado o ponto mundial sob o centro dos dedos', () => {
  const f = createController();
  f.camera.scrollX = 200;
  f.camera.scrollY = 100;
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  const before = f.camera.getWorldPoint(200, 100);

  f.input.emit('pointermove', { id: 2, x: 300, y: 100 });
  const after = f.camera.getWorldPoint(200, 100);

  assert.equal(f.camera.zoom, 0.6);
  assert.ok(Math.abs(before.x - after.x) < 1e-9);
  assert.ok(Math.abs(before.y - after.y) < 1e-9);
  assert.equal(f.camera.stopped, 1);
  assert.equal(f.pans, 1);
  f.controller.destroy();
});

test('pinch respeita o zoom mínimo fixo de 0.2x fornecido pela cena', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 120, y: 100 });
  assert.equal(f.camera.zoom, 0.2);
  f.controller.destroy();
});

test('dedo restante após pinch não dispara destino nem inicia pan sem novo arraste', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointerup', { id: 2, x: 200, y: 100 });
  f.input.emit('pointerup', { id: 1, x: 100, y: 100 });
  assert.deepEqual(f.taps, []);
  assert.equal(f.pans, 1);
  f.controller.destroy();
});


test('cancelar a interação limpa ponteiros pendentes sem afetar o próximo gesto', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  assert.equal(f.controller.pointers.size, 1);
  assert.equal(f.controller.cancelActiveGesture(), true);
  assert.equal(f.controller.pointers.size, 0);
  assert.equal(f.controller.gesture, null);
  f.input.emit('pointerup', { id: 1, x: 100, y: 100 });
  assert.deepEqual(f.taps, [], 'um toque cancelado não pode emitir destino');
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 250, y: 100 });
  assert.equal(f.camera.zoom, 0.6, 'uma nova pinça deve funcionar normalmente');
  f.controller.destroy();
});

test('arraste continua funcionando no zoom mínimo e no zoom máximo', () => {
  for (const zoom of [0.2, 0.6]) {
    const f = createController();
    f.camera.zoom = zoom;
    f.input.emit('pointerdown', { id: 1, x: 200, y: 200 });
    f.input.emit('pointermove', { id: 1, x: 220, y: 210 });
    assert.ok(f.camera.scrollX < 0, `scrollX deve responder no zoom ${zoom}`);
    assert.ok(f.camera.scrollY < 0, `scrollY deve responder no zoom ${zoom}`);
    assert.equal(f.pans, 1);
    f.controller.destroy();
  }
});

test('arraste de um dedo funciona depois de encerrar uma pinça', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 220, y: 100 });
  f.input.emit('pointerup', { id: 2, x: 220, y: 100 });
  const before = { x: f.camera.scrollX, y: f.camera.scrollY };
  f.input.emit('pointermove', { id: 1, x: 120, y: 120 });
  assert.notEqual(f.camera.scrollX, before.x);
  assert.notEqual(f.camera.scrollY, before.y);
  assert.deepEqual(f.taps, []);
  f.controller.destroy();
});


test('zoom máximo permite ampliar até 0.6x e bloqueia além desse limite', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 500, y: 100 });
  assert.equal(f.camera.zoom, 0.6);
  f.controller.destroy();
});


test('modal cancela gestos na abertura e hit-testing libera o zoom após fechar', () => {
  let modalOpen = false;
  const f = createController({ isUiPointer: () => modalOpen });
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  assert.equal(f.controller.pointers.size, 1);

  modalOpen = true;
  f.controller.setInputBlocked(true);
  assert.equal(f.controller.pointers.size, 0);
  assert.equal(f.controller.gesture, null);

  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 260, y: 100 });
  assert.equal(f.controller.pointers.size, 0, 'hit-testing do modal bloqueia os dedos sobre a interface');
  assert.equal(f.camera.zoom, 0.4);

  modalOpen = false;
  f.controller.setInputBlocked(false);
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 250, y: 100 });
  assert.equal(f.camera.zoom, 0.6, 'pinça funciona imediatamente após a interface deixar de ser modal');
  f.controller.destroy();
});

test('captura nativa é registrada em capture phase e suporta vários ciclos de pinça', () => {
  const f = createController();
  assert.equal(f.input.listeners.get('pointerdown').capture, true);
  for (let cycle = 0; cycle < 4; cycle += 1) {
    f.input.emit('pointerdown', { id: 11, x: 100, y: 100 });
    f.input.emit('pointerdown', { id: 12, x: 200, y: 100 });
    f.input.emit('pointermove', { id: 12, x: 250, y: 100 });
    assert.equal(f.camera.zoom, 0.6);
    f.input.emit('pointerup', { id: 12, x: 250, y: 100 });
    f.input.emit('pointerup', { id: 11, x: 100, y: 100 });
    f.camera.zoom = 0.4;
  }
  f.controller.destroy();
  assert.equal(f.input.listeners.size, 0, 'destroy remove todos os listeners nativos');
});

test('coordenadas CSS são convertidas para a resolução lógica do jogo', () => {
  const f = createController();
  f.input.rect = { left: 10, top: 20, width: 480, height: 270 };
  f.input.emit('pointerdown', { id: 1, x: 60, y: 70 });
  f.input.emit('pointerup', { id: 1, x: 60, y: 70 });
  assert.deepEqual(f.taps, [[100, 100]]);
  f.controller.destroy();
});

test('captura nativa em capture phase suporta vários ciclos de pinça', () => {
  const f = createController();
  assert.equal(f.input.listeners.get('pointerdown').capture, true);
  for (let cycle = 0; cycle < 4; cycle += 1) {
    f.input.emit('pointerdown', { id: 11, x: 100, y: 100 });
    f.input.emit('pointerdown', { id: 12, x: 200, y: 100 });
    f.input.emit('pointermove', { id: 12, x: 250, y: 100 });
    assert.equal(f.camera.zoom, 0.6);
    f.input.emit('pointerup', { id: 12, x: 250, y: 100 });
    f.input.emit('pointerup', { id: 11, x: 100, y: 100 });
    f.camera.zoom = 0.4;
  }
  f.controller.destroy();
  assert.equal(f.input.listeners.size, 0);
});

test('coordenadas CSS são convertidas para a resolução lógica', () => {
  const f = createController();
  f.input.rect = { left: 10, top: 20, width: 480, height: 270 };
  f.input.emit('pointerdown', { id: 1, x: 60, y: 70 });
  f.input.emit('pointerup', { id: 1, x: 60, y: 70 });
  assert.deepEqual(f.taps, [[100, 100]]);
  f.controller.destroy();
});

test('pointercancel descarta todos os dedos e permite iniciar uma nova pinça', () => {
  const f = createController();
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointercancel', { id: 2, x: 200, y: 100 });
  assert.equal(f.controller.pointers.size, 0);
  assert.equal(f.controller.gesture, null);
  f.input.emit('pointerdown', { id: 1, x: 100, y: 100 });
  f.input.emit('pointerdown', { id: 2, x: 200, y: 100 });
  f.input.emit('pointermove', { id: 2, x: 250, y: 100 });
  assert.equal(f.camera.zoom, 0.6);
  f.controller.destroy();
});


test('editor de posição captura o arraste sem mover a câmera nem emitir destino', () => {
  const calls = [];
  const gestureOverride = {
    enabled: true,
    handlePointerDown: point => { calls.push(['down', point.id, point.x, point.y]); return true; },
    handlePointerMove: point => calls.push(['move', point.id, point.x, point.y]),
    handlePointerUp: point => calls.push(['up', point.id, point.x, point.y])
  };
  const f = createController({ gestureOverride });
  f.input.emit('pointerdown', { id: 7, x: 150, y: 120 });
  f.input.emit('pointermove', { id: 7, x: 210, y: 170 });
  f.input.emit('pointerup', { id: 7, x: 210, y: 170 });
  assert.deepEqual(calls, [
    ['down', 7, 150, 120],
    ['move', 7, 210, 170],
    ['up', 7, 210, 170]
  ]);
  assert.deepEqual(f.taps, []);
  assert.equal(f.pans, 0);
  assert.equal(f.camera.stopped, 0);
  assert.equal(f.controller.overriddenPointers.size, 0);
  f.controller.destroy();
});

test('cancelamento do arraste no editor limpa a captura exclusiva', () => {
  let cancelled = 0;
  const gestureOverride = {
    enabled: true,
    handlePointerDown: () => true,
    handlePointerCancel: () => { cancelled += 1; }
  };
  const f = createController({ gestureOverride });
  f.input.emit('pointerdown', { id: 9, x: 150, y: 120 });
  assert.equal(f.controller.overriddenPointers.has(9), true);
  f.input.emit('pointercancel', { id: 9, x: 150, y: 120 });
  assert.equal(cancelled, 1);
  assert.equal(f.controller.overriddenPointers.size, 0);
  f.controller.destroy();
});
