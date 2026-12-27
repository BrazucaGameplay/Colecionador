import { ITEM_CATALOG, getItemEffects, isUsableItem } from '../../data/items/catalog.js';
import { createElement as element, getAssetUrl as asset } from '../dom.js';

/** Painel oficial do baú, conectado ao inventário persistente do jogo. */
export default class InventoryPanel {
  constructor(game, content) { this.game = game; this.content = content; this.build(); }

  build() {
    this.inventoryList = element('div', 'html-game-ui__inventory-list');
    this.inventoryHeader = element('header', 'html-game-ui__inventory-header');
    this.inventoryTitle = element('h2', 'html-game-ui__inventory-title', 'BAÚ');
    this.inventoryGold = element('div', 'html-game-ui__inventory-gold');
    this.inventoryGoldCoin = element('span', 'html-game-ui__inventory-gold-coin', 'G');
    this.inventoryGoldCoin.setAttribute('aria-hidden', 'true');
    this.inventoryGoldValue = element('span', 'html-game-ui__inventory-gold-value');
    this.inventoryGold.append(this.inventoryGoldCoin, this.inventoryGoldValue);
    this.inventoryGold.setAttribute('aria-label', 'Saldo de Gold');
    this.inventoryEmpty = element('div', 'html-game-ui__inventory-empty', 'Seu inventário está vazio.');
    this.inventoryItems = element('div', 'html-game-ui__inventory-items');
    this.inventoryDetails = element('section', 'html-game-ui__inventory-details');
    this.inventoryDetails.hidden = true;
    this.inventoryRows = new Map();
    this.inventoryDetailItemId = null;
    this.selectedInventoryItemId = null;
    this.inventoryHeader.append(this.inventoryTitle, this.inventoryGold);
    this.inventoryList.append(this.inventoryHeader, this.inventoryEmpty, this.inventoryItems);
    this.content.append(this.inventoryList);
    this.renderInventory();
  }

  renderInventory() {
    if (!this.inventoryList) return;
    const gold = Math.max(0, Number(this.game?.itemInventory?.getGold?.()) || 0);
    const goldText = gold.toLocaleString('pt-BR');
    if (this.inventoryGoldValue.textContent !== goldText) this.inventoryGoldValue.textContent = goldText;
    this.inventoryGold.setAttribute('aria-label', 'Gold: ' + goldText);
    const ownedItems = Object.values(ITEM_CATALOG)
      .map(item => ({ item, quantity: this.game?.itemInventory?.getQuantity(item.id) || 0 }))
      .filter(entry => entry.quantity > 0);
    const ownedIds = new Set(ownedItems.map(({ item }) => item.id));

    for (const [itemId, row] of this.inventoryRows) {
      if (ownedIds.has(itemId)) continue;
      row.remove();
      this.inventoryRows.delete(itemId);
    }
    if (this.selectedInventoryItemId && !ownedIds.has(this.selectedInventoryItemId)) this.selectedInventoryItemId = null;

    for (const { item, quantity } of ownedItems) {
      let row = this.inventoryRows.get(item.id);
      if (!row) {
        row = element('button', 'html-game-ui__inventory-item');
        row.type = 'button';
        const icon = element('span', 'html-game-ui__inventory-item-icon', item.iconAsset ? '' : '📦');
        icon.setAttribute('aria-hidden', 'true');
        if (item.iconAsset) {
          const art = element('img', 'html-game-ui__inventory-item-art');
          art.src = asset(item.iconAsset);
          art.alt = '';
          art.draggable = false;
          icon.append(art);
        }
        const quantityNode = element('span', 'html-game-ui__inventory-item-quantity', String(quantity));
        row.append(icon, quantityNode);
        row.quantityNode = quantityNode;
        row.addEventListener('click', () => {
          this.selectedInventoryItemId = this.selectedInventoryItemId === item.id ? null : item.id;
          this.renderInventory();
        });
        this.inventoryRows.set(item.id, row);
        this.inventoryItems.append(row);
      }
      row.quantityNode.textContent = String(quantity);
      row.setAttribute('aria-label', item.name + ', quantidade ' + quantity);
      const selected = this.selectedInventoryItemId === item.id;
      row.classList.toggle('is-selected', selected);
      row.setAttribute('aria-pressed', String(selected));
    }

    const selectedEntry = ownedItems.find(({ item }) => item.id === this.selectedInventoryItemId);
    this.inventoryEmpty.hidden = ownedItems.length > 0 || gold > 0;
    this.inventoryItems.hidden = ownedItems.length === 0;
    this.inventoryList.classList.toggle('is-detail', Boolean(selectedEntry));
    if (selectedEntry) {
      if (this.inventoryDetails.parentNode !== this.inventoryList) this.inventoryList.append(this.inventoryDetails);
      this.inventoryDetails.hidden = false;
      if (this.inventoryDetailItemId !== selectedEntry.item.id) {
        const description = element('div', 'html-game-ui__inventory-item-description', selectedEntry.item.description);
        this.inventoryDetails.replaceChildren(description);
        this.inventoryUseButton = null;
        this.inventoryUseStatus = null;
        const supportsQuickPotion = isUsableItem(selectedEntry.item);
        if (supportsQuickPotion) {
          const refreshEquipButtons = () => {
            const currentSlots = this.game?.getQuickPotionSlots?.() || [null, null, null];
            this.inventoryEquipButtons.forEach((node, index) => {
              const equipped = currentSlots[index] === selectedEntry.item.id;
              const available = (this.game?.getQuickPotionAvailableQuantity?.(selectedEntry.item.id, index) || 0) > 0;
              node.textContent = equipped ? 'DESEQUIPAR DO ESPAÇO ' + (index + 1)
                : available ? 'EQUIPAR NO ESPAÇO ' + (index + 1) : 'SEM UNIDADE DISPONÍVEL';
              node.disabled = !equipped && !available;
              node.setAttribute('aria-label', equipped
                ? 'Desequipar ' + selectedEntry.item.name + ' do espaço ' + (index + 1)
                : 'Equipar ' + selectedEntry.item.name + ' no espaço ' + (index + 1));
            });
          };
          this.inventoryEquipButtons = [0, 1, 2].map(index => {
            const button = element('button', 'html-game-ui__inventory-use');
            button.type = 'button';
            button.addEventListener('click', () => {
              const currentSlots = this.game?.getQuickPotionSlots?.() || [null, null, null];
              const equipped = currentSlots[index] === selectedEntry.item.id;
              const result = this.game?.setQuickPotionSlot?.(index, equipped ? null : selectedEntry.item.id);
              if (result?.changed) refreshEquipButtons();
            });
            return button;
          });
          refreshEquipButtons();
          this.inventoryDetails.append(...this.inventoryEquipButtons);
        }
        if (isUsableItem(selectedEntry.item)) {
          this.inventoryUseButton = element('button', 'html-game-ui__inventory-use', 'USAR');
          this.inventoryUseButton.type = 'button';
          this.inventoryUseStatus = element('p', 'html-game-ui__inventory-use-status');
          this.inventoryUseStatus.setAttribute('aria-live', 'polite');
          this.inventoryUseButton.addEventListener('click', async () => {
            this.inventoryUseButton.disabled = true;
            const result = await this.game?.useItem?.(selectedEntry.item.id);
            if (result?.changed) this.inventoryUseStatus.textContent = result.restoredTotal > 0
              ? 'Recursos restaurados: +' + result.restoredTotal + (result.activeEffects ? '. Bônus temporário ativado.' : '.')
              : 'Consumível utilizado. Bônus temporário ativado.';
            else if (result?.reason === 'health-full') this.inventoryUseStatus.textContent = 'A vida já está cheia.';
            else if (result?.reason === 'energy-full') this.inventoryUseStatus.textContent = 'A energia já está cheia.';
            else if (result?.reason === 'player-unavailable') this.inventoryUseStatus.textContent = 'Não é possível usar agora.';
            else this.inventoryUseStatus.textContent = 'Não foi possível usar o item.';
            this.renderInventory();
          });
          this.inventoryDetails.append(this.inventoryUseButton, this.inventoryUseStatus);
        }
        this.inventoryDetailItemId = selectedEntry.item.id;
      }
      if (this.inventoryUseButton) this.inventoryUseButton.disabled = selectedEntry.quantity < 1;
    } else {
      this.inventoryDetails.remove();
      this.inventoryDetails.hidden = true;
      this.inventoryDetails.replaceChildren();
      this.inventoryDetailItemId = null;
      this.inventoryUseButton = null;
      this.inventoryUseStatus = null;
      this.inventoryEquipButtons = null;
    }
  }

  refresh() { this.renderInventory(); }

  destroy() {
    this.inventoryRows?.clear();
    this.inventoryList?.remove();
    this.inventoryGold = null;
    this.inventoryList = null;
    this.content = null;
    this.game = null;
  }
}
