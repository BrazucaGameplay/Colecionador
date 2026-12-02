import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import { createElement as element } from '../dom.js';

export default class StatueExchangePanel {
  constructor(game, host) {
    this.game = game; this.host = host; this.pending = false; this.completedThisSession = false;
    const definition = getWaifuDefinition('hecathria');
    if (!definition) throw new Error('Hécathria não está cadastrada no catálogo de waifus.');
    this.root = element('div', 'html-game-ui__statue-exchange');
    this.title = element('h2', 'html-game-ui__statue-exchange-title', 'Oferenda à Guardiã');
    this.reward = element('div', 'html-game-ui__statue-exchange-reward');
    this.card = createWaifuCardArt({ card: { ...definition, quality: 'D', intimacyLevel: 1 }, alt: 'Carta de Hécathria' });
    this.card.node.classList.add('html-game-ui__statue-exchange-card');
    this.reward.append(this.card.node);
    this.requirement = element('p', 'html-game-ui__statue-exchange-requirement', 'Entregue 20 cartas quaisquer da sua coleção.');
    this.count = element('p', 'html-game-ui__statue-exchange-count');
    this.status = element('p', 'html-game-ui__statue-exchange-status', 'A estátua aguarda sua oferenda.');
    this.confirm = element('button', 'html-game-ui__statue-exchange-confirm', 'TROCAR 20 CARTAS');
    this.confirm.type = 'button';
    this.confirm.addEventListener('click', event => {
      event.preventDefault(); event.stopPropagation();
      if (this.pending || this.completedThisSession || this.confirm.disabled) return;
      this.pending = true; this.refresh();
      const result = this.game?.exchangeCardsForHecathria?.();
      this.pending = false;
      if (result?.changed) {
        this.completedThisSession = true;
        this.status.textContent = 'Troca concluída! Hécathria foi adicionada à sua coleção.';
      } else if (result?.reason === 'insufficient-cards') this.status.textContent = 'Você ainda não possui 20 cartas para a troca.';
      else if (result?.reason === 'save-failed') this.status.textContent = 'Não foi possível salvar a troca. Nenhuma carta foi consumida.';
      else this.status.textContent = 'A troca não está disponível no momento.';
      this.refresh();
    });
    this.root.append(this.title, this.reward, this.requirement, this.count, this.confirm, this.status);
    this.host.append(this.root); this.refresh();
  }
  refresh() {
    if (!this.root) return;
    const state = this.game?.getStatueExchangeState?.() || { requiredCards: 20, availableCards: 0, canExchange: false };
    this.count.textContent = 'Cartas disponíveis: ' + state.availableCards + ' / ' + state.requiredCards;
    this.confirm.disabled = this.pending || this.completedThisSession || !state.canExchange;
    this.confirm.textContent = this.completedThisSession ? 'TROCA REALIZADA' : this.pending ? 'PROCESSANDO...' : 'TROCAR 20 CARTAS';
  }
  destroy() { this.root?.remove(); this.root = null; this.host = null; this.game = null; this.card = null; this.confirm = null; }
}
