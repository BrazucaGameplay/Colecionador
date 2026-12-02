import test from 'node:test';
import assert from 'node:assert/strict';
import BossRenderer from '../src/rendering/bosses/BossRenderer.js';
import { OGRE_BOSS } from '../src/data/bosses/ogre.js';

test('Ogro usa escala 7× em repouso, corrida e combate', () => {
  const sprite = {
    scale: 0,
    anims: { stop() {}, play() {}, isPlaying: true },
    setOrigin() { return this; },
    setScale(value) { this.scale = value; return this; },
    setTexture(key) { this.textureKey = key; return this; },
    setPosition() { return this; },
    setVisible() { return this; }
  };
  const label = {
    setOrigin() { return this; }, setText() { return this; },
    setPosition() { return this; }, setVisible() { return this; }
  };
  const graphics = {
    setPosition() { return this; }, setVisible() { return this; },
    clear() {}, fillStyle() {}, fillRect() {}, lineStyle() {}, strokeRect() {}
  };
  const scene = {
    textures: { exists: () => true },
    add: {
      sprite: () => sprite,
      text: () => label,
      graphics: () => graphics
    }
  };
  const boss = { x: 100, y: 200, health: 400, maxHealth: 400, facing: { x: 0, y: 1 } };
  const renderer = new BossRenderer(scene, boss, OGRE_BOSS);

  assert.equal(sprite.scale, 7);
  assert.equal(renderer.play('walking'), true);
  assert.equal(sprite.scale, 7);
  assert.equal(renderer.play('attack'), true);
  assert.equal(sprite.scale, 7);
  renderer.destroy();
});
