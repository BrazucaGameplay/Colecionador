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


test('passiva Vigor Escalonado soma 10 de Vida por nível do jogador sem substituir os atributos resolvidos', () => {
  const factory = Object.create(BossFactory.prototype);
  factory.scene = { textures: { exists: () => false }, anims: { exists: () => true } };
  factory.sequence = 0;
  factory.registerAnimations = () => {};
  factory.levelResolver = { resolve: () => ({ level: 12, stats: Object.freeze({ attack: 210, defense: 90, maxHealth: 5600, maxEnergy: 100 }), experience: 5000 }) };
  factory.rendererPool = [{ reset(entity, definition) { return { entity, definition }; } }];
  const result = factory.create(SENTINELA_CAIDO_BOSS, { x: 0, y: 0 }, { id: 'test' }, 30);
  assert.equal(result.entity.maxHealth, 5900);
  assert.equal(result.entity.health, 5900);
  assert.equal(result.entity.stats.attack, 210);
  assert.equal(result.entity.stats.defense, 90);
  assert.equal(result.entity.level, 12);
});
