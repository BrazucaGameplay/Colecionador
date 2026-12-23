import test from 'node:test';
import assert from 'node:assert/strict';
import WorldTransition from '../src/world/transitions/WorldTransition.js';

function setup() {
  const calls = [];
  const game = {
    scene: { restart: () => calls.push('restart') },
    saveManager: { data: { islandPositions: { 'island-01': { x: 500, y: 600 }, 'island-03': { x: 700, y: 800 } } }, save: patch => { calls.push(['save', patch]); return true; } },
    registry: { set: (key, value) => calls.push(['registry', key, value]) },
    player: { alive: true }, activeIslandId: 'island-01',
    movementEngine: { clearManualDestination: () => calls.push('clear') },
    showLoadingScreen: message => calls.push(['loading', message]),
    flushProgress: () => calls.push('flush'), writeProgress: overrides => { calls.push(['write', overrides]); return true; }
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
  assert.equal(new WorldTransition(game).travelTo('island-07'), true);
  assert.deepEqual(calls, []);
});

test('a troca válida exibe o carregamento antes de reiniciar e preserva o destino salvo', () => {
  const { game, calls } = setup();
  const transition = new WorldTransition(game);
  assert.equal(transition.travelTo('island-02'), true);
  const loadingIndex = calls.findIndex(call => Array.isArray(call) && call[0] === 'loading');
  const restartIndex = calls.indexOf('restart');
  assert.ok(loadingIndex >= 0);
  assert.ok(restartIndex > loadingIndex);
  assert.equal(game._islandTransitionPending, true);
  const write = calls.find(call => Array.isArray(call) && call[0] === 'write');
  assert.equal(write[1].currentIslandId, 'island-02');
  assert.equal(Object.hasOwn(write[1].islandPositions, 'island-01'), false);
  assert.deepEqual(write[1].islandPositions['island-03'], { x: 700, y: 800 });
});
