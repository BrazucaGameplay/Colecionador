import { getItemDefinition } from '../../data/items/catalog.js';

/** Inventário empilhável e persistente por ID de item. */
export default class ItemInventoryManager {
  constructor({ items = {}, onChange = () => {} } = {}) {
    this.items = {};
    this.onChange = onChange;
    for (const [itemId, quantity] of Object.entries(items || {})) {
      if (!getItemDefinition(itemId)) continue;
      const count = Math.max(0, Math.floor(Number(quantity) || 0));
      if (count > 0) this.items[itemId] = count;
    }
  }

  getQuantity(itemId) {
    return this.items[itemId] || 0;
  }

  add(itemId, quantity = 1) {
    if (!getItemDefinition(itemId)) return { changed: false, reason: 'unknown-item' };
    const count = Math.floor(Number(quantity));
    if (!Number.isFinite(count) || count < 1) return { changed: false, reason: 'invalid-quantity' };
    this.items[itemId] = this.getQuantity(itemId) + count;
    this.onChange?.(this.toSaveData());
    return { changed: true, quantity: this.items[itemId] };
  }

  consume(itemId, quantity = 1) {
    if (!getItemDefinition(itemId)) return { changed: false, reason: 'unknown-item' };
    const count = Math.floor(Number(quantity));
    if (!Number.isFinite(count) || count < 1) return { changed: false, reason: 'invalid-quantity' };
    const current = this.getQuantity(itemId);
    if (current < count) return { changed: false, reason: 'insufficient-items' };
    const remaining = current - count;
    if (remaining > 0) this.items[itemId] = remaining;
    else delete this.items[itemId];
    this.onChange?.(this.toSaveData());
    return { changed: true, quantity: remaining };
  }

  toSaveData() {
    return { ...this.items };
  }

  destroy() {
    this.items = {};
    this.onChange = null;
  }
}
