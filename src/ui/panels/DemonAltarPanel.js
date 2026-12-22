import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { getDemonCoinValue } from '../../systems/progression/StatueOfferingProgress.js';
import CardGallery from '../cards/CardGallery.js';
import { createElement as element } from '../dom.js';

export default class DemonAltarPanel {
  constructor(game, host) {
    this.game = game; this.host = host; this.selectedIds = new Set(); this.pending = false;
    this.root = element('section', 'html-game-ui__demon-altar');
    this.title = element('h2', 'html-game-ui__demon-altar-title', 'ALTAR DEMONÍACO');
    this.description = element('p', 'html-game-ui__demon-altar-description', 'Selecione cartas disponíveis para convertê-las em Moedas Demoníacas.');
    this.total = element('p', 'html-game-ui__demon-altar-total');
    this.galleryHost = element('div', 'html-game-ui__demon-altar-gallery');
    this.confirm = element('button', 'html-game-ui__demon-altar-confirm', 'SACRIFICAR · 0');
    this.confirm.type = 'button'; this.confirm.addEventListener('click', () => this.confirmSacrifice());
    this.root.append(this.title, this.description, this.total, this.galleryHost, this.confirm); host.append(this.root);
    this.rebuildGallery(); this.refreshTotal();
  }
  getEntries() {
    const stacks = new Map();
    for (const card of this.game?.waifuHouse?.getAvailableCards?.() || []) {
      if (!card?.instanceId || !card?.waifuId) continue;
      const definition = getWaifuDefinition(card.waifuId); if (!definition?.cardAsset) continue;
      const quality = card.quality || 'D', key = JSON.stringify([card.waifuId, quality]);
      const stack = stacks.get(key) || { ...definition, id: key, instanceIds: [], category: 'waifu', quantity: 0, quality, name: definition.name };
      stack.instanceIds.push(card.instanceId); stack.quantity++; stacks.set(key, stack);
    }
    return [...stacks.values()];
  }
  getReward() {
    const byId = new Map((this.game?.waifuHouse?.getAvailableCards?.() || []).map(card => [card.instanceId, card]));
    let total = 0;
    for (const id of this.selectedIds) { const card = byId.get(id), definition = card && getWaifuDefinition(card.waifuId); if (card && definition) total += getDemonCoinValue({ rarity: definition.rarity, quality: card.quality }); }
    return total;
  }
  rebuildGallery() {
    this.gallery?.destroy(); this.galleryHost.replaceChildren();
    this.gallery = new CardGallery(this.galleryHost, { entries: this.getEntries(), category: 'waifus', layout: { minColumnWidth: 68, maxColumns: 3, gap: 10 }, waifuPresentation: 'collection', selectionMode: true, onSelectionChange: ids => { this.selectedIds = new Set(ids); this.refreshTotal(); } });
  }
  refreshTotal() {
    this.total.textContent = 'RECOMPENSA · ' + this.getReward() + ' MOEDAS';
    this.confirm.textContent = 'SACRIFICAR · ' + this.selectedIds.size;
    this.confirm.disabled = this.pending || this.selectedIds.size < 1;
  }
  confirmSacrifice() {
    if (this.pending || !this.selectedIds.size) return;
    this.pending = true; this.refreshTotal();
    const result = this.game?.sacrificeCardsAtDemonAltar?.([...this.selectedIds]); this.pending = false;
    if (result?.changed) { this.selectedIds.clear(); this.description.textContent = result.consumedCount + ' cartas convertidas em ' + result.reward + ' Moedas Demoníacas.'; this.rebuildGallery(); }
    else this.description.textContent = result?.reason === 'save-failed' ? 'Falha ao salvar. Cartas e inventário restaurados.' : 'Não foi possível concluir. Atualize a seleção.';
    this.refreshTotal();
  }
  refresh() { if (!this.root) return; this.rebuildGallery(); this.refreshTotal(); }
  destroy() { this.gallery?.destroy(); this.gallery = null; this.root?.remove(); this.root = null; this.host = null; this.game = null; this.selectedIds.clear(); }
}
