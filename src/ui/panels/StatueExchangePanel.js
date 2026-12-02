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
    this.stagedIds = new Set();
    this.jailSelectedIds = new Set();

    const definition = getWaifuDefinition('hecathria');
    if (!definition) throw new Error('Hécathria não está cadastrada no catálogo de waifus.');

    this.root = element('div', 'html-game-ui__statue-exchange');
    this.mainView = element('div', 'html-game-ui__statue-exchange-main');
    this.title = element('h2', 'html-game-ui__statue-exchange-title', 'QUEBRE O SELO DA ESTÁTUA');
    this.reward = element('div', 'html-game-ui__statue-exchange-reward');
    this.rewardCard = createWaifuCardArt({
      card: { ...definition, rarityLabel: 'Qualidade aleatória' },
      alt: 'Carta de Hécathria',
      presentation: 'encyclopedia'
    });
    this.reward.append(this.rewardCard.node);

    this.description = element('p', 'html-game-ui__statue-exchange-description',
      'Ofereça cartas da sua coleção para quebrar o selo e libertar a guardiã.');
    this.rewardText = element('p', 'html-game-ui__statue-exchange-reward-text',
      'Recompensa: Hécathria · Qualidade aleatória');
    this.progress = element('p', 'html-game-ui__statue-exchange-progress');
    this.staged = element('p', 'html-game-ui__statue-exchange-staged');

    this.addButton = element('button', 'html-game-ui__statue-exchange-button', 'ADICIONAR CARTAS');
    this.addButton.type = 'button';
    this.addButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (this.pending || this.addButton.disabled) return;
      this.openJail();
    });

    this.confirmButton = element('button', 'html-game-ui__statue-exchange-button is-primary', 'CONFIRMAR OFERENDA');
    this.confirmButton.type = 'button';
    this.confirmButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.confirmOffering();
    });

    this.status = element('p', 'html-game-ui__statue-exchange-status',
      'As cartas só serão consumidas depois de confirmar a oferenda.');

    this.mainView.append(this.title, this.reward, this.description, this.rewardText,
      this.progress, this.staged, this.addButton, this.confirmButton, this.status);

    this.jailView = element('section', 'html-game-ui__statue-exchange-jail');
    this.jailView.hidden = true;
    this.jailTitle = element('h2', 'html-game-ui__statue-exchange-jail-title', 'ESCOLHA AS CARTAS');
    this.jailCount = element('p', 'html-game-ui__statue-exchange-jail-count');
    this.galleryHost = element('div', 'html-game-ui__statue-exchange-gallery');
    this.jailActions = element('div', 'html-game-ui__statue-exchange-jail-actions');
    this.cancelButton = element('button', 'html-game-ui__statue-exchange-button', 'VOLTAR');
    this.cancelButton.type = 'button';
    this.cancelButton.addEventListener('click', () => this.closeJail());
    this.addSelectedButton = element('button', 'html-game-ui__statue-exchange-button is-primary', 'ADICIONAR SELECIONADAS');
    this.addSelectedButton.type = 'button';
    this.addSelectedButton.addEventListener('click', () => this.addSelectedCards());
    this.jailActions.append(this.cancelButton, this.addSelectedButton);
    this.jailView.append(this.jailTitle, this.jailCount, this.galleryHost, this.jailActions);

    this.root.append(this.mainView, this.jailView);
    this.host.append(this.root);
    this.refresh();
    const state = this.game?.getStatueExchangeState?.();
    if (state?.completed) {
      const reward = this.game?.waifuCollection?.find(card => card?.sourceInteractionId === 'swamp-wizard-statue' && card?.waifuId === 'hecathria');
      if (reward) this.showRewardQuality(reward.quality);
    }
  }

  showRewardQuality(quality) {
    if (!quality) return;
    this.reward.removeChild(this.rewardCard.node);
    this.rewardCard = createWaifuCardArt({
      card: { ...getWaifuDefinition('hecathria'), quality, intimacyLevel: 1 },
      alt: 'Hécathria · qualidade ' + quality,
      presentation: 'collection'
    });
    this.reward.append(this.rewardCard.node);
    this.rewardText.textContent = 'Recompensa recebida: Hécathria · Qualidade ' + quality;
  }

  getCollectionEntries(excludedIds = new Set()) {
    const collection = Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
    return collection.flatMap(acquisition => {
      if (!acquisition?.instanceId || !acquisition?.waifuId || excludedIds.has(acquisition.instanceId)) return [];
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
  }

  openJail() {
    const state = this.game?.getStatueExchangeState?.();
    if (!state || state.completed || state.remainingCards <= this.stagedIds.size) return;
    this.jailSelectedIds.clear();
    this.jailView.hidden = false;
    this.mainView.hidden = true;
    this.gallery?.destroy();
    this.gallery = new CardGallery(this.galleryHost, {
      entries: this.getCollectionEntries(this.stagedIds),
      category: 'waifus',
      layout: { minColumnWidth: 68, maxColumns: 3, gap: 10 },
      waifuPresentation: 'collection',
      selectionMode: true,
      selectionLimit: state.remainingCards - this.stagedIds.size,
      onSelectionChange: ids => {
        this.jailSelectedIds = new Set(ids);
        this.refreshJailCount();
      }
    });
    this.refreshJailCount();
  }

  refreshJailCount() {
    const state = this.game?.getStatueExchangeState?.() || { remainingCards: 0 };
    const maximum = Math.max(0, state.remainingCards - this.stagedIds.size);
    this.jailCount.textContent = 'Selecionadas: ' + this.jailSelectedIds.size + ' · Ainda pode escolher: ' + maximum;
    this.addSelectedButton.disabled = this.jailSelectedIds.size < 1;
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

  addSelectedCards() {
    const state = this.game?.getStatueExchangeState?.();
    if (!state || this.jailSelectedIds.size < 1) return;
    const room = Math.max(0, state.remainingCards - this.stagedIds.size);
    let added = 0;
    for (const id of this.jailSelectedIds) {
      if (added >= room) break;
      if (this.stagedIds.has(id)) continue;
      this.stagedIds.add(id);
      added += 1;
    }
    this.closeJail();
  }

  confirmOffering() {
    if (this.pending || this.stagedIds.size < 1 || this.confirmButton.disabled) return;
    this.pending = true;
    this.refresh();
    const result = this.game?.offerCardsToStatue?.([...this.stagedIds]);
    this.pending = false;
    if (result?.changed) {
      this.stagedIds.clear();
      if (result.completed && result.acquisition) {
        this.status.textContent = 'O selo foi quebrado! Hécathria foi libertada com qualidade ' + result.acquisition.quality + '.';
        this.showRewardQuality(result.acquisition.quality);
      } else {
        this.status.textContent = 'Oferenda aceita. As cartas foram entregues e o progresso foi salvo.';
      }
    } else if (result?.reason === 'save-failed') {
      this.status.textContent = 'Não foi possível salvar. Nenhuma carta foi consumida.';
    } else if (result?.reason === 'invalid-selection') {
      this.status.textContent = 'A seleção mudou. Abra a jaula e escolha as cartas novamente.';
    } else {
      this.status.textContent = 'A oferenda não está disponível no momento.';
    }
    this.refresh();
  }

  refresh() {
    if (!this.root) return;
    const state = this.game?.getStatueExchangeState?.() || {
      requiredCards: REQUIRED_CARDS, offeredCount: 0, remainingCards: REQUIRED_CARDS,
      availableCards: 0, completed: false
    };
    this.progress.textContent = 'Selo: ' + state.offeredCount + ' / ' + state.requiredCards;
    this.staged.textContent = this.stagedIds.size > 0
      ? 'Preparadas para confirmar: ' + this.stagedIds.size
      : 'Nenhuma carta adicionada.';
    this.addButton.disabled = this.pending || state.completed
      || state.remainingCards <= this.stagedIds.size
      || state.availableCards <= this.stagedIds.size;
    this.confirmButton.disabled = this.pending || state.completed || this.stagedIds.size < 1;
    this.confirmButton.textContent = this.pending ? 'PROCESSANDO...' : 'CONFIRMAR OFERENDA';
    if (state.completed) {
      this.addButton.disabled = true;
      this.confirmButton.disabled = true;
      if (!this.status.textContent.includes('Hécathria')) this.status.textContent = 'O selo já foi quebrado. Hécathria está na sua coleção.';
    }
  }

  destroy() {
    this.gallery?.destroy();
    this.root?.remove();
    this.gallery = null;
    this.root = null;
    this.host = null;
    this.game = null;
    this.rewardCard = null;
    this.stagedIds.clear();
    this.jailSelectedIds.clear();
  }
}
