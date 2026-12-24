import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import { createElement as element, getAssetUrl } from '../dom.js';

const HECATHRIA_PRICE = 1000;

export default class StatueExchangePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.pending = false;
    const definition = getWaifuDefinition('hecathria');
    if (!definition) throw new Error('Hécathria não está cadastrada no catálogo de waifus.');

    this.root = element('section', 'html-game-ui__statue-exchange');
    this.header = element('header', 'html-game-ui__statue-exchange-header');
    this.title = element('h2', 'html-game-ui__statue-exchange-title', 'ESTÁTUA DE HÉCATHRIA');
    this.subtitle = element('p', 'html-game-ui__statue-exchange-subtitle', 'AQUISIÇÃO DA CARTA');
    this.header.append(this.title, this.subtitle);
    this.cardStage = element('div', 'html-game-ui__statue-exchange-card-stage');
    this.rewardCard = createWaifuCardArt({
      card: { ...definition, rarityLabel: 'Lendário' },
      alt: 'Carta de Hécathria',
      presentation: 'encyclopedia'
    });
    this.cardStage.append(this.rewardCard.node);

    this.offer = element('div', 'html-game-ui__statue-exchange-offer');
    this.priceLabel = element('div', 'html-game-ui__statue-exchange-price-label', 'PREÇO');
    this.price = element('div', 'html-game-ui__statue-exchange-price');
    this.coinIcon = element('img', 'html-game-ui__statue-exchange-coin');
    this.coinIcon.src = getAssetUrl('assets/items/moeda-demoniaca.webp');
    this.coinIcon.alt = '';
    this.coinIcon.draggable = false;
    this.priceAmount = element('strong', 'html-game-ui__statue-exchange-price-amount', '1.000');
    this.price.append(this.coinIcon, this.priceAmount);
    this.balance = element('p', 'html-game-ui__statue-exchange-balance');
    this.status = element('p', 'html-game-ui__statue-exchange-status');
    this.offer.append(this.priceLabel, this.price, this.balance, this.status);

    this.purchaseButton = element('button', 'html-game-ui__statue-exchange-purchase', 'ADQUIRIR HÉCATHRIA');
    this.purchaseButton.type = 'button';
    this.purchaseButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.purchase();
    });
    this.root.append(this.header, this.cardStage, this.offer, this.purchaseButton);
    this.host.append(this.root);
    this.refresh();
  }

  async purchase() {
    if (this.pending || this.purchaseButton.disabled) return;
    this.pending = true;
    this.refresh();
    const result = await this.game?.purchaseHecathriaFromStatue?.();
    this.pending = false;
    if (result?.changed) this.status.textContent = 'CARTA ADQUIRIDA';
    else if (result?.reason === 'INSUFFICIENT_ITEMS' || result?.reason === 'insufficient-demon-coins') this.status.textContent = 'MOEDAS DEMONÍACAS INSUFICIENTES';
    else if (result?.reason === 'save-failed' || result?.reason === 'rollback-failed') this.status.textContent = 'FALHA AO SALVAR · COMPRA NÃO CONFIRMADA';
    else this.status.textContent = 'COMPRA INDISPONÍVEL';
    this.refresh();
  }

  refresh() {
    if (!this.root) return;
    const state = this.game?.getStatueExchangeState?.() || {
      price: HECATHRIA_PRICE, balance: 0, pending: false, canPurchase: false
    };
    const balance = Number(state.balance || 0);
    this.balance.textContent = 'SALDO  ·  ' + balance.toLocaleString('pt-BR') + ' MOEDAS DEMONÍACAS';
    if (balance < state.price) this.status.textContent = 'FALTAM ' + (state.price - balance).toLocaleString('pt-BR') + ' MOEDAS DEMONÍACAS';
    else if (this.status.textContent.startsWith('FALTAM ')) this.status.textContent = '';
    this.purchaseButton.disabled = this.pending || state.pending || !state.canPurchase;
  }

  destroy() {
    this.root?.remove();
    this.root = null;
    this.host = null;
    this.game = null;
    this.rewardCard = null;
  }
}
