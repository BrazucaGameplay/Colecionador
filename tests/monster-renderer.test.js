import test from 'node:test';
import assert from 'node:assert/strict';
import MonsterRenderer from '../src/rendering/monsters/MonsterRenderer.js';
import { MONSTER_DEFINITIONS } from '../src/data/monsters/index.js';

function createSprite() {
  return {
    texture: { key: 'monster-slime-idle' },
    frame: { realWidth: 100, realHeight: 80, width: 100, height: 80 },
    visible: true,
    setTexture(key) { this.texture = { key }; return this; },
    setOrigin() { return this; },
    setScale() { return this; },
    setPosition() { return this; },
    setVisible(value) { this.visible = value; return this; },
    destroy() {}
  };
}

test('slime exibe a imagem estática de morte e respeita a visibilidade da câmera', () => {
  const sprite = createSprite();
  const scene = {
    textures: { exists: () => true },
    add: { sprite: () => sprite, image: () => sprite }
  };
  const monster = { x: 120, y: 240 };
  const renderer = new MonsterRenderer(scene, monster, MONSTER_DEFINITIONS.slime);

  assert.equal(renderer.play('death', 1000), true);
  assert.equal(sprite.texture.key, 'monster-slime-death');
  assert.equal(renderer.currentState, 'death');
  assert.equal(sprite.visible, true);
  assert.ok(Number.isFinite(renderer.actionUntil) && renderer.actionUntil > 1000, 'a animação de morte respeita a duração declarada');

  renderer.setInView(false);
  assert.equal(sprite.visible, false);
  renderer.setInView(true);
  assert.equal(sprite.visible, true);

  renderer.destroy();
});


test('nível do monstro mantém estilo e distância fixos em relação ao limite renderizado do sprite', () => {
  const sprite = {
    frame: { realWidth: 100, realHeight: 80, width: 100, height: 80 },
    originY: 0.92, displayHeight: 80,
    setOrigin(_x, y) { this.originY = y; return this; },
    setScale(value) { this.scale = value; this.displayHeight = 80 * value; return this; },
    setPosition(x, y) { this.x = x; this.y = y; return this; },
    setTexture(key) { this.texture = { key }; return this; },
    setVisible(value) { this.visible = value; return this; },
    destroy() {}
  };
  const label = {
    setOrigin() { return this; },
    setPosition(x, y) { this.x = x; this.y = y; return this; },
    setText(value) { this.text = value; return this; },
    setVisible(value) { this.visible = value; return this; },
    destroy() {}
  };
  const scene = {
    textures: { exists: () => true },
    add: {
      sprite: () => sprite,
      text: (_x, _y, value, style) => { label.text = value; label.style = style; return label; }
    }
  };
  const monster = { x: 120, y: 240, level: 39 };
  const renderer = new MonsterRenderer(scene, monster, MONSTER_DEFINITIONS.slime);
  assert.equal(label.text, '39');
  assert.equal(label.style.fontSize, '48px');
  assert.equal(label.style.color, '#fff4d6');
  assert.equal(label.x, 120);
  assert.ok(Math.abs(label.y - (240 - sprite.displayHeight * sprite.originY - 12)) < 0.001);
  renderer.setTransform(160, 280);
  assert.equal(label.x, 160);
  assert.ok(Math.abs(label.y - (280 - sprite.displayHeight * sprite.originY - 12)) < 0.001);
  renderer.destroy();
});
