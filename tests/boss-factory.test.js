import test from 'node:test';
import assert from 'node:assert/strict';
import BossFactory from '../src/systems/bosses/BossFactory.js';
import { SENTINELA_CAIDO_BOSS } from '../src/data/bosses/sentinela-caido.js';

test('corrida e combate do Sentinela Caído preservam a ordem original dos quadros', () => {
  const animations = [];
  const scene = {
    textures: { exists: () => true },
    anims: {
      exists: () => false,
      generateFrameNumbers: (_key, { start, end }) =>
        Array.from({ length: end - start + 1 }, (_, index) => ({ frame: start + index })),
      create: animation => animations.push(animation)
    }
  };
  const factory = Object.create(BossFactory.prototype);
  factory.scene = scene;
  factory.registerAnimations(SENTINELA_CAIDO_BOSS);

  for (const direction of ['north', 'south', 'east', 'west']) {
    const run = animations.find(item => item.key === `boss-sentinela-caido-run-${direction}-animation`);
    const combat = animations.find(item => item.key === `boss-sentinela-caido-combat-${direction}-animation`);
    assert.deepEqual(run.frames.map(frame => frame.frame), [0, 1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(combat.frames.map(frame => frame.frame), Array.from({ length: 16 }, (_, i) => i));
  }
});
