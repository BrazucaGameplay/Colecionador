import { ALBUM_WAIFU_CATALOG } from '../../data/album/waifu-album-catalog.js';
import { WAIFU_CATALOG } from '../../data/waifus/catalog.js';

const WAIFU_BY_ID = new Map(WAIFU_CATALOG.map(waifu => [waifu.id, waifu]));

export const CAPTURE_ACHIEVEMENTS = Object.freeze(ALBUM_WAIFU_CATALOG.map(entry => {
  const waifu = WAIFU_BY_ID.get(entry.waifuId);
  if (!waifu) throw new Error('Conquista referencia uma waifu ausente do catálogo: ' + entry.waifuId);
  return Object.freeze({
    id: 'capture-' + entry.waifuId,
    waifuId: entry.waifuId,
    name: 'Primeiro encontro: ' + waifu.name,
    description: 'Capture ' + waifu.name + ' pela primeira vez.',
    image: entry.imageAsset
  });
}));

/** Mantém conquistas permanentes a partir da coleção autoritativa da conta. */
export default class AchievementManager {
  constructor({ collectionStore, earnedIds = [], onUnlock = () => {}, onChange = () => {} } = {}) {
    if (!collectionStore || typeof collectionStore.getAll !== 'function') throw new TypeError('AchievementManager precisa da coleção de waifus.');
    this.collectionStore = collectionStore;
    this.earnedIds = new Set(Array.isArray(earnedIds) ? earnedIds : []);
    this.onUnlock = typeof onUnlock === 'function' ? onUnlock : () => {};
    this.onChange = typeof onChange === 'function' ? onChange : () => {};
    this.unsubscribe = collectionStore.subscribe(() => this.reconcile());
    // Reconcilia saves antigos sem disparar gravações ou eventos antes do fim do bootstrap do jogo.
    this.reconcile(this.collectionStore.getAll(), { notify: false });
  }
  reconcile(collection = this.collectionStore?.getAll?.() || [], { notify = true } = {}) {
    const owned = new Set((Array.isArray(collection) ? collection : []).map(card => card?.waifuId));
    const unlocked = [];
    for (const achievement of CAPTURE_ACHIEVEMENTS) {
      if (owned.has(achievement.waifuId) && !this.earnedIds.has(achievement.id)) {
        this.earnedIds.add(achievement.id);
        unlocked.push(achievement);
      }
    }
    if (!unlocked.length) return false;
    if (notify) {
      for (const achievement of unlocked) this.onUnlock(achievement);
      this.onChange(this.toSaveData());
    }
    return true;
  }
  has(id) { return this.earnedIds.has(id); }
  toSaveData() { return CAPTURE_ACHIEVEMENTS.filter(item => this.earnedIds.has(item.id)).map(item => item.id); }
  getAll() { return CAPTURE_ACHIEVEMENTS.map(item => ({ ...item, unlocked: this.has(item.id) })); }
  destroy() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.collectionStore = null;
    this.onUnlock = null;
    this.onChange = null;
  }
}
