import test from 'node:test';
import assert from 'node:assert/strict';
import WorldCollisionManager from '../src/world/WorldCollisionManager.js';
import WorldDepthManager from '../src/world/WorldDepthManager.js';
import { ISLAND_04_LAYOUT } from '../src/world/map-layout/island-04.js';

const wells = ISLAND_04_LAYOUT.filter(item => item.assetKey === 'island-04-ice-well');

test('os cinco poços de gelo são decoração de chão, sem colisão', () => {
  assert.equal(wells.length, 5);
  for (const well of wells) {
    assert.equal(well.targetHeight, 460, well.id);
    assert.equal(well.depthRole, 'ground', well.id);
    assert.equal(well.collision, undefined, well.id);
  }
});

test('poços de gelo não registram obstáculos na navegação', () => {
  const obstacles = [];
  const navigation = {
    addObstacle: (...args) => obstacles.push(args),
    addRectangleObstacle: (...args) => obstacles.push(args)
  };
  const collisions = new WorldCollisionManager(navigation);
  for (const well of wells) assert.equal(collisions.register(well), false);
  assert.equal(collisions.registrations.length, 0);
  assert.equal(obstacles.length, 0);
  collisions.destroy();
});

test('decoração de chão permanece abaixo de personagens independentemente da coordenada Y', () => {
  const depth = new WorldDepthManager();
  assert.equal(depth.getDepth(3590, 'ground'), -900);
  assert.equal(depth.getDepth(8000, 'ground'), -900);
  assert.ok(depth.getDepth(0, 'actor') > depth.getDepth(8000, 'ground'));
  assert.ok(depth.getDepth(3590, 'structure') > depth.getDepth(3590, 'ground'));
});
