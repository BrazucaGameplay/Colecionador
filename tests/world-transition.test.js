import test from 'node:test';
import assert from 'node:assert/strict';
import WorldTransition from '../src/world/transitions/WorldTransition.js';

function setup() {
  const calls = [];
  const game = {
    scene: { restart: () => calls.push('restart') },
    saveManager: { save: patch => { calls.push(['save', patch]); return true; } },
    registry: { set: (key, value) => calls.push(['registry', key, value]) },
    player: { alive: true }, activeIslandId: 'island-01',
    movementEngine: { clearManualDestination: () => calls.push('clear') },
    flushProgress: () => calls.push('flush'), writeProgress: () => { calls.push('write'); return true; }
  };
  return { game, calls };
}
test('destinos indisponíveis são bloqueados sem efeitos', () => {
  const { game, calls } = setup();
  assert.equal(new WorldTransition(game).travelTo('future-islands'), false);
  assert.deepEqual(calls, []);
});
test('a ilha atual não reinicia a cena', () => {
  const { game, calls } = setup();
  assert.equal(new WorldTransition(game).travelTo('island-01'), true);
  assert.deepEqual(calls, []);
});
