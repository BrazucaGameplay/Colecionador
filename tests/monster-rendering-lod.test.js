import test from 'node:test';
import assert from 'node:assert/strict';
import MonsterRenderer from '../src/rendering/monsters/MonsterRenderer.js';

function createRendererHarness() {
  const created = { images: 0, ellipses: 0, destroyed: 0 };
  const makeObject = () => ({
    frame: { realWidth: 32, realHeight: 32, width: 32, height: 32 },
    texture: { key: 'idle' }, visible: true,
    setOrigin() { return this; }, setScale(value) { this.scale = value; return this; },
    setVisible(value) { this.visible = value; return this; },
    setTexture(key) { this.texture.key = key; return this; },
    setPosition(x, y) { this.x = x; this.y = y; return this; },
    destroy() { created.destroyed++; }
  });
  const scene = {
    textures: { exists: () => true },
    add: {
      sprite() { created.images++; return makeObject(); },
      image() { created.images++; return makeObject(); },
      ellipse(x, y, width, height) {
        created.ellipses++;
        created.shadowDimensions = { width, height };
        return makeObject();
      }
    }
  };
  const monster = { x: 100, y: 200 };
  const definition = { visual: {
    enabled: true, scale: 0.72, shadowScale: 1.5, originX: 0.5, originY: 0.92,
    animations: { idle: { key: 'idle' }, walking: { key: 'walk' }, attack: { key: 'attack' }, death: { key: 'death' } }
  }};
  return { renderer: new MonsterRenderer(scene, monster, definition, { apply() {} }), created };
}

test('monstro dormente usa somente a imagem estática, sem sombra extra', () => {
  const { renderer, created } = createRendererHarness();
  assert.equal(created.images, 1);
  assert.equal(renderer.sprite.scale, 0.72);
  assert.equal(renderer.frameBox.width, 32 * 0.72);
  for (const state of ['walking', 'attack', 'death']) {
    renderer.play(state, 1000);
    assert.equal(renderer.sprite.scale, 0.72, state + ' mantém o aumento de 50%');
  }
  assert.equal(created.ellipses, 0);
  assert.equal(renderer.shadow, null);
  renderer.setInView(true);
  assert.equal(created.ellipses, 0);
  renderer.destroy();
});

test('sombra é criada sob demanda e reutilizada quando o monstro adormece', () => {
  const { renderer, created } = createRendererHarness();
  renderer.setShadowEnabled(true);
  const pooledShadow = renderer.shadow;
  assert.equal(created.ellipses, 1);
  assert.deepEqual(created.shadowDimensions, { width: 39, height: 13.5 });
  assert.ok(pooledShadow);
  renderer.setShadowEnabled(true);
  assert.equal(created.ellipses, 1);
  renderer.setShadowEnabled(false);
  assert.equal(renderer.shadow, pooledShadow);
  assert.equal(renderer.shadow.visible, false);
  assert.equal(created.destroyed, 0);
  renderer.setShadowEnabled(true);
  assert.equal(renderer.shadow, pooledShadow);
  assert.equal(created.ellipses, 1);
  renderer.destroy();
  assert.equal(created.destroyed, 2);
});

test('culling repetido não reaplica visibilidade sem mudança de estado', () => {
  const { renderer } = createRendererHarness();
  let calls = 0;
  const original = renderer.sprite.setVisible;
  renderer.sprite.setVisible = function(value) { calls++; return original.call(this, value); };
  renderer.setInView(false);
  const afterChange = calls;
  renderer.setInView(false);
  assert.equal(calls, afterChange);
  renderer.setInView(true);
  assert.equal(calls, afterChange + 1);
  renderer.destroy();
});
