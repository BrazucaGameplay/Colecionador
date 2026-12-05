import test from 'node:test';
import assert from 'node:assert/strict';
import WorldObjectManager from '../src/world/WorldObjectManager.js';
import { ISLAND_01_LAYOUT } from '../src/world/map-layout/island-01.js';
import { ISLAND_04_LAYOUT } from '../src/world/map-layout/island-04.js';

function createHarness() {
  const created = [];
  const registered = [];
  const depths = [];
  const scene = {
    textures: {
      get: () => ({ frames: { tree: { width: 252, height: 252 } }, getSourceImage: () => ({ width: 256, height: 256 }) })
    },
    add: {
      image: (x, y, key, frame) => {
        const image = {
          x, y, key, frame, active: true, visible: true, scale: 1, depth: 0,
          setOrigin(originX, originY) { this.originX = originX; this.originY = originY; return this; },
          setActive(value) { this.active = value; return this; },
          setData(key, value) { this.data ??= {}; this.data[key] = value; return this; },
          setScale(value) { this.scale = value; return this; },
          setRotation(value) { this.rotation = value; return this; },
          setDepth(value) { this.depth = value; depths.push(value); return this; },
          destroy() { this.destroyed = true; }
        };
        created.push(image);
        return image;
      }
    }
  };
  const manager = new WorldObjectManager(scene, {
    depthManager: { apply: (image, y, role) => image.setDepth(role === 'ground' ? -900 : y * 100 + 10) },
    collisionManager: { register: definition => registered.push(definition.id) }
  });
  return { manager, created, registered, depths };
}

test('ilha mantém os 85 elementos como imagens estáticas sem processamento por quadro', () => {
  assert.equal(ISLAND_01_LAYOUT.length, 85);
  const { manager, created, registered, depths } = createHarness();
  const objects = manager.create(ISLAND_01_LAYOUT);

  assert.equal(objects.length, 85);
  assert.equal(created.length, 85);
  assert.equal(registered.length, 85);
  assert.equal(depths.length, 85);

  for (const image of objects) {
    assert.equal(image.active, false);
    assert.equal(image.visible, true);
    assert.equal(typeof image.preUpdate, 'undefined');
    assert.equal(image.body, undefined);
    assert.equal(image.input, undefined);
  }

  manager.destroy();
  assert.ok(created.every(image => image.destroyed));
  assert.equal(manager.objects.length, 0);
});

test('WorldObjectManager não permite instanciar o layout duas vezes', () => {
  const { manager } = createHarness();
  manager.create(ISLAND_01_LAYOUT);
  assert.throws(() => manager.create(ISLAND_01_LAYOUT), /já foi instanciado/);
  manager.destroy();
});


test('WorldObjectManager respeita depthRole ground para decoração de chão', () => {
  const well = ISLAND_04_LAYOUT.find(item => item.assetKey === 'island-04-ice-well');
  assert.ok(well);
  const { manager, created } = createHarness();
  manager.create([well]);
  assert.equal(created[0].depth, -900);
  manager.destroy();
});
