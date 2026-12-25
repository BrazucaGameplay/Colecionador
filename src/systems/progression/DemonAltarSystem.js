import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { getDemonAltarReward } from '../../data/economy/demon-altar.js';

/** Regras de seleção e comando autoritativo de sacrifício do Altar Demoníaco. */
export default class DemonAltarSystem {
  constructor({ collectionStore, house, inventory, command = null, canUse = () => false } = {}) {
    this.collectionStore = collectionStore;
    this.house = house;
    this.inventory = inventory;
    this.command = command;
    this.canUse = canUse;
    this.pending = false;
  }

  getAvailableCards() {
    const cards = this.house?.getAvailableCards?.();
    if (!Array.isArray(cards) || !this.collectionStore?.get) return [];
    return cards.filter(card => {
      if (!card?.instanceId || !card?.waifuId) return false;
      const owned = this.collectionStore.get(card.instanceId);
      return owned === card && Boolean(getWaifuDefinition(card.waifuId)?.cardAsset);
    });
  }

  getBalance() { return this.inventory?.getQuantity?.('demon-coin') || 0; }

  getRewardForCard(card) { return getDemonAltarReward(card); }

  getState() {
    const availableCards = this.getAvailableCards().length;
    return {
      availableCards,
      pending: this.pending,
      canSacrifice: this.canUse?.() === true && !this.pending && availableCards > 0
    };
  }

  async sacrifice(instanceIds) {
    if (this.canUse?.() !== true) return { changed: false, reason: 'unavailable' };
    if (this.pending) return { changed: false, reason: 'pending' };
    if (!Array.isArray(instanceIds) || !instanceIds.length || instanceIds.length > 100 ||
        new Set(instanceIds).size !== instanceIds.length ||
        instanceIds.some(id => typeof id !== 'string' || !id)) {
      return { changed: false, reason: 'invalid-selection' };
    }
    if (!this.collectionStore || !this.house || !this.inventory ||
        typeof this.command !== 'function') {
      return { changed: false, reason: 'command-unavailable' };
    }

    const available = new Set(this.getAvailableCards().map(card => card.instanceId));
    if (instanceIds.some(id => !available.has(id))) {
      return { changed: false, reason: 'invalid-selection' };
    }

    this.pending = true;
    try {
      // O servidor valida a propriedade, consome as cartas e credita a moeda
      // na mesma transação. A coleção local só muda após applyProtectedState.
      return await this.command('waifu.sacrifice', { instanceIds: [...instanceIds] });
    } catch (error) {
      console.warn('O servidor não confirmou o sacrifício no Altar Demoníaco.', error);
      return { changed: false, reason: error?.code || 'server-error' };
    } finally {
      this.pending = false;
    }
  }

  destroy() {
    this.collectionStore = null;
    this.house = null;
    this.inventory = null;
    this.command = null;
    this.canUse = null;
    this.pending = false;
  }
}
