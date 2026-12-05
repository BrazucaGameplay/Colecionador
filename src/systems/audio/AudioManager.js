import AudioSettings from './AudioSettings.js';
import { AUDIO_ASSETS, MUSIC_TRACKS, SOUND_EFFECTS } from '../../data/audio/AudioCatalog.js';

function findTrack(id) {
  if (!id) return null;
  for (const track of Object.values(MUSIC_TRACKS.regions)) {
    if (track?.id === id) return track;
  }
  if (MUSIC_TRACKS.combat?.id === id) return MUSIC_TRACKS.combat;
  if (MUSIC_TRACKS.boss?.id === id) return MUSIC_TRACKS.boss;
  return null;
}

/** Central audio facade: music state, effects, channel volume and lifecycle. */
export default class AudioManager {
  constructor(scene, { settings = new AudioSettings() } = {}) {
    if (!scene?.sound) throw new TypeError('AudioManager precisa de uma cena Phaser com áudio habilitado.');
    this.scene = scene;
    this.sound = scene.sound;
    this.settings = settings;
    this.onSoundUnlocked = this.handleSoundUnlocked.bind(this);
    this.sound.on?.('unlocked', this.onSoundUnlocked);
    this.regionId = null;
    this.inCombat = false;
    this.inBossFight = false;
    this.currentMusicId = null;
    this.currentMusic = null;
    this.currentAmbientId = null;
    this.currentAmbient = null;
    this.currentLoopEffect = null;
    this.currentLoopEffectId = null;
    this.disposed = false;
    this.unsubscribeSettings = this.settings.subscribe(() => {
      this.applyMusicVolume();
      this.applyAmbientVolume();
      this.applyLoopEffectVolume();
    });
  }

  playManagedSound(sound) {
    if (!sound || this.sound?.locked) return false;
    return sound.play();
  }

  handleSoundUnlocked() {
    if (this.disposed || this.sound?.locked) return;
    for (const sound of [this.currentAmbient, this.currentMusic, this.currentLoopEffect]) {
      if (sound && !sound.isPlaying && !sound.isPaused) sound.play();
    }
  }

  static queueAssets(loader, baseUrl = import.meta.env?.BASE_URL ?? '/', assetKeys = null) {
    const selectedKeys = assetKeys ? new Set(assetKeys) : null;
    for (const asset of AUDIO_ASSETS) {
      if (!asset?.key || !asset?.path || !asset?.type || (selectedKeys && !selectedKeys.has(asset.key))) continue;
      const url = baseUrl + 'assets/audio/' + asset.path;
      if (asset.type === 'audio') loader.audio(asset.key, url);
    }
  }

  setRegion(regionId) {
    this.regionId = typeof regionId === 'string' ? regionId : null;
    this.syncAmbient();
    this.syncMusic();
  }

  setCombat(active, { boss = false } = {}) {
    this.inCombat = Boolean(active);
    this.inBossFight = this.inCombat && Boolean(boss);
    this.syncMusic();
  }

  setBossEncounter(active) {
    this.inBossFight = Boolean(active);
    if (this.inBossFight) this.inCombat = true;
    this.syncMusic();
  }

  getDesiredMusic() {
    if (this.inBossFight && MUSIC_TRACKS.boss) {
      return { ...MUSIC_TRACKS.boss, id: MUSIC_TRACKS.boss.id || 'boss' };
    }
    if (this.inCombat && MUSIC_TRACKS.combat) {
      return { ...MUSIC_TRACKS.combat, id: MUSIC_TRACKS.combat.id || 'combat' };
    }
    return null;
  }

  syncMusic() {
    const track = this.getDesiredMusic();
    const id = track?.id || null;
    if (id === this.currentMusicId) return;
    this.stopMusic();
    this.currentMusicId = id;
    if (!track?.key || !this.sound?.game?.cache?.audio?.exists(track.key)) return;
    const volume = this.settings.getEffectiveVolume('music', track.volume ?? 1);
    if (volume <= 0) { this.currentMusicId = id; return; }
    this.currentMusic = this.sound.add(track.key, { loop: track.loop !== false, volume });
    this.currentMusicId = id;
    this.playManagedSound(this.currentMusic);
  }

  syncAmbient() {
    const track = this.regionId ? MUSIC_TRACKS.regions[this.regionId] || null : null;
    const id = track?.id || (track ? this.regionId : null);
    if (id === this.currentAmbientId) return;
    this.stopAmbient();
    this.currentAmbientId = id;
    if (!track?.key || !this.sound?.game?.cache?.audio?.exists(track.key)) return;
    const volume = this.settings.getEffectiveVolume('music', track.volume ?? 1);
    if (volume <= 0) return;
    this.currentAmbient = this.sound.add(track.key, { loop: track.loop !== false, volume });
    this.currentAmbientId = id;
    this.playManagedSound(this.currentAmbient);
  }

  applyAmbientVolume() {
    if (!this.currentAmbient) return;
    const track = this.regionId ? MUSIC_TRACKS.regions[this.regionId] || null : null;
    const volume = track
      ? this.settings.getEffectiveVolume('music', track.volume ?? 1)
      : 0;
    this.currentAmbient.setVolume(volume);
    if (volume <= 0 && this.currentAmbient.isPlaying) this.currentAmbient.pause();
    else if (volume > 0 && this.currentAmbient.isPaused) this.currentAmbient.resume();
  }

  stopAmbient() {
    if (this.currentAmbient) {
      this.currentAmbient.stop();
      this.currentAmbient.destroy();
    }
    this.currentAmbient = null;
    this.currentAmbientId = null;
  }

  setLoopEffect(id, active) {
    if (this.disposed) return false;
    const effect = active ? SOUND_EFFECTS[id] : null;
    if (!effect?.key || !this.sound?.game?.cache?.audio?.exists(effect.key)) {
      this.stopLoopEffect();
      return false;
    }
    if (this.currentLoopEffectId === id && this.currentLoopEffect?.isPlaying) return true;
    this.stopLoopEffect();
    const group = effect.group || 'effects';
    const volume = this.settings.getEffectiveVolume(group, effect.volume ?? 1);
    if (volume <= 0) return false;
    this.currentLoopEffect = this.sound.add(effect.key, { loop: true, volume });
    this.currentLoopEffectId = id;
    this.playManagedSound(this.currentLoopEffect);
    return true;
  }

  applyLoopEffectVolume() {
    if (!this.currentLoopEffect || !this.currentLoopEffectId) return;
    const effect = SOUND_EFFECTS[this.currentLoopEffectId];
    const volume = effect
      ? this.settings.getEffectiveVolume(effect.group || 'effects', effect.volume ?? 1)
      : 0;
    this.currentLoopEffect.setVolume(volume);
    if (volume <= 0 && this.currentLoopEffect.isPlaying) this.currentLoopEffect.pause();
    else if (volume > 0 && this.currentLoopEffect.isPaused) this.currentLoopEffect.resume();
  }

  stopLoopEffect() {
    if (this.currentLoopEffect) {
      this.currentLoopEffect.stop();
      this.currentLoopEffect.destroy();
    }
    this.currentLoopEffect = null;
    this.currentLoopEffectId = null;
  }

  playEffect(id, { volume = 1, detune = 0, rate = 1 } = {}) {
    if (this.disposed) return false;
    const effect = SOUND_EFFECTS[id];
    if (!effect?.key || !this.sound?.game?.cache?.audio?.exists(effect.key)) return false;
    const group = effect.group || 'effects';
    const effectiveVolume = this.settings.getEffectiveVolume(group, (effect.volume ?? 1) * volume);
    if (effectiveVolume <= 0) return false;
    if (this.sound?.locked) return false;
    return this.sound.play(effect.key, { volume: effectiveVolume, detune, rate });
  }

  applyMusicVolume() {
    if (!this.currentMusic) return;
    const track = this.getDesiredMusic();
    const volume = track
      ? this.settings.getEffectiveVolume('music', track.volume ?? 1)
      : 0;
    this.currentMusic.setVolume(volume);
    if (volume <= 0 && this.currentMusic.isPlaying) this.currentMusic.pause();
    else if (volume > 0 && this.currentMusic.isPaused) this.currentMusic.resume();
  }

  stopMusic() {
    if (this.currentMusic) {
      this.currentMusic.stop();
      this.currentMusic.destroy();
    }
    this.currentMusic = null;
    this.currentMusicId = null;
  }

  destroy() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopAmbient();
    this.stopMusic();
    this.stopLoopEffect();
    this.unsubscribeSettings?.();
    this.unsubscribeSettings = null;
    this.sound?.off?.('unlocked', this.onSoundUnlocked);
    this.onSoundUnlocked = null;
    this.settings?.destroy();
    this.settings = null;
    this.sound = null;
    this.scene = null;
  }
}
