import test from 'node:test';
import assert from 'node:assert/strict';
import BossRenderer from '../src/rendering/bosses/BossRenderer.js';
import { SENTINELA_CAIDO_BOSS } from '../src/data/bosses/sentinela-caido.js';

test('Sentinela Caído mantém escala 6× em repouso, corrida e combate', () => {
  const sprite = {
    scale: 0,
    anims: { stop() {}, play() {}, isPlaying: true },
    setOrigin() { return this; },
    setScale(value) { this.scale = value; return this; },
    setTexture(key) { this.textureKey = key; return this; },
    setFrame() { return this; },
    setPosition() { return this; },
    setVisible() { return this; },
    destroy() { this.destroyed = true; }
  };
  const label = {
    setOrigin() { return this; }, setText(value) { this.text = value; return this; },
    setPosition(x, y) { this.x = x; this.y = y; return this; }, setVisible() { return this; }, destroy() { this.destroyed = true; }
  };
  const graphics = {
    setPosition() { return this; }, setVisible() { return this; }, destroy() { this.destroyed = true; },
    clear() {}, fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {}
  };
  const scene = {
    textures: { exists: () => true },
    add: { sprite: () => sprite, text: (_x, _y, value, style) => { label.text = value; label.style = style; return label; }, graphics: () => graphics }
  };
  const boss = { x: 100, y: 200, level: 54, health: 400, maxHealth: 400, facing: { x: 0, y: 1 } };
  const renderer = new BossRenderer(scene, boss, SENTINELA_CAIDO_BOSS);

  assert.equal(sprite.scale, 6);
  assert.equal(label.text, 'Sentinela Caído  •  54');
  assert.equal(label.style.color, '#ff2020');
  assert.equal(label.style.align, 'center');
  assert.equal(renderer.levelLabel, undefined);
  assert.equal(renderer.play('walking'), true);
  assert.equal(sprite.scale, 6);
  assert.equal(renderer.play('attack'), true);
  assert.equal(sprite.scale, 6);
  renderer.destroy();
});

test('sprites direcionais acompanham o vetor de movimento da IA', () => {
  const cases = [
    [{ x: 0, y: -1 }, 'north'],
    [{ x: 0, y: 1 }, 'south'],
    [{ x: 1, y: 0 }, 'east'],
    [{ x: -1, y: 0 }, 'west']
  ];
  for (const [facing, expectedDirection] of cases) {
    const sprite = {
      textureKey: '',
      anims: { stop() {}, play() {}, isPlaying: true },
      setOrigin() { return this; },
      setScale() { return this; },
      setTexture(key) { this.textureKey = key; return this; },
      setFrame() { return this; },
      setPosition() { return this; },
      setVisible() { return this; },
      destroy() { this.destroyed = true; }
    };
    const label = { setOrigin() { return this; }, setText() { return this; }, setPosition() { return this; }, setVisible() { return this; }, destroy() { this.destroyed = true; } };
    const graphics = { setPosition() { return this; }, setVisible() { return this; }, destroy() { this.destroyed = true; }, clear() {}, fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {} };
    const scene = {
      textures: { exists: () => true },
      anims: { exists: () => true },
      add: { sprite: () => sprite, text: () => label, graphics: () => graphics }
    };
    const boss = { x: 0, y: 0, health: 400, maxHealth: 400, facing };
    const renderer = new BossRenderer(scene, boss, SENTINELA_CAIDO_BOSS);
    assert.equal(renderer.play('walking'), true);
    assert.equal(sprite.textureKey, `boss-sentinela-caido-run-${expectedDirection}`);
    renderer.destroy();
  }
});


test('todos os Bosses usam uma única linha vermelha para nome e nível', async () => {
  const { BOSS_DEFINITIONS } = await import('../src/data/bosses/index.js');
  for (const definition of Object.values(BOSS_DEFINITIONS)) {
    const sprite = {
      originY: 0.92, displayHeight: 400,
      anims: { stop() {}, play() {}, isPlaying: true },
      setOrigin(_x, y) { this.originY = y; return this; },
      setScale(value) { this.scale = value; this.displayHeight = (definition.animation?.frameSize?.height || 68) * value; return this; },
      setTexture() { return this; }, setFrame() { return this; },
      setPosition(x, y) { this.x = x; this.y = y; return this; },
      setVisible() { return this; }, destroy() {}
    };
    const label = {
      setOrigin(_x, y) { this.originY = y; return this; },
      setText(value) { this.text = value; return this; },
      setPosition(x, y) { this.x = x; this.y = y; return this; },
      setVisible() { return this; }, destroy() {}
    };
    const graphics = {
      setPosition() { return this; }, setVisible() { return this; }, destroy() {},
      clear() {}, fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {}
    };
    const scene = {
      textures: { exists: () => true },
      add: {
        sprite: () => sprite,
        text: (_x, _y, value, style) => { label.text = value; label.style = style; return label; },
        graphics: () => graphics
      }
    };
    const boss = { x: 300, y: 500, level: 42, health: 400, maxHealth: 400, facing: { x: 0, y: 1 } };
    const renderer = new BossRenderer(scene, boss, definition);
    assert.equal(label.text, (definition.bestiary?.name || definition.name) + '  •  42');
    assert.equal(label.style.color, '#ff2020');
    assert.equal(label.x, boss.x);
    assert.ok(Number.isFinite(label.y));
    renderer.destroy();
  }
});
