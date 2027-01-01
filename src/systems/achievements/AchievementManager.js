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

export const AFFECTION_ACHIEVEMENTS = Object.freeze(ALBUM_WAIFU_CATALOG
  .filter(entry => entry.affectionImageAsset)
  .map(entry => {
    const waifu = WAIFU_BY_ID.get(entry.waifuId);
    return Object.freeze({
      id: 'affection-' + entry.waifuId,
      waifuId: entry.waifuId,
      name: 'Laço de afeto: ' + waifu.name,
      description: 'Atingir nível 5 de intimidade com ' + waifu.name + '.',
      image: entry.affectionImageAsset
    });
  }));

export const ALL_ACHIEVEMENTS = Object.freeze([...CAPTURE_ACHIEVEMENTS, ...AFFECTION_ACHIEVEMENTS]);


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
    for (const achievement of AFFECTION_ACHIEVEMENTS) {
      const reachedLevelFive = (Array.isArray(collection) ? collection : [])
        .some(card => card?.waifuId === achievement.waifuId && Number(card?.intimacy?.level) >= 5);
      if (reachedLevelFive && !this.earnedIds.has(achievement.id)) {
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
  toSaveData() { return ALL_ACHIEVEMENTS.filter(item => this.earnedIds.has(item.id)).map(item => item.id); }
  getAll() { return ALL_ACHIEVEMENTS.map(item => ({ ...item, unlocked: this.has(item.id) })); }
  destroy() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.collectionStore = null;
    this.onUnlock = null;
    this.onChange = null;
  }
}
