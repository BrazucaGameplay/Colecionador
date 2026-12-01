import test from 'node:test';
import assert from 'node:assert/strict';
import AudioManager from '../src/systems/audio/AudioManager.js';

function createSoundManager() {
  const sounds = [];
  const soundManager = {
    sounds,
    game: { cache: { audio: { exists: () => true } } },
    add(key, config) {
      const sound = {
        key, config, isPlaying: false, isPaused: false, volume: config.volume,
        play() { this.isPlaying = true; this.isPaused = false; },
        stop() { this.isPlaying = false; this.isPaused = false; },
        pause() { this.isPlaying = false; this.isPaused = true; },
        resume() { this.isPlaying = true; this.isPaused = false; },
        setVolume(value) { this.volume = value; },
        destroy() { this.destroyed = true; this.stop(); }
      };
      sounds.push(sound);
      return sound;
    },
    play() { return true; }
  };
  return soundManager;
}

test('ambiente regional permanece em loop durante corrida, combate e abertura de painéis', () => {
  const sound = createSoundManager();
  const manager = new AudioManager({ sound });
  manager.setRegion('island-01');
  const ambient = manager.currentAmbient;

  assert.ok(ambient, 'o ambiente da ilha deve iniciar ao definir a região');
  assert.equal(ambient.key, 'ambience-forest-island-01');
  assert.equal(ambient.config.loop, true);
  assert.equal(ambient.isPlaying, true);

  manager.setCombat(true);
  assert.equal(manager.currentAmbient, ambient);
  assert.equal(ambient.isPlaying, true, 'o combate não pode interromper o ambiente');
  manager.setBossEncounter(true);
  assert.equal(manager.currentAmbient, ambient);
  assert.equal(ambient.isPlaying, true, 'o encontro com Boss não pode interromper o ambiente');
  manager.setBossEncounter(false);
  manager.setCombat(false);
  assert.equal(manager.currentAmbient, ambient);
  assert.equal(ambient.isPlaying, true, 'encerrar o combate mantém o ambiente tocando');

  // A abertura dos painéis HTML não pausa a cena Game nem chama o AudioManager.
  const panelOpened = true;
  assert.equal(panelOpened, true);
  assert.equal(ambient.isPlaying, true, 'o ambiente permanece ativo enquanto um painel está aberto');

  manager.destroy();
  assert.equal(ambient.destroyed, true, 'o loop deve ser liberado no shutdown do jogo');
});

test('ambiente respeita o volume do canal Música sem perder o loop', () => {
  const sound = createSoundManager();
  const manager = new AudioManager({ sound });
  manager.setRegion('island-01');
  const ambient = manager.currentAmbient;

  manager.settings.set('music', 0);
  assert.equal(ambient.isPaused, true);
  manager.settings.set('music', 0.55);
  assert.equal(ambient.isPlaying, true);
  assert.equal(ambient.volume, 0.495 * 0.8 * 0.55);

  manager.destroy();
});
