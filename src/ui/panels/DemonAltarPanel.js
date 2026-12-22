import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { getDemonCoinValue } from '../../systems/progression/StatueOfferingProgress.js';
import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import { createElement as element } from '../dom.js';

export default class DemonAltarPanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.selectedIds = new Set();
    this.pending = false;

    this.root = element('section', 'html-game-ui__demon-altar');
    this.header = element('header', 'html-game-ui__demon-altar-header');
    this.title = element('h2', 'html-game-ui__demon-altar-title', 'ALTAR DEMONÍACO');
    this.balance = element('div', 'html-game-ui__demon-altar-balance');
    this.balanceLabel = element('span', 'html-game-ui__demon-altar-balance-label', 'SALDO');
    this.balanceValue = element('strong', 'html-game-ui__demon-altar-balance-value', '0');
    this.balance.append(this.balanceLabel, this.balanceValue);
    this.header.append(this.title, this.balance);

    this.instructions = element('p', 'html-game-ui__demon-altar-instructions', 'Toque nas cartas que deseja oferecer.');
    this.selectionCount = element('p', 'html-game-ui__demon-altar-selection-count', '0 cartas selecionadas');
    this.gallery = element('div', 'html-game-ui__demon-altar-gallery');

    this.footer = element('footer', 'html-game-ui__demon-altar-footer');
    this.rewardBlock = element('div', 'html-game-ui__demon-altar-reward');
    this.rewardLabel = element('span', 'html-game-ui__demon-altar-reward-label', 'VOCÊ RECEBERÁ');
    this.rewardValue = element('strong', 'html-game-ui__demon-altar-reward-value', '0 moedas');
    this.rewardBlock.append(this.rewardLabel, this.rewardValue);
    this.confirm = element('button', 'html-game-ui__demon-altar-confirm', 'CONFIRMAR SACRIFÍCIO');
    this.confirm.type = 'button';
    this.confirm.addEventListener('click', () => this.confirmSacrifice());
    this.footer.append(this.rewardBlock, this.confirm);

    this.root.append(this.header, this.instructions, this.selectionCount, this.gallery, this.footer);
    host.append(this.root);
    this.render();
  }

  getAvailableCards() {
    return (this.game?.waifuHouse?.getAvailableCards?.() || [])
      .filter(card => card?.instanceId && card?.waifuId)
      .map(card => {
        const definition = getWaifuDefinition(card.waifuId);
        if (!definition?.cardAsset) return null;
        return {
          ...card,
          definition,
          reward: getDemonCoinValue({ rarity: definition.rarity, quality: card.quality })
        };
      })
      .filter(Boolean);
  }

  getSelectedReward(cards) {
    const byId = new Map(cards.map(card => [card.instanceId, card]));
    let total = 0;
    for (const id of this.selectedIds) total += byId.get(id)?.reward || 0;
    return total;
  }

  render() {
    if (!this.root) return;
    const cards = this.getAvailableCards();
    const availableIds = new Set(cards.map(card => card.instanceId));
    for (const id of this.selectedIds) if (!availableIds.has(id)) this.selectedIds.delete(id);

    const balance = this.game?.itemInventory?.getQuantity?.('demon-coin') || 0;
    this.balanceValue.textContent = balance.toLocaleString('pt-BR');
    this.balance.setAttribute('aria-label', 'Saldo de Moedas Demoníacas: ' + this.balanceValue.textContent);

    const count = this.selectedIds.size;
    this.selectionCount.textContent = count + (count === 1 ? ' carta selecionada' : ' cartas selecionadas');
    this.gallery.replaceChildren();

    for (const card of cards) {
      const selected = this.selectedIds.has(card.instanceId);
      const tile = element('button', 'html-game-ui__demon-altar-card' + (selected ? ' is-selected' : ''));
      tile.type = 'button';
      tile.setAttribute('aria-pressed', String(selected));
      tile.setAttribute('aria-label', (card.definition.name || 'Waifu') + ': ' + card.reward + ' Moedas Demoníacas');

      const art = createWaifuCardArt({
        card: { ...card.definition, ...card },
        alt: card.definition.name || 'Carta de waifu'
      });
      const artHost = element('span', 'html-game-ui__demon-altar-card-art');
      artHost.append(art.node);

      const reward = element('span', 'html-game-ui__demon-altar-card-reward', '+' + card.reward + ' moedas');
      const state = element('span', 'html-game-ui__demon-altar-card-state', selected ? 'SELECIONADA' : 'TOQUE PARA SELECIONAR');
      tile.append(artHost, reward, state);
      tile.addEventListener('click', () => {
        if (this.pending) return;
        if (this.selectedIds.has(card.instanceId)) this.selectedIds.delete(card.instanceId);
        else this.selectedIds.add(card.instanceId);
        this.render();
      });
      this.gallery.append(tile);
    }

    if (!cards.length) {
      this.gallery.append(element('p', 'html-game-ui__demon-altar-empty', 'Nenhuma carta disponível para sacrifício.'));
    }

    const reward = this.getSelectedReward(cards);
    this.rewardValue.textContent = reward.toLocaleString('pt-BR') + (reward === 1 ? ' moeda' : ' moedas');
    this.confirm.textContent = this.pending ? 'PROCESSANDO...' : 'CONFIRMAR SACRIFÍCIO';
    this.confirm.disabled = this.pending || count === 0;
  }

  confirmSacrifice() {
    if (this.pending || !this.selectedIds.size) return;
    this.pending = true;
    this.render();
    const result = this.game?.sacrificeCardsAtDemonAltar?.([...this.selectedIds]);
    this.pending = false;

    if (result?.changed) {
      this.selectedIds.clear();
      this.instructions.textContent = result.consumedCount + ' cartas convertidas em ' + result.reward + ' Moedas Demoníacas.';
    } else {
      this.instructions.textContent = result?.reason === 'save-failed'
        ? 'Falha ao salvar. As cartas e o saldo foram restaurados.'
        : 'Não foi possível concluir. Atualize a seleção e tente novamente.';
    }
    this.render();
  }

  refresh() { this.render(); }

  destroy() {
    this.root?.remove();
    this.root = null;
    this.host = null;
    this.game = null;
    this.selectedIds.clear();
  }
}
