import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import CardGallery from '../cards/CardGallery.js';
import { createElement as element } from '../dom.js';

const REQUIRED_CARDS = 20;

export default class StatueExchangePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.pending = false;
    this.completedThisSession = false;
    this.selectedIds = new Set();

    const definition = getWaifuDefinition('hecathria');
    if (!definition) throw new Error('Hécathria não está cadastrada no catálogo de waifus.');

    this.root = element('div', 'html-game-ui__statue-exchange');
    this.title = element('h2', 'html-game-ui__statue-exchange-title', 'OFERENDA À GUARDIÃ');
    this.reward = element('div', 'html-game-ui__statue-exchange-reward');
    this.rewardCard = createWaifuCardArt({
      card: { ...definition, quality: 'D', intimacyLevel: 1 },
      alt: 'Carta de Hécathria',
      presentation: 'encyclopedia'
    });
    this.reward.append(this.rewardCard.node);

    this.requirement = element('p', 'html-game-ui__statue-exchange-requirement',
      'Escolha 20 cartas da sua coleção para receber Hécathria.');
    this.count = element('p', 'html-game-ui__statue-exchange-count');
    this.galleryHost = element('div', 'html-game-ui__statue-exchange-gallery');
    this.status = element('p', 'html-game-ui__statue-exchange-status',
      'Toque nas cartas que deseja entregar.');

    this.confirm = element('button', 'html-game-ui__statue-exchange-confirm', 'TROCAR 20 CARTAS');
    this.confirm.type = 'button';
    this.confirm.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (this.pending || this.completedThisSession || this.confirm.disabled) return;
      this.pending = true;
      this.refresh();
      const result = this.game?.exchangeCardsForHecathria?.([...this.selectedIds]);
      this.pending = false;
      if (result?.changed) {
        this.completedThisSession = true;
        this.selectedIds.clear();
        this.status.textContent = 'Troca concluída! Hécathria foi adicionada à sua coleção.';
      } else if (result?.reason === 'insufficient-cards' || result?.reason === 'invalid-selection') {
        this.status.textContent = 'Selecione 20 cartas válidas da sua coleção.';
      } else if (result?.reason === 'save-failed') {
        this.status.textContent = 'Não foi possível salvar a troca. Nenhuma carta foi consumida.';
      } else {
        this.status.textContent = 'A troca não está disponível no momento.';
      }
      this.refresh();
    });

    this.root.append(this.title, this.reward, this.requirement, this.count,
      this.galleryHost, this.confirm, this.status);
    this.host.append(this.root);
    this.buildGallery();
    this.refresh();
  }

  buildGallery() {
    const collection = Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
    const entries = collection.flatMap(acquisition => {
      if (!acquisition?.instanceId || !acquisition?.waifuId) return [];
      const definition = getWaifuDefinition(acquisition.waifuId);
      if (!definition?.cardAsset) return [];
      return [{
        ...definition,
        id: acquisition.instanceId,
        name: acquisition.name || definition.name,
        category: 'waifu',
        quality: acquisition.quality || 'D',
        rarityLabel: definition.rarity || 'Comum',
        intimacyLevel: this.game?.waifuIntimacy?.getProgress(acquisition.instanceId)?.level || 1
      }];
    });
    this.gallery = new CardGallery(this.galleryHost, {
      entries,
      category: 'waifus',
      layout: { minColumnWidth: 68, maxColumns: 3, gap: 10 },
      waifuPresentation: 'encyclopedia',
      selectionMode: true,
      selectedIds: [...this.selectedIds],
      selectionLimit: REQUIRED_CARDS,
      onSelectionChange: (ids, meta) => {
        this.selectedIds = new Set(ids);
        if (meta?.limitReached) {
          this.status.textContent = 'O limite é de 20 cartas. Remova uma seleção para escolher outra.';
        } else {
          this.status.textContent = 'Toque nas cartas que deseja entregar.';
        }
        this.refresh();
      }
    });
  }

  refresh() {
    if (!this.root) return;
    const state = this.game?.getStatueExchangeState?.() || {
      requiredCards: REQUIRED_CARDS, availableCards: 0, canExchange: false
    };
    this.count.textContent = 'Selecionadas: ' + this.selectedIds.size + ' / ' + state.requiredCards
      + ' · Disponíveis: ' + state.availableCards;
    this.confirm.disabled = this.pending || this.completedThisSession
      || this.selectedIds.size !== REQUIRED_CARDS || !state.canExchange;
    this.confirm.textContent = this.completedThisSession ? 'TROCA REALIZADA'
      : this.pending ? 'PROCESSANDO...' : 'TROCAR 20 CARTAS';
  }

  destroy() {
    this.gallery?.destroy();
    this.gallery = null;
    this.root?.remove();
    this.root = null;
    this.host = null;
    this.game = null;
    this.rewardCard = null;
    this.confirm = null;
    this.selectedIds.clear();
  }
}
