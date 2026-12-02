import test from 'node:test';
import assert from 'node:assert/strict';
import BossFactory from '../src/systems/bosses/BossFactory.js';

test('corrida do Ogro reproduz os quadros em ordem inversa nas quatro direções', () => {
  const animations = [];
  const scene = {
    anims: {
      exists: () => false,
      generateFrameNumbers: (_key, { start, end }) =>
        Array.from({ length: end - start + 1 }, (_, index) => ({ frame: start + index })),
      create: animation => animations.push(animation)
    }
  };
  const factory = Object.create(BossFactory.prototype);
  factory.scene = scene;
  factory.registerAnimations();

  for (const direction of ['north', 'south', 'east', 'west']) {
    const run = animations.find(item => item.key === `boss-ogre-run-${direction}-animation`);
    const combat = animations.find(item => item.key === `boss-ogre-combat-${direction}-animation`);
    assert.deepEqual(run.frames.map(frame => frame.frame), [7, 6, 5, 4, 3, 2, 1, 0]);
    assert.deepEqual(combat.frames.map(frame => frame.frame), Array.from({ length: 16 }, (_, i) => i));
  }
});
