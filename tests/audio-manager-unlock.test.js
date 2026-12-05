import test from 'node:test';
import assert from 'node:assert/strict';
import AudioManager from '../src/systems/audio/AudioManager.js';

function createLockedSoundManager() {
  const listeners = new Map();
  const sounds = [];
  const manager = {
    locked: true,
    listeners,
    sounds,
    game: { cache: { audio: { exists: () => true } } },
    on(event, listener) {
      const bucket = listeners.get(event) || [];
      bucket.push(listener);
      listeners.set(event, bucket);
      return this;
    },
    off(event, listener) {
      const bucket = listeners.get(event) || [];
      listeners.set(event, bucket.filter(candidate => candidate !== listener));
      return this;
    },
    emit(event) {
      for (const listener of [...(listeners.get(event) || [])]) listener(this);
    },
    add(key, config) {
      const sound = {
        key, config, isPlaying: false, isPaused: false, playCalls: 0,
        play() {
          this.playCalls += 1;
          if (manager.locked) return false;
          this.isPlaying = true;
          this.isPaused = false;
          return true;
        },
        stop() { this.isPlaying = false; this.isPaused = false; },
        pause() { this.isPlaying = false; this.isPaused = true; },
        resume() {
          if (manager.locked) return false;
          this.isPlaying = true;
          this.isPaused = false;
          return true;
        },
        setVolume() {},
        destroy() { this.destroyed = true; this.stop(); }
      };
      sounds.push(sound);
      return sound;
    },
    play() { return false; }
  };
  return manager;
}

test('AudioManager aguarda UNLOCKED do Phaser e inicia ambiente e loop pendentes', () => {
  const sound = createLockedSoundManager();
  const audio = new AudioManager({ sound });
  audio.setRegion('island-01');
  assert.equal(audio.currentAmbient.isPlaying, false);
  assert.equal(audio.currentAmbient.playCalls, 0);
  assert.equal(audio.setLoopEffect('player.footsteps', true), true);
  assert.equal(audio.currentLoopEffect.isPlaying, false);
  assert.equal(audio.currentLoopEffect.playCalls, 0);

  sound.locked = false;
  sound.emit('unlocked');

  assert.equal(audio.currentAmbient.isPlaying, true);
  assert.equal(audio.currentAmbient.playCalls, 1);
  assert.equal(audio.currentLoopEffect.isPlaying, true);
  assert.equal(audio.currentLoopEffect.playCalls, 1);

  audio.destroy();
  assert.equal(sound.listeners.get('unlocked').length, 0);
});
