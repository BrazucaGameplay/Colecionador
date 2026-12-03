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
      'Ofereça cartas da sua coleção para quebrar o selo e libertar a guardiã.');
    this.rewardText = element('p', 'html-game-ui__statue-exchange-reward-text',
      'Recompensa: Hécathria · Qualidade aleatória');
    this.progress = element('p', 'html-game-ui__statue-exchange-progress');

    this.addButton = element('button', 'html-game-ui__statue-exchange-button', 'ADICIONAR CARTAS');
    this.addButton.type = 'button';
    this.addButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (this.pending || this.addButton.disabled) return;
      this.openJail();
    });

    this.status = element('p', 'html-game-ui__statue-exchange-status',
      'Selecione suas cartas e confirme a oferenda na Jaula.');

    this.mainView.append(this.title, this.reward, this.description, this.rewardText,
      this.progress, this.addButton, this.status);

    this.jailView = element('section', 'html-game-ui__statue-exchange-jail');
    this.jailView.hidden = true;
    this.jailTitle = element('h2', 'html-game-ui__statue-exchange-jail-title', 'ESCOLHA AS CARTAS');
    this.jailCount = element('p', 'html-game-ui__statue-exchange-jail-count');
    this.galleryHost = element('div', 'html-game-ui__statue-exchange-gallery');
    this.jailActions = element('div', 'html-game-ui__statue-exchange-jail-actions');
    this.cancelButton = element('button', 'html-game-ui__statue-exchange-button', 'VOLTAR');
    this.cancelButton.type = 'button';
    this.cancelButton.addEventListener('click', () => this.closeJail());
    this.confirmJailButton = element('button', 'html-game-ui__statue-exchange-button is-primary', 'CONFIRMAR OFERENDA');
    this.confirmJailButton.type = 'button';
    this.confirmJailButton.addEventListener('click', () => this.confirmOffering());
    this.jailActions.append(this.cancelButton, this.confirmJailButton);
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
      card: { ...getWaifuDefinition('hecathria'), quality, rarityLabel: 'Lendário', intimacyLevel: 1 },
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
    if (!state || state.completed) return;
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
    this.progress.textContent = 'Selo: ' + state.offeredCount + ' / ' + state.requiredCards;
    this.addButton.disabled = this.pending || state.completed || state.remainingCards <= 0 || state.availableCards <= 0;
    if (state.completed) {
      this.addButton.disabled = true;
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
    this.jailSelectedIds.clear();
  }
}
