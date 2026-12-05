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
    setOrigin() { return this; }, setText() { return this; },
    setPosition() { return this; }, setVisible() { return this; }, destroy() { this.destroyed = true; }
  };
  const graphics = {
    setPosition() { return this; }, setVisible() { return this; }, destroy() { this.destroyed = true; },
    clear() {}, fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {}
  };
  const scene = {
    textures: { exists: () => true },
    add: { sprite: () => sprite, text: () => label, graphics: () => graphics }
  };
  const boss = { x: 100, y: 200, health: 400, maxHealth: 400, facing: { x: 0, y: 1 } };
  const renderer = new BossRenderer(scene, boss, SENTINELA_CAIDO_BOSS);

  assert.equal(sprite.scale, 6);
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
