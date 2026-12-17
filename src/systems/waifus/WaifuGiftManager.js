import { getItemDefinition } from '../../data/items/catalog.js';

/** Coordena a entrega de presentes e a concessão de EXP de intimidade. */
export default class WaifuGiftManager {
  constructor({ inventory, intimacy, onItemUsed = () => {} } = {}) {
    this.inventory = inventory || null;
    this.intimacy = intimacy || null;
    this.onItemUsed = onItemUsed;
  }

  giveGift(instanceId, itemId) {
    const item = getItemDefinition(itemId);
    if (!Number.isFinite(item?.giftExperience) || item.giftExperience <= 0) return { changed: false, reason: 'not-a-gift' };
    if (!this.intimacy?.getProgress(instanceId)) return { changed: false, reason: 'not-owned' };
    if (!this.inventory) return { changed: false, reason: 'inventory-unavailable' };

    const consumed = this.inventory.consume(itemId);
    if (!consumed?.changed) return consumed;

    const result = this.intimacy.addIntimacy(instanceId, item.giftExperience);
    if (!result.changed) {
      this.inventory.add(itemId);
      return result;
    }

    this.onItemUsed?.({ itemId, instanceId, experience: item.giftExperience });
    return result;
  }

  destroy() {
    this.inventory = null;
    this.intimacy = null;
    this.onItemUsed = null;
  }
}
