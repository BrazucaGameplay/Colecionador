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
    showLoadingScreen: message => calls.push(['loading', message]),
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

test('a troca válida exibe o carregamento antes de reiniciar e preserva o destino salvo', () => {
  const { game, calls } = setup();
  const transition = new WorldTransition(game);
  assert.equal(transition.travelTo('island-02'), true);
  const loadingIndex = calls.findIndex(call => Array.isArray(call) && call[0] === 'loading');
  const restartIndex = calls.indexOf('restart');
  assert.ok(loadingIndex >= 0);
  assert.ok(restartIndex > loadingIndex);
  assert.equal(game._islandTransitionPending, true);
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'save' && call[1].currentIslandId === 'island-02'));
});
