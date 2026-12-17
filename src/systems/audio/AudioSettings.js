import { AUDIO_SETTING_DEFAULTS } from '../../data/audio/AudioGroups.js';

const STORAGE_KEY = 'colecionador-audio-settings-v1';
const CHANNELS = ['master', 'music', 'effects', 'ui'];

function getDefaultStorage() {
  try { return globalThis.localStorage ?? null; }
  catch (error) { return null; }
}

function normalize(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : 0;
}

export default class AudioSettings {
  constructor({ storage = null, key = STORAGE_KEY } = {}) {
    this.storage = storage ?? getDefaultStorage();
    this.key = key;
    this.listeners = new Set();
    this.values = this.load();
  }

  load() {
    const defaults = { ...AUDIO_SETTING_DEFAULTS };
    try {
      const raw = this.storage?.getItem(this.key);
      if (!raw) return defaults;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults;
      for (const channel of CHANNELS) {
        if (saved[channel] !== undefined) defaults[channel] = normalize(saved[channel]);
      }
      defaults.muted = Boolean(saved.muted);
    } catch (error) {
      // Preferências inválidas não devem impedir a inicialização do jogo.
    }
    return defaults;
  }

  getSnapshot() { return Object.freeze({ ...this.values }); }
  get(channel) { return this.values[channel]; }

  update(patch = {}) {
    let changed = false;
    const next = { ...this.values };
    for (const channel of CHANNELS) {
      if (patch[channel] === undefined) continue;
      const value = normalize(patch[channel]);
      if (next[channel] !== value) { next[channel] = value; changed = true; }
    }
    if (patch.muted !== undefined && next.muted !== Boolean(patch.muted)) {
      next.muted = Boolean(patch.muted);
      changed = true;
    }
    if (!changed) return false;
    this.values = next;
    this.persist();
    for (const listener of this.listeners) listener(this.getSnapshot());
    return true;
  }

  set(channel, value) {
    if (![...CHANNELS, 'muted'].includes(channel)) return false;
    return this.update({ [channel]: value });
  }

  getEffectiveVolume(group, baseVolume = 1) {
    if (this.values.muted) return 0;
    const channel = CHANNELS.includes(group) ? group : 'effects';
    return normalize(baseVolume) * this.values.master * (channel === 'master' ? 1 : this.values[channel]);
  }

  persist() {
    try { this.storage?.setItem(this.key, JSON.stringify(this.values)); }
    catch (error) { /* Storage may be unavailable or full; keep settings in memory. */ }
  }

  subscribe(listener) {
    if (typeof listener !== 'function') throw new TypeError('Listener de áudio inválido.');
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  destroy() { this.listeners.clear(); this.storage = null; }
}
