import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import CardGallery from '../cards/CardGallery.js';
import { createElement as element, getAssetUrl } from '../dom.js';

const REQUIRED_CARDS = 20;

export default class StatueExchangePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.pending = false;
    this.jailSelectedIds = new Set();

    const definition = getWaifuDefinition('hecathria');
    if (!definition) throw new Error('Hécathria não está cadastrada no catálogo de waifus.');

    this.root = element('div', 'html-game-ui__statue-exchange');
    this.mainView = element('div', 'html-game-ui__statue-exchange-main');
    this.title = element('h2', 'html-game-ui__statue-exchange-title', 'QUEBRE O SELO DA ESTÁTUA');
    this.reward = element('div', 'html-game-ui__statue-exchange-reward');
    this.rewardCard = createWaifuCardArt({
      card: { ...definition, rarityLabel: 'Lendário' },
      alt: 'Carta de Hécathria',
      presentation: 'encyclopedia'
    });
    this.reward.append(this.rewardCard.node);

    this.description = element('p', 'html-game-ui__statue-exchange-description',
      'Entregue 20 cartas da coleção e liberte a guardiã.');
    this.progress = element('p', 'html-game-ui__statue-exchange-progress');

    this.addButton = element('button', 'html-game-ui__statue-exchange-button', 'ADICIONAR CARTAS');
    this.addButton.type = 'button';
    this.addButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (this.pending || this.addButton.disabled) return;
      this.openJail();
    });


    this.mainView.append(this.title, this.reward, this.description,
      this.progress, this.addButton);

    this.jailView = element('section', 'html-game-ui__statue-exchange-jail');
    this.jailView.hidden = true;
    this.jailTitle = element('h2', 'html-game-ui__statue-exchange-jail-title', 'JAULA · SELECIONE AS CARTAS');
    this.jailCount = element('p', 'html-game-ui__statue-exchange-jail-count');
    this.galleryHost = element('div', 'html-game-ui__statue-exchange-gallery');
    this.jailActions = element('div', 'html-game-ui__statue-exchange-jail-actions');
    this.cancelButton = this.createActionButton('VOLTAR', 'botao_sem_ornamento_central_300x100.webp', () => this.closeJail());
    this.confirmJailButton = this.createActionButton('CONFIRMAR OFERENDA', 'botao_sem_ornamento_central_400x100.webp', () => this.confirmOffering(), true);
    this.jailActions.append(this.cancelButton, this.confirmJailButton);
    this.jailView.append(this.jailTitle, this.jailCount, this.galleryHost, this.jailActions);

    this.root.append(this.mainView, this.jailView);
    this.host.append(this.root);
    this.refresh();
  }

  createActionButton(label, image, onClick, primary = false) {
    const button = element('button', 'html-game-ui__button html-game-ui__statue-exchange-action' +
      (primary ? ' is-primary' : ''), label);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    const art = element('img');
    art.src = getAssetUrl('assets/ui/buttons/' + image);
    art.alt = '';
    art.draggable = false;
    button.prepend(art);
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      onClick?.();
    });
    return button;
  }

  getCollectionEntries() {
    const collection = Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
    const housedIds = new Set((this.game?.waifuHouse?.getSlots?.() || [])
      .filter(slot => slot?.instanceId)
      .map(slot => slot.instanceId));
    const stacks = new Map();
    for (const acquisition of collection) {
      if (!acquisition?.instanceId || !acquisition?.waifuId || housedIds.has(acquisition.instanceId)) continue;
      const definition = getWaifuDefinition(acquisition.waifuId);
      if (!definition?.cardAsset) continue;
      const intimacyLevel = this.game?.waifuIntimacy?.getProgress(acquisition.instanceId)?.level || 1;
      const quality = acquisition.quality || 'D';
      const key = JSON.stringify([acquisition.waifuId, quality, intimacyLevel]);
      const stack = stacks.get(key) || {
        ...definition,
        id: key,
        instanceIds: [],
        category: 'waifu',
        quantity: 0,
        quality,
        intimacyLevel,
        name: definition.name
      };
      stack.instanceIds.push(acquisition.instanceId);
      stack.quantity += 1;
      stacks.set(key, stack);
    }
    return [...stacks.values()];
  }

  openJail() {
    const state = this.game?.getStatueExchangeState?.();
    if (!state) return;
    this.jailSelectedIds.clear();
    this.jailView.hidden = false;
    this.mainView.hidden = true;
    this.gallery?.destroy();
    this.gallery = new CardGallery(this.galleryHost, {
      entries: this.getCollectionEntries(),
      category: 'waifus',
      layout: { minColumnWidth: 68, maxColumns: 3, gap: 10 },
      waifuPresentation: 'collection',
      selectionMode: true,
      selectionLimit: state.remainingCards,
      onSelectionChange: ids => {
        this.jailSelectedIds = new Set(ids);
        this.refreshJailCount();
      }
    });
    this.refreshJailCount();
  }

  refreshJailCount() {
    const state = this.game?.getStatueExchangeState?.() || { remainingCards: 0 };
    this.jailCount.textContent = 'Selecionadas: ' + this.jailSelectedIds.size + ' · Progresso atual: ' + state.offeredCount + ' / ' + state.requiredCards;
    this.confirmJailButton.disabled = this.pending || this.jailSelectedIds.size < 1;
  }

  closeJail() {
    this.gallery?.destroy();
    this.gallery = null;
    this.galleryHost.replaceChildren();
    this.jailSelectedIds.clear();
    this.jailView.hidden = true;
    this.mainView.hidden = false;
    this.refresh();
  }

  confirmOffering() {
    if (this.pending || this.jailSelectedIds.size < 1 || this.confirmJailButton.disabled) return;
    this.pending = true;
    this.refreshJailCount();
    const result = this.game?.offerCardsToStatue?.([...this.jailSelectedIds]);
    this.pending = false;
    if (result?.changed) {
      this.jailSelectedIds.clear();
      this.closeJail();
      if (result.rewarded && result.acquisition) {
        this.description.textContent = 'Hécathria foi adicionada à coleção.';
      } else {
        this.description.textContent = 'Oferenda registrada. Continue até completar 20 cartas.';
      }
    } else if (result?.reason === 'save-failed') {
      this.description.textContent = 'Não foi possível salvar. Nenhuma carta foi consumida.';
    } else if (result?.reason === 'invalid-selection') {
      this.description.textContent = 'A seleção mudou. Escolha as cartas novamente.';
    } else {
      this.description.textContent = 'A oferenda não está disponível no momento.';
    }
    this.pending = false;
    this.refresh();
    if (!this.jailView.hidden) this.refreshJailCount();
  }

  refresh() {
    if (!this.root) return;
    const state = this.game?.getStatueExchangeState?.() || {
      requiredCards: REQUIRED_CARDS, offeredCount: 0, remainingCards: REQUIRED_CARDS,
      availableCards: 0, completed: false
    };
    this.progress.textContent = 'CARTAS OFERTADAS  ·  ' + state.offeredCount + ' / ' + state.requiredCards;
    this.addButton.disabled = this.pending || state.remainingCards <= 0 || state.availableCards <= 0;
  }

  destroy() {
    this.gallery?.destroy();
    this.root?.remove();
    this.gallery = null;
    this.root = null;
    this.host = null;
    this.game = null;
    this.rewardCard = null;
    this.jailSelectedIds.clear();
  }
}
