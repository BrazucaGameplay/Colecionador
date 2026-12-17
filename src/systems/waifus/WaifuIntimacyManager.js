import WaifuCollectionStore from './WaifuCollectionStore.js';

/** Fachada de progressão: a intimidade vive no registro canônico da instância. */
export const WAIFU_INTIMACY_DEFAULTS = Object.freeze({ level: 1, experience: 0, experienceToNextLevel: 100 });

export default class WaifuIntimacyManager {
  constructor({ store = null, collection = [], progress = {}, onChange = () => {} } = {}) {
    this.store = store || new WaifuCollectionStore({ collection, intimacyProgress: progress });
    this.ownsStore = !store;
    this.onChange = onChange;
    this.unsubscribe = this.store.subscribe(({ type }) => {
      if (type === 'updated') this.onChange?.(this.toSaveData());
    });
  }
  getProgress(instanceId) {
    const card = this.store?.get(instanceId);
    return card ? { ...WAIFU_INTIMACY_DEFAULTS, ...(card.intimacy || {}) } : null;
  }
  getIntimacyLevel(instanceId) { return this.getProgress(instanceId)?.level || 1; }
  addIntimacy(instanceId, amount = 1) {
    const current = this.getProgress(instanceId);
    if (!current) return { changed: false, reason: 'not-owned' };
    const points = Number(amount);
    if (!Number.isFinite(points) || points <= 0) return { changed: false, reason: 'invalid-amount' };
    const next = { ...current, experience: current.experience + points };
    while (next.experience >= next.experienceToNextLevel) {
      next.experience -= next.experienceToNextLevel;
      next.level += 1;
    }
    const result = this.store.update(instanceId, { intimacy: next });
    return result.changed ? { changed: true, progress: { ...next } } : result;
  }
  setCollection() {}
  toSaveData() { return Object.fromEntries(this.store.getAll().map(card => [card.instanceId, { ...card.intimacy }])); }
  destroy() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    if (this.ownsStore) this.store?.destroy();
    this.store = null;
    this.onChange = null;
  }
}
