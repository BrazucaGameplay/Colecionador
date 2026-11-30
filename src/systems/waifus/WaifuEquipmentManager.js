/** Gerencia até três cartas equipadas, com no máximo uma instância por espécie. */
export default class WaifuEquipmentManager {
  constructor({ collection = [], equippedIds = [], isEligible = () => true, onChange = () => {} } = {}) {
    this.collection = collection;
    this.equippedIds = Array.isArray(equippedIds) ? equippedIds.slice(0, 3) : [];
    this.isEligible = typeof isEligible === 'function' ? isEligible : () => true;
    this.onChange = onChange;
    this.reconcile();
  }
  setCollection(collection) {
    this.collection = Array.isArray(collection) ? collection : [];
    this.reconcile();
    this.notifyChange();
  }
  reconcile() {
    const owned = new Map(this.collection.map(card => [card.instanceId, card]).filter(([id]) => Boolean(id)));
    const seenIds = new Set();
    const seenSpecies = new Set();
    let changed = false;
    this.equippedIds = this.equippedIds.slice(0, 3).map(id => {
      const card = id ? owned.get(id) : null;
      if (!card || !this.isEligible(id, card) || seenIds.has(id) || !card.waifuId || seenSpecies.has(card.waifuId)) {
        if (id) changed = true;
        return null;
      }
      seenIds.add(id);
      seenSpecies.add(card.waifuId);
      return id;
    });
    while (this.equippedIds.length && !this.equippedIds[this.equippedIds.length - 1]) this.equippedIds.pop();
    return changed;
  }
  notifyChange() {
    this.onChange?.(this.toSaveData(), this.getEquipped());
  }
  getCollection() { return this.collection.slice(); }
  getEquipped() { return this.getEquippedSlots().filter(Boolean); }
  getEquippedSlots() { return this.equippedIds.map(id => id ? this.collection.find(card => card.instanceId === id) || null : null); }
  equip(instanceId, slot = null) {
    const card = this.collection.find(item => item.instanceId === instanceId);
    if (!card) return { changed: false, reason: 'not-owned' };
    if (!this.isEligible(instanceId, card)) return { changed: false, reason: 'not-eligible' };
    if (!card.waifuId) return { changed: false, reason: 'invalid-species' };
    if (this.equippedIds.includes(instanceId)) return { changed: false, reason: 'already-equipped' };
    if (slot !== null && (!Number.isInteger(slot) || slot < 0 || slot > 2)) return { changed: false, reason: 'invalid-slot' };
    if (slot === null) {
      slot = this.equippedIds.findIndex(id => !id);
      if (slot < 0) slot = this.equippedIds.length < 3 ? this.equippedIds.length : -1;
    }
    if (slot < 0) return { changed: false, reason: 'slots-full' };
    const duplicateSpecies = this.getEquippedSlots().some((equipped, index) => index !== slot && equipped?.waifuId === card.waifuId);
    if (duplicateSpecies) return { changed: false, reason: 'species-already-equipped' };
    while (this.equippedIds.length <= slot) this.equippedIds.push(null);
    this.equippedIds[slot] = instanceId;
    this.notifyChange();
    return { changed: true, equipped: this.getEquipped() };
  }
  unequip(slot) {
    if (!Number.isInteger(slot) || slot < 0 || slot > 2 || !this.equippedIds[slot]) return { changed: false };
    this.equippedIds[slot] = null;
    while (this.equippedIds.length && !this.equippedIds[this.equippedIds.length - 1]) this.equippedIds.pop();
    this.notifyChange();
    return { changed: true, equipped: this.getEquipped() };
  }
  toSaveData() { return this.equippedIds.slice(); }
  destroy() { this.collection = []; this.equippedIds = []; this.isEligible = null; this.onChange = null; }
}
