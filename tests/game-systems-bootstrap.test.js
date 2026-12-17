import test from 'node:test';
import assert from 'node:assert/strict';
import GameSystemsBootstrap from '../src/core/lifecycle/GameSystemsBootstrap.js';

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

function displayObject() {
  return {
    visible: true,
    setStrokeStyle() { return this; }, setDepth() { return this; },
    setVisible(value) { this.visible = value; return this; }, setOrigin() { return this; },
    setScrollFactor() { return this; }, setPosition(x, y) { this.position = { x, y }; return this; },
    setText(value) { this.text = value; return this; }, add() { return this; },
    destroy() { this.destroyed = true; }
  };
}

function harness() {
  const inputElement = new NativePointerTarget();
  const scaleHandlers = new Map();
  const marker = displayObject();
  const monitorLayer = displayObject();
  const scene = {
    game: { events: { on() {}, off() {}, once() {}, emit() {} } },
    inputElement,
    navigation: {
      width: 1000, height: 1000,
      findNearestWalkablePoint: (x, y) => ({ x, y }),
      findPath: (_actor, _startY, x, y) => [{ x, y }],
      isAreaWalkable: () => true
    },
    add: { circle: () => marker, layer: () => monitorLayer, rectangle: () => displayObject(), text: () => displayObject() },
    tweens: { add() {}, killTweensOf() {} },
    scale: { width: 960, height: 540, on: (event, callback, context) => scaleHandlers.set(event, { callback, context }), off: event => scaleHandlers.delete(event) }
  };
  const player = {
    x: 100, y: 100, speed: 200, alive: true, moving: false, level: 1, experience: 0, statPoints: 0,
    stats: { attack: 5, attackSpeed: 1, penetration: 0, movementSpeed: 1 },
    setMoving(value) { this.moving = Boolean(value); }, setFacing(x, y) { this.facing = { x, y }; },
    setPosition(x, y) { this.x = x; this.y = y; }, markCombat(now) { this.lastCombatAt = now; },
    update() {}, takeDamage() { return { applied: 0, dead: false }; }, restoreHealth() {}, restoreEnergy() {}
  };
  const target = { id: 'slime-1', x: 110, y: 100, alive: true, defense: 0 };
  const attacks = [], actions = [];
  const monsterManager = {
    entries: new Map(), getAliveEntities: () => [target], getCombatEntries: () => [],
    damage: (...args) => attacks.push(args), update() {}, syncActorRenderers() {}
  };
  const characterRenderer = {
    playAction: (...args) => actions.push(args), setTransform() {}, setMoving() {},
    setDirection() {}, update() {}
  };
  const camera = { getWorldPoint: (x, y) => ({ x: x + 200, y: y + 300 }) };
  const cameraCalls = [];
  const cameraController = {
    createHudCamera: layer => cameraCalls.push(['hud', layer]), getInputCamera: () => camera,
    getWorldPoint: (x, y) => camera.getWorldPoint(x, y), getMinimumZoom: () => 0.2,
    getMaximumZoom: () => 0.6, clampToWorld: () => cameraCalls.push(['clamp']),
    handleManualPan: () => cameraCalls.push(['pan']), followPlayer: options => cameraCalls.push(['follow', options])
  };
  return { scene, player, target, monsterManager, characterRenderer, camera, cameraController,
    inputHandlers: inputElement.listeners, inputElement, scaleHandlers, marker, monitorLayer, attacks, actions, cameraCalls };
}

test('bootstrap integra simulação, combate, toque e encerra os listeners', () => {
  const f = harness();
  const levelUps = [];
  const bootstrap = new GameSystemsBootstrap(f.scene);
  const systems = bootstrap.initialize({
    player: f.player, characterRenderer: f.characterRenderer,
    camera: f.camera, cameraController: f.cameraController, monsterManager: f.monsterManager,
    showLevelUpNotice: level => levelUps.push(level)
  });

  assert.equal(bootstrap.initialized, true);
  assert.equal(systems.movementEngine, f.scene.movementEngine);
  assert.equal(f.inputHandlers.size, 4);
  assert.equal(f.cameraCalls[0][0], 'hud');

  f.scene.gameplaySimulation.advance(16.67, 16.67, f.camera);
  assert.equal(f.actions[0][0], 'combat');
  assert.equal(f.attacks[0][0], f.target.id);

  f.inputElement.emit('pointerdown', { id: 1, x: 40, y: 60 });
  f.inputElement.emit('pointerup', { id: 1, x: 40, y: 60 });
  f.scene.gameplaySimulation.advance(16.67, 33.34, f.camera);
  assert.deepEqual(f.scene.movementEngine.destination, { x: 240, y: 360 });
  assert.equal(f.marker.visible, true);
  assert.ok(f.cameraCalls.some(call => call[0] === 'follow' && call[1]?.smoothReturn === true));

  bootstrap.destroy();
  assert.equal(f.inputHandlers.size, 0);
  assert.equal(f.scaleHandlers.size, 0);
  assert.equal(f.marker.destroyed, true);
  assert.equal(f.monitorLayer.destroyed, true);
  assert.equal(f.scene.movementEngine, null);
  assert.equal(f.scene.progression, null);
  assert.equal(bootstrap.scene, null);
});
