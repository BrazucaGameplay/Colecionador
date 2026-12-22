import { getWaifuDefinition } from '../../data/waifus/catalog.js';

const RARITY_VALUE = Object.freeze({ Comum: 0, Incomum: 1, Raro: 2, Épico: 3, Lendário: 4 });
const QUALITY_VALUE = Object.freeze({
  D: 0, C: 1, B: 2, A: 3, S: 4,
  Plebeia: 0, Nobre: 1, Dama: 2, Princesa: 3, Rainha: 4
});

/** Regras e transação de sacrifício do Altar Demoníaco. */
export default class DemonAltarSystem {
  constructor({ collectionStore, house, inventory, canUse = () => false, save = () => false } = {}) {
    this.collectionStore = collectionStore;
    this.house = house;
    this.inventory = inventory;
    this.canUse = canUse;
    this.save = save;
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

  getRewardForCard(card) {
    const definition = getWaifuDefinition(card?.waifuId);
    if (!definition?.cardAsset) return 0;
    const rarity = RARITY_VALUE[definition.rarity] ?? 0;
    const quality = QUALITY_VALUE[card.quality || 'D'] ?? 0;
    return 1 + rarity + quality;
  }

  getState() {
    const availableCards = this.getAvailableCards().length;
    return {
      availableCards,
      pending: this.pending,
      canSacrifice: this.canUse?.() === true && !this.pending && availableCards > 0
    };
  }

  sacrifice(instanceIds) {
    if (this.canUse?.() !== true) return { changed: false, reason: 'unavailable' };
    if (this.pending) return { changed: false, reason: 'pending' };
    if (!Array.isArray(instanceIds) || !instanceIds.length ||
        new Set(instanceIds).size !== instanceIds.length ||
        instanceIds.some(id => typeof id !== 'string' || !id)) {
      return { changed: false, reason: 'invalid-selection' };
    }
    if (!this.collectionStore || !this.house || !this.inventory ||
        typeof this.save !== 'function') {
      return { changed: false, reason: 'save-unavailable' };
    }

    const available = new Map(this.getAvailableCards().map(card => [card.instanceId, card]));
    const selected = instanceIds.map(id => available.get(id));
    if (selected.some(card => !card)) return { changed: false, reason: 'invalid-selection' };

    const reward = selected.reduce((total, card) => total + this.getRewardForCard(card), 0);
    const balance = this.inventory.getQuantity('demon-coin');
    if (!Number.isSafeInteger(reward) || reward < 1 ||
        !Number.isSafeInteger(balance + reward)) {
      return { changed: false, reason: 'quantity-overflow' };
    }

    this.pending = true;
    let removedRecords = null;
    let failureReason = 'processing-failed';
    const balanceBefore = balance;
    try {
      const removal = this.collectionStore.removeMany(instanceIds);
      if (!removal.changed) {
        failureReason = removal.reason || 'collection-changed';
        throw new Error(failureReason);
      }
      removedRecords = removal.records;

      const credit = this.inventory.add('demon-coin', reward);
      if (!credit.changed) {
        failureReason = credit.reason || 'inventory-update-failed';
        throw new Error(failureReason);
      }

      const saveResult = this.save();
      if (saveResult !== true && saveResult?.saved !== true) {
        failureReason = saveResult?.reason || 'save-failed';
        throw new Error(failureReason);
      }

      return {
        changed: true,
        consumedCount: selected.length,
        reward,
        balance: this.inventory.getQuantity('demon-coin')
      };
    } catch (error) {
      let rollbackComplete = true;
      if (removedRecords) {
        const restored = this.collectionStore.restoreMany(removedRecords);
        rollbackComplete = rollbackComplete && restored.changed;
      }
      try {
        const currentBalance = this.inventory.getQuantity('demon-coin');
        if (currentBalance > balanceBefore) {
          const debit = this.inventory.consume('demon-coin', currentBalance - balanceBefore);
          rollbackComplete = rollbackComplete && debit.changed;
        } else if (currentBalance !== balanceBefore) {
          rollbackComplete = false;
        }
      } catch (rollbackError) {
        rollbackComplete = false;
        console.warn('Falha ao restaurar o saldo do Altar Demoníaco.', rollbackError);
      }
      try {
        this.save();
      } catch (rollbackError) {
        console.warn('Falha ao persistir a reversão do Altar Demoníaco.', rollbackError);
      }
      console.warn('O Altar Demoníaco não concluiu a transação.', error);
      return {
        changed: false,
        reason: rollbackComplete ? failureReason : 'rollback-failed'
      };
    } finally {
      this.pending = false;
    }
  }

  destroy() {
    this.collectionStore = null;
    this.house = null;
    this.inventory = null;
    this.canUse = null;
    this.save = null;
    this.pending = false;
  }
}
