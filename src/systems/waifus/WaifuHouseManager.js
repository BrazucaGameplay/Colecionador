/** Gerencia doze posições da Casa como referências a instâncias da coleção principal. */
export const WAIFU_HOUSE_CAPACITY = 12;
export default class WaifuHouseManager {
  constructor({ collection = [], slots = [], onChange = () => {} } = {}) {
    this.collection = Array.isArray(collection) ? collection : [];
    this.slots = Array.from({ length: WAIFU_HOUSE_CAPACITY }, (_, index) => {
      const value = Array.isArray(slots) ? slots[index] : null;
      return typeof value === 'string' ? value : value?.instanceId || null;
    });
    this.onChange = onChange;
    this.reconcile();
  }
  reconcile() {
    const owned = new Set(this.collection.map(card => card?.instanceId).filter(Boolean));
    const seen = new Set();
    let changed = false;
    this.slots = this.slots.map(instanceId => {
      if (!instanceId || !owned.has(instanceId) || seen.has(instanceId)) {
        if (instanceId) changed = true;
        return null;
      }
      seen.add(instanceId);
      return instanceId;
    });
    return changed;
  }
  setCollection(collection) {
    this.collection = Array.isArray(collection) ? collection : [];
    if (this.reconcile()) this.notifyChange();
  }
  /** Cartas disponíveis na Jaula: coleção canônica menos as instâncias alocadas na Casa. */
  getAvailableCards({ excludingSlot = null } = {}) {
    const excludedSlot = Number.isInteger(excludingSlot) &&
      excludingSlot >= 0 && excludingSlot < WAIFU_HOUSE_CAPACITY
      ? excludingSlot
      : null;
    const housedIds = new Set(this.slots
      .filter((instanceId, slotId) => instanceId && slotId !== excludedSlot));
    return this.collection.filter(card => card?.instanceId && !housedIds.has(card.instanceId));
  }
  getSlots() {
    return this.slots.map((instanceId, slotId) => ({
      slotId, instanceId,
      card: instanceId ? this.collection.find(card => card?.instanceId === instanceId) || null : null
    }));
  }
  getCardAt(slot) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= WAIFU_HOUSE_CAPACITY) return null;
    const instanceId = this.slots[slot];
    return instanceId ? this.collection.find(card => card?.instanceId === instanceId) || null : null;
  }
  place(instanceId, slot) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= WAIFU_HOUSE_CAPACITY) return { changed: false, reason: 'invalid-slot' };
    if (typeof instanceId !== 'string' || !this.collection.some(card => card?.instanceId === instanceId)) return { changed: false, reason: 'not-owned' };
    if (this.slots.some((id, index) => index !== slot && id === instanceId)) return { changed: false, reason: 'already-housed' };
    if (this.slots[slot] === instanceId) return { changed: false, reason: 'already-in-slot' };
    const replacedInstanceId = this.slots[slot];
    this.slots[slot] = instanceId;
    this.notifyChange();
    return { changed: true, replacedInstanceId };
  }
  remove(slot) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= WAIFU_HOUSE_CAPACITY || !this.slots[slot]) return { changed: false, reason: 'empty-or-invalid-slot' };
    const instanceId = this.slots[slot];
    this.slots[slot] = null;
    this.notifyChange();
    return { changed: true, instanceId };
  }
  move(fromSlot, toSlot) {
    const valid = slot => Number.isInteger(slot) && slot >= 0 && slot < WAIFU_HOUSE_CAPACITY;
    if (!valid(fromSlot) || !valid(toSlot)) return { changed: false, reason: 'invalid-slot' };
    if (fromSlot === toSlot || !this.slots[fromSlot]) return { changed: false, reason: 'invalid-move' };
    [this.slots[fromSlot], this.slots[toSlot]] = [this.slots[toSlot], this.slots[fromSlot]];
    this.notifyChange();
    return { changed: true };
  }
  notifyChange() { this.onChange?.(this.toSaveData(), this.getSlots()); }
  toSaveData() { return this.slots.slice(); }
  destroy() { this.collection = []; this.slots = []; this.onChange = null; }
}
