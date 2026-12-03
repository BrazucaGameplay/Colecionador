const WAIFU_INTIMACY_DEFAULTS = Object.freeze({ level: 1, experience: 0, experienceToNextLevel: 100 });

/** Fonte única dos dados individuais das cartas, indexada por instanceId. */
export default class WaifuCollectionStore {
  constructor({ collection = [], intimacyProgress = {}, onChange = () => {} } = {}) {
    this.collection = [];
    this.listeners = new Set();
    this.onChange = typeof onChange === 'function' ? onChange : () => {};
    const progress = intimacyProgress && typeof intimacyProgress === 'object' ? intimacyProgress : {};
    const seen = new Set();
    for (const source of Array.isArray(collection) ? collection : []) {
      if (!source || typeof source !== 'object' || typeof source.instanceId !== 'string' ||
          !source.instanceId || typeof source.waifuId !== 'string' || !source.waifuId ||
          seen.has(source.instanceId)) continue;
      seen.add(source.instanceId);
      this.collection.push({ ...source, intimacy: this.normalizeIntimacy(source.intimacy || progress[source.instanceId]) });
    }
  }
  normalizeIntimacy(value = {}) {
    return {
      level: Math.max(1, Math.floor(Number(value.level) || WAIFU_INTIMACY_DEFAULTS.level)),
      experience: Math.max(0, Number(value.experience) || 0),
      experienceToNextLevel: Math.max(1, Number(value.experienceToNextLevel) || WAIFU_INTIMACY_DEFAULTS.experienceToNextLevel)
    };
  }
  get(instanceId) { return this.collection.find(card => card.instanceId === instanceId) || null; }
  getAll() { return this.collection.slice(); }
  add(card) {
    if (!card || typeof card.instanceId !== 'string' || !card.instanceId || typeof card.waifuId !== 'string' || !card.waifuId) return { changed: false, reason: 'invalid-card' };
    if (this.get(card.instanceId)) return { changed: false, reason: 'duplicate-instance' };
    const record = { ...card, intimacy: this.normalizeIntimacy(card.intimacy) };
    this.collection.push(record);
    this.notify('added', record);
    return { changed: true, card: record };
  }
  update(instanceId, changes) {
    const card = this.get(instanceId);
    if (!card) return { changed: false, reason: 'not-owned' };
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) return { changed: false, reason: 'invalid-changes' };
    const { instanceId: ignoredId, waifuId: ignoredSpecies, ...safeChanges } = changes;
    if (safeChanges.intimacy) safeChanges.intimacy = this.normalizeIntimacy(safeChanges.intimacy);
    Object.assign(card, safeChanges);
    this.notify('updated', card);
    return { changed: true, card };
  }
  remove(instanceId) {
    const index = this.collection.findIndex(card => card.instanceId === instanceId);
    if (index < 0) return { changed: false, reason: 'not-owned' };
    const [card] = this.collection.splice(index, 1);
    this.notify('removed', card);
    return { changed: true, card };
  }
  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  notify(type, card) {
    this.onChange?.({ type, instanceId: card.instanceId, card });
    for (const listener of this.listeners) listener({ type, instanceId: card.instanceId, card });
  }
  destroy() {
    this.listeners.clear();
    this.collection.length = 0;
    this.onChange = null;
  }
}
