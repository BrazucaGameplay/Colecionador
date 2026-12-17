import test from 'node:test';
import assert from 'node:assert/strict';
import IslandLoader, { resolveIslandAssetSelection } from '../src/world/islands/IslandLoader.js';
import { ISLAND_01_CONFIG } from '../src/world/islands/floresta-dos-novatos/config.js';

test('seleciona somente as espécies e o áudio da ilha ativa', () => {
  const selection = resolveIslandAssetSelection(ISLAND_01_CONFIG);
  assert.deepEqual(Object.keys(selection.monsterDefinitions), ['slime', 'orc']);
  for (const pack of Object.values(selection.monsterDefinitions.slime.visual.animations)) {
    assert.ok(pack.key.startsWith('island-01-'));
  }
  assert.ok(selection.audioKeys.has('sfx-player-footsteps-forest'));
  assert.ok(selection.audioKeys.has('sfx-combat-sword'));
  assert.ok(selection.audioKeys.has('ambience-forest-island-01'));
});


test('release libera as texturas e o áudio exclusivos da ilha', () => {
  const calls = [];
  const scene = {
    load: {},
    textures: { remove: key => calls.push(['texture', key]) },
    cache: { audio: { remove: key => calls.push(['audio', key]) } },
    registry: { set: (key, value) => calls.push(['registry', key, value]) }
  };
  const loader = new IslandLoader(scene);
  loader.textureKeys.add('island-01-terrain');
  loader.audioKeys.add('ambience-forest-island-01');
  loader.loadedIslandId = 'island-01';
  assert.equal(loader.release(), true);
  assert.ok(calls.some(call => call[0] === 'texture' && call[1] === 'island-01-terrain'));
  assert.ok(calls.some(call => call[0] === 'audio' && call[1] === 'ambience-forest-island-01'));
  assert.equal(loader.release(), false);
});
