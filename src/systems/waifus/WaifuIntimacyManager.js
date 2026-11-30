/** Progressão de intimidade isolada por instância de carta. */
export const WAIFU_INTIMACY_DEFAULTS = Object.freeze({ level: 1, experience: 0, experienceToNextLevel: 100 });
export default class WaifuIntimacyManager {
  constructor({ collection = [], progress = {}, onChange = () => {} } = {}) {
    this.collection = Array.isArray(collection) ? collection : []; this.progress = {}; this.onChange = onChange;
    const owned = new Set(this.collection.map(card => card?.instanceId).filter(Boolean));
    for (const [id, value] of Object.entries(progress || {})) if (owned.has(id) && value && typeof value === 'object') this.progress[id] = this.normalize(value);
  }
  normalize(value = {}) { return { level: Math.max(1, Math.floor(Number(value.level) || 1)), experience: Math.max(0, Number(value.experience) || 0), experienceToNextLevel: Math.max(1, Number(value.experienceToNextLevel) || 100) }; }
  getProgress(id) { if (!this.collection.some(card => card?.instanceId === id)) return null; return { ...WAIFU_INTIMACY_DEFAULTS, ...(this.progress[id] || {}) }; }
  addIntimacy(id, amount = 1) {
    const current = this.getProgress(id);
    if (!current) return { changed: false, reason: 'not-owned' };
    const points = Number(amount);
    if (!Number.isFinite(points) || points <= 0) return { changed: false, reason: 'invalid-amount' };
    const next = { ...current, experience: current.experience + points };
    while (next.experience >= next.experienceToNextLevel) {
      next.experience -= next.experienceToNextLevel;
      next.level += 1;
    }
    this.progress[id] = next;
    this.onChange?.(this.toSaveData());
    return { changed: true, progress: { ...next } };
  }
  setCollection(collection) { this.collection = Array.isArray(collection) ? collection : []; const owned = new Set(this.collection.map(card => card?.instanceId).filter(Boolean)); for (const id of Object.keys(this.progress)) if (!owned.has(id)) delete this.progress[id]; }
  toSaveData() { return Object.fromEntries(Object.entries(this.progress).map(([id, value]) => [id, { ...value }])); }
  destroy() { this.collection = []; this.progress = {}; this.onChange = null; }
}