import CardGallery from './cards/CardGallery.js';
import { createPanelFrame } from './frames/PanelFrame.js';
import { STAT_UPGRADES } from '../entities/Player.js';
import { DERIVED_STAT_LABELS, PLAYER_ATTRIBUTES } from '../data/player/PlayerAttributeConfig.js';
import { WAIFU_CATALOG } from '../data/waifus/catalog.js';
import { aggregatePassiveAbilities } from '../systems/abilities/PassiveModifierAggregator.js';
import { getIntimacyCategory, getIntimacyEffectValue, INTIMACY_SCALING, scaleIntimacyEffect } from '../systems/abilities/IntimacyScaling.js';
import { scaleAbilityEffects, scaleLegacyAbilityValues } from '../systems/abilities/AbilityScaling.js';
import { buildActiveAbilityDescription, buildPassiveAbilityDescription } from '../data/waifus/DescriptionBuilder.js';
import { createWaifuCardArt } from '../rendering/cards/WaifuCardLayers.js';
import { ITEM_CATALOG } from '../data/items/catalog.js';
import { createElement as element, getAssetUrl as asset } from './dom.js';
import { getPanelDefinition } from './core/PanelRegistry.js';
import IslandSelectionPanel from './panels/IslandSelectionPanel.js';
import StatueExchangePanel from './panels/StatueExchangePanel.js';
import DemonAltarPanel from './panels/DemonAltarPanel.js';
import IntimacyProgressionInfoPanel from './panels/IntimacyProgressionInfoPanel.js';
import WaifuCardDetailsPanel from './panels/WaifuCardDetailsPanel.js';
import InventoryPanel from './panels/InventoryPanel.js';
import ShopPanel from './panels/ShopPanel.js';
import WardrobePanel from './panels/WardrobePanel.js';
import SupportPanel from './panels/SupportPanel.js';
import MailboxPanel from './panels/MailboxPanel.js';
import QuestDialoguePanel from './panels/QuestDialoguePanel.js';
import AlbumPanel from './panels/AlbumPanel.js';
import AchievementsPanel from './panels/AchievementsPanel.js';

const WAIFU_CARD_ASSETS = Object.freeze(Object.fromEntries(WAIFU_CATALOG.map(card => [card.id, card.cardAsset])));
function formatCompactExperience(value) {
  const amount = Math.max(0, Number(value) || 0);
  const units = [
    [1e33, 'Dc'], [1e30, 'No'], [1e27, 'Oc'], [1e24, 'Sp'],
    [1e21, 'Sx'], [1e18, 'Qi'], [1e15, 'Qa'], [1e12, 'T'],
    [1e9, 'B'], [1e6, 'M'], [1e3, 'K']
  ];
  const unit = units.find(([threshold]) => amount >= threshold);
  if (!unit) return Math.round(amount).toLocaleString('pt-BR');
  return (amount / unit[0]).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + unit[1];
}

const INFO = Object.freeze({
  bestiary: ['BESTIÁRIO', 'Registros ainda não conectados', 'O catálogo de espécies será preenchido quando os encontros e as derrotas forem integrados ao sistema de bestiário.'],
  waifus: ['WAIFUS', 'Sistema de vínculos pendente', 'Este painel aguarda a integração dos cards, dos vínculos, dos presentes e das habilidades. Nenhum personagem ou bônus fictício será criado.'],
  house: ['CASA', 'Sistema ainda não implementado', 'A casa aguarda os sistemas de construção, melhorias e armazenamento. Abrir este painel não consome recursos nem altera o mundo.']
});

function imageButton(label, background, onClick, className = '') {
  const button = element('button', 'html-game-ui__button ' + className);
  button.type = 'button';
  if (background) {
    const img = element('img');
    img.src = background;
    img.alt = '';
    img.draggable = false;
    button.append(img);
  }
  const caption = element('span', '', label);
  button.append(caption);
  button.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    onClick?.();
  });
  return button;
}

export default class HtmlPanel {
  constructor(owner, key, skin, { waifuSlot = null, page = 0, waifuCard = null } = {}) {
    this.owner = owner;
    this.game = owner.gameScene;
    this.key = key;
    this.waifuSlot = waifuSlot;
    this.page = page;
    this.waifuCard = waifuCard;
    this.selectedHouseGiftId = null;
    this.selectedHouseGiftQuantity = 1;
    this.houseGiftPending = false;
    this.definition = getPanelDefinition(key);
    const frame = createPanelFrame({
      key,
      definition: this.definition,
      onClose: () => owner.closePanel(),
      onBack: () => this.handleBack(),
      showBack: Boolean(this.definition.backable || (key === 'waifus' && waifuSlot !== null))
    });
    this.node = frame.node;
    this.closeButton = frame.closeButton;
    this.backButton = frame.backButton;
    this.content = frame.content;
    if (key === 'profile') this.buildProfile(skin);
    else if (key === 'audio-settings') this.buildAudioSettings();
    else if (key === 'wardrobe') this.wardrobePanel = new WardrobePanel(this.game, this.content);
    else if (key === 'menu') this.buildMenu();
    else if (key === 'support') this.supportPanel = new SupportPanel(this.content);
    else if (key === 'mailbox') this.mailboxPanel = new MailboxPanel(this.content, this.game);
    else if (key === 'album') this.albumPanel = new AlbumPanel(this.game, this.content);
    else if (key === 'achievements') this.achievementsPanel = new AchievementsPanel(this.game, this.content);
    else if (key === 'legal') this.buildLegalInformation();
    else if (key === 'ranking') this.buildRanking();
    else if (key === 'hud-settings') this.buildHudSettings();
    else if (key === 'islands') this.buildIslandSelection();
    else if (key === 'house') this.buildHouse();
    else if (key === 'inventory') this.inventoryPanel = new InventoryPanel(this.game, this.content);
    else if (key === 'shop') this.shopPanel = new ShopPanel(this.game, this.content);
    else if (key === 'waifu-card-details') this.buildWaifuCardDetails();
    else if (key === 'statue-exchange') this.buildStatueExchange();
    else if (key === 'demon-altar') this.demonAltarPanel = new DemonAltarPanel(this.game?.demonAltarSystem, this.content, () => owner.closePanel());
    else if (key === 'quest-dialogue') this.questDialoguePanel = new QuestDialoguePanel(this.game, this.content);
    else this.buildInfo();
    this.updateBackButton();
    if (key === 'profile') this.bindProfileSwipe();
  }

  addText(parent, className, text) {
    const node = element('div', className, text);
    parent.append(node);
    return node;
  }

  buildMenu() {
    const layout = element('div', 'html-game-ui__menu-layout');
    layout.append(element('div', 'html-game-ui__menu-title', 'MENU'));
    const grid = element('div', 'html-game-ui__menu-grid');
    const option = (label, glyph, onClick, className = '') => {
      const button = imageButton(label, null, onClick, 'html-game-ui__menu-option ' + className);
      const caption = button.querySelector('span');
      caption.classList.add('html-game-ui__menu-label');
      button.insertBefore(element('span', 'html-game-ui__menu-icon', glyph), caption);
      return button;
    };

    grid.append(option('VESTIÁRIO', '♜', () => this.owner.openPanel('wardrobe')));
    grid.append(option('RANKING', '♛', () => this.owner.openPanel('ranking')));
    grid.append(option('CORREIO', '✉', () => this.owner.openPanel('mailbox')));
    grid.append(option('ÁLBUM', '▧', () => this.owner.openPanel('album')));
    grid.append(option('CONQUISTAS', '✦', () => this.owner.openPanel('achievements')));

    grid.append(option('ÁUDIO', '♫', () => this.owner.openPanel('audio-settings')));
    const target = this.owner.scene.scene.get('Game')?.performanceMonitor;
    const monitor = option(target?.enabled ? 'FPS ON' : 'FPS', '▣', () => {
      const enabled = !Boolean(target?.enabled);
      target?.setEnabled(enabled);
      monitor.setAttribute('aria-pressed', String(enabled));
      monitor.querySelector('.html-game-ui__menu-label').textContent = enabled ? 'FPS ON' : 'FPS';
    });
    monitor.setAttribute('aria-pressed', String(Boolean(target?.enabled)));
    grid.append(monitor);

    grid.append(option('CONFIGURAÇÕES DE HUD', '⚙', () => this.owner.openPanel('hud-settings'), 'html-game-ui__menu-option--hud'));
    grid.append(option('INFORMAÇÕES LEGAIS', '§', () => this.owner.openPanel('legal'), 'html-game-ui__menu-option--legal'));
    layout.append(grid);
    this.content.append(layout);
  }

  buildLegalInformation() {
    const container = element('div', 'html-game-ui__legal-content');
    container.append(element('div', 'html-game-ui__legal-title', 'INFORMAÇÕES LEGAIS'));
    const sections = [
      ['Privacidade', 'O jogo utiliza o Google e o Firebase para autenticação e identificação da conta, e serviços de hospedagem para salvar o progresso. O Playgama fornece os anúncios exibidos no jogo e pode tratar dados técnicos conforme suas próprias regras de privacidade. Não solicitamos dados pessoais além do necessário para oferecer essas funções.'],
      ['Termos de uso', 'Use sua conta de forma legítima. Não tente explorar falhas, interferir no serviço ou prejudicar outros jogadores. Progresso, moedas e itens virtuais servem apenas para uso dentro do jogo, não têm valor em dinheiro e não podem ser convertidos em pagamento. O jogo pode receber atualizações e alterações.'],
      ['Licenças e créditos', 'Harem Paradise e seus conteúdos próprios são protegidos por direitos autorais. Bibliotecas, serviços e materiais de terceiros permanecem sujeitos às respectivas licenças e condições de uso. A utilização de conteúdo de terceiros não transfere sua propriedade ao jogo.'],
      ['Exclusão de dados', 'Para solicitar a exclusão da conta e dos dados associados, envie um e-mail para gambiarraworks@gmail.com usando o endereço vinculado à conta, quando aplicável. Informe que deseja excluir seus dados e o identificador da conta, se souber.']
    ];
    for (const [title, description] of sections) {
      const section = element('section', 'html-game-ui__legal-section');
      section.append(element('h2', 'html-game-ui__legal-heading', title));
      section.append(element('p', 'html-game-ui__legal-text', description));
      container.append(section);
    }
    container.append(element('p', 'html-game-ui__legal-updated', 'Contato: gambiarraworks@gmail.com'));
    this.content.append(container);
  }

  buildHudSettings() {
    const settings = element('div', 'html-game-ui__hud-settings');
    settings.append(element('div', 'html-game-ui__hud-settings-title', 'CONFIGURAÇÕES DE HUD'));
    const status = element('div', 'html-game-ui__hud-settings-status', 'POSIÇÕES PERSONALIZADAS ATIVAS');
    const reset = imageButton('RESTAURAR LAYOUT INICIAL', null, () => {
      const persisted = this.owner.resetHudPositions();
      status.textContent = persisted ? 'LAYOUT INICIAL RESTAURADO' : 'RESTAURADO NESTA SESSÃO';
    }, 'html-game-ui__hud-settings-reset');
    settings.append(reset, status);
    this.content.append(settings);
  }


  buildIslandSelection() {
    this.islandSelectionPanel = new IslandSelectionPanel(this.game, this.content, {
      onSelect: (islandId, accessMethod) => {
        if (islandId === this.game?.activeIslandId) { this.owner.closePanel(); return true; }
        return this.game?.worldTransition?.travelTo(islandId, { accessMethod }) ?? false;
      }
    });
  }

  buildStatueExchange() {
    this.statueExchangePanel = new StatueExchangePanel(this.game, this.content);
  }

  buildWaifuCardDetails() {
    if (!this.waifuCard?.instanceId || !this.waifuCard?.cardAsset) {
      this.addText(this.content, 'html-game-ui__info-description', 'Não foi possível carregar os dados desta carta.');
      return;
    }
    this.waifuCardDetailsPanel = new WaifuCardDetailsPanel(this.content, this.waifuCard);
  }

  buildAudioSettings() {
    const manager = this.game?.audioManager;
    const settings = manager?.settings;
    const values = settings?.getSnapshot?.() || { master: 0.8, music: 0.55, effects: 0.85, ui: 0.7, muted: false };
    const container = element('div', 'html-game-ui__audio-settings');
    container.append(element('div', 'html-game-ui__audio-title', 'ÁUDIO'));
    const channels = [['master', 'VOLUME GERAL'], ['music', 'MÚSICA'], ['effects', 'EFEITOS SONOROS'], ['ui', 'INTERFACE']];
    for (const [key, label] of channels) {
      const row = element('label', 'html-game-ui__audio-row');
      const heading = element('span', 'html-game-ui__audio-heading', label);
      const value = element('span', 'html-game-ui__audio-value', Math.round(values[key] * 100) + '%');
      const range = element('input', 'html-game-ui__audio-range');
      range.type = 'range'; range.min = '0'; range.max = '100'; range.step = '5';
      range.value = String(Math.round(values[key] * 100));
      range.setAttribute('aria-label', label);
      range.addEventListener('input', () => {
        settings?.set(key, Number(range.value) / 100);
        value.textContent = range.value + '%';
      });
      row.append(heading, value, range);
      container.append(row);
    }
    const mute = imageButton(values.muted ? 'ATIVAR ÁUDIO' : 'SILENCIAR ÁUDIO', null, () => {
      const next = !Boolean(settings?.get('muted'));
      settings?.set('muted', next);
      mute.querySelector('span').textContent = next ? 'ATIVAR ÁUDIO' : 'SILENCIAR ÁUDIO';
      mute.setAttribute('aria-pressed', String(next));
    }, 'html-game-ui__audio-mute');
    mute.setAttribute('aria-pressed', String(Boolean(values.muted)));
    container.append(mute);
    this.content.append(container);
  }

  buildInfo() {
    if (this.key === 'waifus') {
      this.waifuGalleryHost = element('div', 'html-game-ui__card-gallery-host');
      this.content.append(this.waifuGalleryHost);
      if (this.waifuSlot !== null) this.buildWaifuSelection();
      else {
        this.cardGallery = new CardGallery(this.waifuGalleryHost, {
          entries: [], category: 'waifus', layout: this.definition.grid,
          onCardActivate: entry => this.openWaifuCardDetails(entry)
        });
        this.renderWaifuCollection();
      }
      return;
    }
    if (this.key === 'bestiary') {
      if (this.waifuSlot !== null) {
        this.cardGalleryHost = element('div', 'html-game-ui__card-gallery-host');
        this.content.append(this.cardGalleryHost);
        this.buildWaifuSelection();
      } else {
        this.bestiaryMode = 'categories';
        this.buildBestiaryCategories();
      }
      return;
    }
    const [title, status, description] = INFO[this.key] || INFO.bestiary;
    this.addText(this.content, 'html-game-ui__info-title', title);
    this.addText(this.content, 'html-game-ui__info-status', status);
    this.addText(this.content, 'html-game-ui__info-description', description);
  }

  buildBestiaryCategories() {
    this.cardGallery?.destroy();
    this.cardGallery = null;
    this.cardGalleryHost?.remove();
    this.cardGalleryHost = null;
    this.bestiaryCategories = element('div', 'html-game-ui__bestiary-categories');
    const options = [
      ['Monstros', 'monsters', 'html-game-ui__bestiary-monsters', 'assets/cards/monsters/slime/slime.webp', 'html-game-ui__bestiary-art--monsters'],
      ['Boss', 'bosses', 'html-game-ui__bestiary-bosses', 'assets/cards/bosses/gigante_de_gelo_anciao.webp', 'html-game-ui__bestiary-art--bosses'],
      ['Waifus', 'waifus', 'html-game-ui__bestiary-waifus', 'assets/cards/waifus/Hécathria.webp', 'html-game-ui__bestiary-art--waifus']
    ];
    for (const [label, category, className, artPath, artClass] of options) {
      const choice = imageButton(label, null, () => this.openBestiaryCategory(category), className);
      choice.setAttribute('aria-label', 'Abrir categoria ' + label);
      const art = element('img', 'html-game-ui__bestiary-category-art ' + artClass);
      art.src = asset(artPath);
      art.alt = '';
      art.draggable = false;
      const caption = choice.querySelector('span');
      choice.insertBefore(art, caption);
      this.bestiaryCategories.append(choice);
    }
    this.content.append(this.bestiaryCategories);
    this.updateBackButton();
  }

  openBestiaryCategory(category) {
    this.bestiaryMode = category;
    this.bestiaryCategories?.remove();
    this.bestiaryCategories = null;
    this.cardGalleryHost = element('div', 'html-game-ui__card-gallery-host');
    this.cardGalleryHost.id = 'bestiary-card-gallery';
    this.content.append(this.cardGalleryHost);
    if (category === 'waifus') {
      this.cardGallery = new CardGallery(this.cardGalleryHost, {
        entries: WAIFU_CATALOG.map(card => ({ ...card, category: 'waifu' })),
        category: 'waifus',
        layout: this.definition.grid,
        waifuPresentation: 'encyclopedia',
        encyclopedia: true
      });
    } else {
      this.cardGallery = new CardGallery(this.cardGalleryHost, { category, encyclopedia: true });
    }
    this.updateBackButton();
  }

  renderWaifuCollection() {
    if (!this.cardGallery) return;
    const collection = this.game?.waifuHouse?.getAvailableCards?.() ||
      (Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : []);
    const stacks = new Map();
    for (const acquisition of collection) {
      if (!acquisition || !WAIFU_CARD_ASSETS[acquisition.waifuId]) continue;
      // Uma pilha representa apenas cópias da mesma carta e da mesma qualidade.
      const intimacy = this.game?.waifuIntimacy?.getProgress(acquisition.instanceId);
      const intimacyLevel = intimacy?.level || 1;
      // Cópias com níveis diferentes não compartilham a mesma pilha visual.
      const key = JSON.stringify([acquisition.waifuId, acquisition.quality || 'D', intimacyLevel]);
      const stack = stacks.get(key) || {
        waifuId: acquisition.waifuId,
        name: acquisition.name || 'Waifu',
        quality: acquisition.quality || 'D',
        intimacyLevel,
        instanceIds: [],
        quantity: 0
      };
      stack.quantity += 1;
      stack.instanceIds.push(acquisition.instanceId);
      stacks.set(key, stack);
    }
    const cards = [...stacks.values()].map(stack => {
      const definition = WAIFU_CATALOG.find(item => item.id === stack.waifuId);
      return definition ? {
        ...definition,
        id: `${stack.waifuId}:${stack.quality}:${stack.intimacyLevel}`,
        instanceIds: stack.instanceIds,
        category: 'waifu',
        quantity: stack.quantity,
        quality: stack.quality,
        intimacyLevel: stack.intimacyLevel,
        name: definition.name
      } : null;
    }).filter(Boolean);
    this.cardGallery.setEntries(cards);
  }

  buildHouse() {
    this.houseHost = element('div', 'html-game-ui__house');
    this.content.append(this.houseHost);
    this.houseMode = 'slots';
    this.houseScrollTop = 0;
    this.houseSelectionSlot = null;
    this.renderHouse();
  }
  renderHouse() {
    if (!this.houseHost || !this.game?.waifuHouse) return;
    const previousGrid = this.houseHost.querySelector('.html-game-ui__house-grid');
    if (previousGrid) this.houseScrollTop = previousGrid.scrollTop;
    this.houseHost.replaceChildren();
    if (this.houseMode === 'select') return this.renderHouseChooser();
    if (this.houseMode === 'actions') return this.renderHouseActions();
    if (this.houseMode === 'intimacy') return this.renderHouseIntimacy();
    if (this.houseMode === 'intimacy-info') return this.renderHouseIntimacyInfo();
    const slots = this.game.waifuHouse.getSlots();
    const heading = element('div', 'html-game-ui__house-heading');
    heading.append(element('span', 'html-game-ui__house-title', 'CASA'),
      element('span', 'html-game-ui__house-count', slots.filter(slot => slot.instanceId).length + ' / 12'));
    this.houseHost.append(heading);
    const grid = element('div', 'html-game-ui__house-grid');
    for (const slot of slots) {
      const tile = element('div', 'html-game-ui__house-slot' + (slot.card ? ' is-occupied' : ' is-empty'));
      tile.setAttribute('data-house-slot', String(slot.slotId));
      if (slot.card) {
        const definition = WAIFU_CATALOG.find(item => item.id === slot.card.waifuId);
        if (definition?.cardAsset) {
          const intimacy = this.game.waifuIntimacy?.getProgress(slot.card.instanceId);
          const art = createWaifuCardArt({ card: { ...definition, ...slot.card, intimacyLevel: intimacy?.level || 1 },
            alt: 'Carta de ' + (slot.card.name || definition.name) });
          tile.append(art.node);
        }
        tile.setAttribute('role', 'button');
        tile.setAttribute('tabindex', '0');
        tile.setAttribute('aria-label', (slot.card.name || definition?.name || 'Waifu') + ', espaço ' + (slot.slotId + 1));
        const openActions = () => { this.houseActionSlot = slot.slotId; this.houseMode = 'actions'; this.renderHouse(); };
        tile.addEventListener('click', openActions);
        tile.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openActions(); } });
      } else {
        tile.setAttribute('aria-label', 'Adicionar carta ao espaço ' + (slot.slotId + 1));
        const add = imageButton('+', null, () => {
          this.houseMode = 'select'; this.houseSelectionSlot = slot.slotId; this.renderHouse();
        }, 'html-game-ui__house-add');
        add.setAttribute('aria-label', 'Adicionar carta ao espaço ' + (slot.slotId + 1));
        tile.append(add);
      }
      grid.append(tile);
    }
    grid.addEventListener('scroll', () => {
      this.houseScrollTop = grid.scrollTop;
    }, { passive: true });
    this.houseHost.append(grid);
    grid.scrollTop = this.houseScrollTop;
  }
  renderHouseActions() {
    const slot = this.game.waifuHouse.getSlots()[this.houseActionSlot];
    if (!slot?.card) {
      this.houseMode = 'slots';
      return this.renderHouse();
    }
    const definition = WAIFU_CATALOG.find(item => item.id === slot.card.waifuId);
    const summary = element('div', 'html-game-ui__house-action-summary');
    const cardCell = element('div', 'html-game-ui__house-action-card-cell');
    if (definition?.cardAsset) {
      const intimacy = this.game.waifuIntimacy?.getProgress(slot.card.instanceId);
      const art = createWaifuCardArt({ card: { ...definition, ...slot.card, intimacyLevel: intimacy?.level || 1 },
        alt: 'Carta de ' + (slot.card.name || definition.name) });
      art.node.classList.add('html-game-ui__house-action-card');
      art.node.setAttribute('aria-label', 'Carta de ' + (slot.card.name || definition.name));
      cardCell.append(art.node);
    }
    const details = element('div', 'html-game-ui__house-action-details');
    const intimacy = this.game.waifuIntimacy?.getProgress(slot.card.instanceId) || { level: 1 };
    const qualityId = slot.card.quality || 'D';
    const qualityNames = { D: 'Plebeia', C: 'Nobre', B: 'Dama', A: 'Princesa', S: 'Rainha' };
    const formatNumber = value => {
      const number = Number(value);
      return Number.isFinite(number) ? String(Number(number.toFixed(2))) : '0';
    };
    const identity = element('header', 'html-game-ui__house-action-identity');
    identity.append(
      element('h2', 'html-game-ui__house-action-name', slot.card.name || definition?.name || 'Waifu'),
      element('span', 'html-game-ui__house-action-quality html-game-ui__house-action-quality--' + qualityId,
        '✦ ' + (qualityNames[qualityId] || 'Plebeia').toUpperCase())
    );
    const progress = element('div', 'html-game-ui__house-action-progress');
    const progressTop = element('div', 'html-game-ui__house-action-progress-top');
    const intimacyLevel = Math.max(1, Number(intimacy.level) || 1);
    const intimacyRequired = Math.max(1, Number(intimacy.experienceToNextLevel) || 100);
    const intimacyExperience = Math.max(0, Number(intimacy.experience) || 0);
    const intimacyRatio = Math.max(0, Math.min(1, intimacyExperience / intimacyRequired));
    progressTop.append(
      element('span', 'html-game-ui__house-action-progress-label', 'INTIMIDADE'),
      element('strong', 'html-game-ui__house-action-progress-level', 'NV. ' + intimacyLevel)
    );
    const progressTrack = element('div', 'html-game-ui__house-action-progress-track');
    const progressFill = element('span', 'html-game-ui__house-action-progress-fill');
    progressFill.style.width = (intimacyRatio * 100) + '%';
    progressTrack.setAttribute('role', 'progressbar');
    progressTrack.setAttribute('aria-valuemin', '0');
    progressTrack.setAttribute('aria-valuemax', String(intimacyRequired));
    progressTrack.setAttribute('aria-valuenow', String(Math.min(intimacyExperience, intimacyRequired)));
    progressTrack.setAttribute('aria-label', 'Progresso de intimidade');
    progressTrack.append(progressFill);
    progress.append(progressTop, progressTrack,
      element('span', 'html-game-ui__house-action-progress-exp',
        formatNumber(intimacyExperience) + ' / ' + formatNumber(intimacyRequired) + ' EXP'));
    details.append(identity);
    details.append(progress);
    const skills = element('div', 'html-game-ui__house-action-skills');
    const formatSigned = value => {
      const number = Number(value) || 0;
      return (number > 0 ? '+' : '') + formatNumber(number);
    };
    const appendSkill = ({ name }) => {
      const item = element('section', 'html-game-ui__house-action-skill');
      item.append(element('h4', 'html-game-ui__house-action-skill-name', name || 'Habilidade'));
      skills.append(item);
      return item;
    };
    const appendEffectValues = (item, baseValue, currentValue) => {
      const appendRow = (value, variant, accessibleLabel) => {
        const lines = String(value || '').split(' | ').filter(Boolean);
        if (!lines.length) return;
        const row = element('div', 'html-game-ui__house-action-skill-value html-game-ui__house-action-skill-' + variant);
        row.setAttribute('aria-label', accessibleLabel + ': ' + lines.join('; '));
        const values = element('div', 'html-game-ui__house-action-skill-value-lines');
        for (const line of lines) values.append(element('span', 'html-game-ui__house-action-skill-value-line', line));
        row.append(values);
        item.append(row);
      };
      appendRow(baseValue, 'plus', 'Valor original');
      appendRow(currentValue, 'bonus', 'Valor escalado');
    };
    const scalePassive = passive => {
      const scaled = { ...passive };
      if (passive.effect) {
        scaled.effect = scaleIntimacyEffect({ ...passive.effect, type: 'modify-stat' }, qualityId, intimacy.level);
      }
      if (Array.isArray(passive.effects)) {
        scaled.effects = scaleAbilityEffects(passive.effects, qualityId, intimacy.level);
      }
      if (Array.isArray(passive.modifiers)) {
        scaled.modifiers = scaleAbilityEffects(passive.modifiers, qualityId, intimacy.level);
      }
      if (passive.combatEffect) {
        const combat = { ...passive.combatEffect };
        if (combat.type === 'damage-to-energy') {
          const gain = scaled.effects?.find(effect => effect.type === 'gain-energy');
          if (Number.isFinite(gain?.amount)) combat.amount = gain.amount;
        } else if (combat.type === 'damage-vs-marked') {
          const modifier = scaled.modifiers?.find(effect => effect.type === 'damage-modifier');
          if (Number.isFinite(modifier?.value)) combat.bonus = modifier.value;
        } else if (combat.type === 'damage-per-kill') {
          const modifier = scaled.modifiers?.find(effect => effect.type === 'damage-modifier' && effect.perStack);
          const duration = scaled.effects?.find(effect => effect.type === 'apply-status');
          if (Number.isFinite(modifier?.value)) combat.bonusPerStack = modifier.value;
          if (Number.isFinite(duration?.durationMs)) combat.durationMs = duration.durationMs;
        }
        scaled.combatEffect = combat;
      }
      return scaled;
    };
    if (definition?.activeAbility) {
      skills.append(element('h3', 'html-game-ui__house-action-group-title', 'HABILIDADE ATIVA'));
      const ability = definition.activeAbility;
      const scaledAbility = scaleLegacyAbilityValues(ability, qualityId, intimacy.level);
      if (Array.isArray(ability.effects)) {
        scaledAbility.effects = scaleAbilityEffects(ability.effects, qualityId, intimacy.level);
      }
      const activeSkill = appendSkill({ name: ability.name });
      appendEffectValues(activeSkill, buildActiveAbilityDescription(ability), buildActiveAbilityDescription(scaledAbility));
    }
    const passiveAbilities = definition?.passiveAbilities || [];
    if (passiveAbilities.length) {
      skills.append(element('h3', 'html-game-ui__house-action-group-title html-game-ui__house-action-group-title--passive', 'HABILIDADES PASSIVAS'));
    }
    for (const passive of passiveAbilities) {
      const item = appendSkill({ name: passive.name });
      appendEffectValues(item, buildPassiveAbilityDescription(passive), buildPassiveAbilityDescription(scalePassive(passive)));
    }

    if (!skills.childElementCount) skills.append(element('p', 'html-game-ui__house-action-empty', 'Nenhuma habilidade registrada.'));
    details.append(skills);
    summary.append(cardCell, details);
    this.houseHost.append(summary);
    const buttons = element('div', 'html-game-ui__house-action-buttons');
    buttons.append(
      imageButton('SUBSTITUIR', null, () => {
        this.houseMode = 'select';
        this.houseSelectionSlot = slot.slotId;
        this.renderHouse();
        this.updateBackButton();
      }, 'html-game-ui__house-action html-game-ui__house-action--primary'),
      imageButton('RETIRAR', null, async event => {
        const button = event?.currentTarget;
        if (button) button.disabled = true;
        const result = await this.game.waifuHouse.remove(slot.slotId);
        if (!result?.changed) { if (button) button.disabled = false; return; }
        this.houseMode = 'slots';
        this.houseActionSlot = null;
        this.renderHouse();
        this.updateBackButton();
      }, 'html-game-ui__house-action html-game-ui__house-action--danger'),
      imageButton('INTIMIDADE', null, () => { this.houseMode = 'intimacy'; this.renderHouse(); this.updateBackButton(); }, 'html-game-ui__house-action html-game-ui__house-action--secondary')
    );
    this.houseHost.append(buttons);
  }

  updateHouseIntimacyProgress(progress) {
    if (!progress || !this.houseHost) return;
    const level = this.houseHost.querySelector('.html-game-ui__intimacy-level');
    const track = this.houseHost.querySelector('.html-game-ui__intimacy-track');
    const fill = this.houseHost.querySelector('.html-game-ui__intimacy-fill');
    const value = this.houseHost.querySelector('.html-game-ui__intimacy-progress');
    if (level) level.textContent = 'Nível de intimidade ' + progress.level;
    if (track) {
      track.setAttribute('aria-valuemax', String(progress.experienceToNextLevel));
      track.setAttribute('aria-valuenow', String(progress.experience));
    }
    if (fill) fill.style.width = (Math.max(0, Math.min(1, progress.experience / Math.max(1, progress.experienceToNextLevel))) * 100) + '%';
    if (value) value.textContent = progress.experience + ' / ' + progress.experienceToNextLevel + ' EXP';
  }

  async useHouseGift(instanceId, itemId, quantity) {
    const result = await this.game?.giveGiftToWaifu?.(instanceId, itemId, quantity);
    if (!result?.changed) return result || { changed: false, reason: 'gift-system-unavailable' };
    this.updateHouseIntimacyProgress(result.progress || this.game?.waifuIntimacy?.getProgress(instanceId));
    return result;
  }

  async submitHouseGift(instanceId, item, input, status, submit, maximum) {
    if (this.houseGiftPending) return;
    const available = this.game?.itemInventory?.getQuantity(item.id) || 0;
    const quantity = Number(input.value);
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > available) {
      status.textContent = 'Informe uma quantidade entre 1 e ' + available + '.';
      return;
    }

    this.houseGiftPending = true;
    input.disabled = true;
    submit.disabled = true;
    maximum.disabled = true;
    submit.textContent = 'ENVIANDO...';
    status.textContent = 'Confirmando presentes...';
    let result;
    try {
      result = await this.useHouseGift(instanceId, item.id, quantity);
    } finally {
      this.houseGiftPending = false;
    }

    if (!input.isConnected) return;
    const remaining = this.game?.itemInventory?.getQuantity(item.id) || 0;
    input.max = String(remaining);
    if (result?.changed) {
      const nextQuantity = Math.min(quantity, remaining);
      input.value = String(Math.max(1, nextQuantity));
      this.selectedHouseGiftQuantity = Number(input.value);
      const totalExperience = item.giftExperience * quantity;
      status.textContent = quantity.toLocaleString('pt-BR') + (quantity === 1 ? ' presente enviado' : ' presentes enviados') +
        ' · +' + formatCompactExperience(totalExperience) + ' EXP';
    } else {
      status.textContent = 'Não foi possível confirmar os presentes. Tente novamente.';
    }
    input.disabled = remaining < 1;
    maximum.disabled = remaining < 1;
    submit.disabled = remaining < 1;
    submit.textContent = 'PRESENTEAR';
  }

  renderHouseIntimacyInfo() {
    this.intimacyProgressionInfoPanel = new IntimacyProgressionInfoPanel(this.houseHost);
  }

  renderHouseIntimacy() {
    const slot = this.game.waifuHouse.getSlots()[this.houseActionSlot];
    if (!slot?.card) { this.houseMode = 'slots'; return this.renderHouse(); }
    const definition = WAIFU_CATALOG.find(item => item.id === slot.card.waifuId);
    const card = slot.card;
    const progress = this.game.waifuIntimacy?.getProgress(card.instanceId) || { level: 1, experience: 0, experienceToNextLevel: 100 };
    const qualityId = card.quality || 'D';
    this.selectedHouseGiftId = ITEM_CATALOG[this.selectedHouseGiftId]?.giftExperience > 0 ? this.selectedHouseGiftId : null;
    this.houseHost.classList.add('html-game-ui__house--intimacy');
    this.houseHost.append(element('div', 'html-game-ui__house-heading', 'INTIMIDADE'));

    const layout = element('div', 'html-game-ui__intimacy-layout');
    const hero = element('div', 'html-game-ui__intimacy-hero');
    if (definition?.cardAsset) {
      const art = createWaifuCardArt({ card: { ...definition, ...card, intimacyLevel: progress.level }, alt: 'Carta de ' + (card.name || definition.name) });
      art.node.classList.add('html-game-ui__intimacy-card');
      hero.append(art.node);
    }
    const details = element('div', 'html-game-ui__intimacy-details');
    details.append(element('div', 'html-game-ui__intimacy-name', card.name || definition?.name || 'Waifu'),
      element('div', 'html-game-ui__intimacy-level', 'Nível de intimidade ' + progress.level));
    const track = element('div', 'html-game-ui__intimacy-track');
    const fill = element('div', 'html-game-ui__intimacy-fill');
    fill.style.width = (Math.max(0, Math.min(1, progress.experience / Math.max(1, progress.experienceToNextLevel))) * 100) + '%';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', String(progress.experienceToNextLevel));
    track.setAttribute('aria-valuenow', String(progress.experience));
    track.setAttribute('aria-label', 'Progresso para o próximo nível de intimidade');
    track.append(fill);
    details.append(track, element('div', 'html-game-ui__intimacy-progress', progress.experience + ' / ' + progress.experienceToNextLevel + ' EXP'));
    hero.append(details);
    layout.append(hero);

    const bonuses = element('section', 'html-game-ui__intimacy-bonuses');
    bonuses.append(element('div', 'html-game-ui__intimacy-section-title', 'BÔNUS E EFEITOS DA CARTA'));
    const bonusList = element('div', 'html-game-ui__intimacy-bonus-list');
    const fmt = value => Number.isFinite(Number(value)) ? String(Number(Number(value).toFixed(2))) : '0';
    const signed = value => (Number(value) > 0 ? '+' : '') + fmt(Number(value) || 0);
    const statLabels = { attack:'Ataque', defense:'Defesa', penetration:'Penetração', attackSpeed:'Velocidade de ataque', movementSpeed:'Velocidade de movimento', maxHealth:'Vida máxima', maxEnergy:'Energia máxima', healthRegen:'Regeneração de vida', energyRegen:'Regeneração de energia', tenacity:'Tenacidade', skillPower:'Poder da habilidade' };
    const addBonus = (name, value, detail) => {
      const row = element('article', 'html-game-ui__intimacy-bonus');
      row.append(element('div', 'html-game-ui__intimacy-bonus-name', name));
      if (value) row.append(element('div', 'html-game-ui__intimacy-bonus-value', value));
      if (detail) row.append(element('div', 'html-game-ui__intimacy-bonus-detail', detail));
      bonusList.append(row);
    };
    const formatEffect = (name, effect) => {
      const category = getIntimacyCategory(effect);
      const scaled = getIntimacyEffectValue(effect, qualityId, progress.level);
      if (!category || !scaled) return false;
      const duration = scaled.field === 'durationMs';
      const unit = duration ? ' s' : scaled.unit === '%' ? '%' : '';
      const value = duration ? fmt(scaled.total / 1000) + unit : signed(scaled.total) + unit;
      const base = duration ? fmt(scaled.base / 1000) + unit : signed(scaled.base) + unit;
      const bonus = duration ? fmt(scaled.bonus / 1000) + unit : signed(scaled.bonus) + unit;
      const config = INTIMACY_SCALING[category];
      const rate = category === 'attributes'
        ? (effect.type === 'gain-energy' ? config.energyPerLevel : config.perLevel[effect.stat] || 0)
        : category === 'control' ? config.durationPercentPerLevel * 100 : config.percentPerLevel * 100;
      const rule = category === 'attributes'
        ? '+' + fmt(rate) + (effect.mode === 'percent' ? ' p.p.' : '') + ' por nível'
        : '+' + fmt(rate) + '% por nível';
      const condition = effect.condition?.targetHasStatus === 'hecathria-ruin' ? ' · contra inimigos afetados pelo Decreto da Ruína' : '';
      const target = effect.type === 'apply-status'
        ? ' · ' + (effect.target === 'self' ? 'na protagonista' : effect.target === 'area' ? 'na área' : 'no alvo') : '';
      const label = effect.type === 'damage' ? 'Dano direto'
        : effect.type === 'damage-over-time' ? (effect.descriptionLabel || 'Dano contínuo')
          : effect.type === 'heal' ? 'Cura'
            : effect.type === 'heal-over-time' ? 'Cura contínua'
              : effect.type === 'modify-stat' ? (statLabels[effect.stat] || effect.stat)
                : effect.type === 'gain-energy' ? 'Energia recebida'
                  : effect.type === 'stun' ? 'Atordoamento'
                    : effect.type === 'apply-status' ? String(effect.status || 'Efeito').replaceAll('-', ' ')
                      : effect.type === 'damage-modifier' ? (effect.direction === 'incoming' ? 'Redução de dano recebido' : 'Dano adicional')
                        : config.label;
      addBonus(name, label + ': ' + value + target + condition,
        'Base: ' + base + ' · Intimidade: ' + bonus + ' · ' + rule);
      return true;
    };
    const flattenEffects = (effects, output = []) => {
      for (const effect of effects || []) {
        if (!effect || typeof effect !== 'object') continue;
        output.push(effect);
        for (const key of ['effects', 'onHit', 'onTick', 'onExpire']) {
          if (Array.isArray(effect[key])) flattenEffects(effect[key], output);
        }
      }
      return output;
    };
    const ability = definition?.activeAbility;
    if (ability) {
      for (const effect of flattenEffects(ability.effects).filter(effect => getIntimacyCategory(effect))) {
        formatEffect(ability.name, effect);
      }
    }
    for (const passive of definition?.passiveAbilities || []) {
      const effects = passive.effect ? [{ ...passive.effect, type: 'modify-stat' }]
        : [...(Array.isArray(passive.effects) ? flattenEffects(passive.effects) : []),
           ...(Array.isArray(passive.modifiers) ? passive.modifiers : [])];
      const rendered = effects.filter(effect => getIntimacyCategory(effect))
        .map(effect => formatEffect(passive.name, effect)).some(Boolean);

    }
    if (!bonusList.children.length) bonusList.append(element('p', 'html-game-ui__intimacy-empty-bonus', 'Esta carta ainda não possui bônus de atributo ou efeitos passivos cadastrados.'));
    bonuses.append(bonusList);
    layout.append(bonuses);

    const gifts = element('section', 'html-game-ui__intimacy-gifts');
    gifts.append(element('div', 'html-game-ui__intimacy-section-title', 'PRESENTES'));
    const giftOptions = element('div', 'html-game-ui__intimacy-gift-options');
    const giftItems = Object.values(ITEM_CATALOG).filter(item => item.giftExperience > 0);
    for (const item of giftItems) {
      const quantity = this.game.itemInventory?.getQuantity(item.id) || 0;
      const selected = this.selectedHouseGiftId === item.id;
      const gift = element('button', 'html-game-ui__intimacy-gift' + (selected ? ' is-selected' : ''));
      gift.type = 'button';
      gift.setAttribute('data-gift-item-id', item.id);
      gift.setAttribute('aria-pressed', String(selected));
      gift.disabled = quantity < 1;
      gift.setAttribute('aria-label', selected
        ? 'Usar ' + item.name + ' novamente para presentear, quantidade ' + quantity
        : 'Selecionar ' + item.name + ', +' + item.giftExperience + ' EXP, quantidade ' + quantity);
      const icon = element('span', 'html-game-ui__intimacy-gift-icon');
      icon.setAttribute('aria-hidden', 'true');
      const art = element('img', 'html-game-ui__intimacy-gift-art');
      art.src = asset(item.iconAsset); art.alt = ''; art.draggable = false; icon.append(art);
      const itemDetails = element('span', 'html-game-ui__intimacy-gift-details');
      itemDetails.append(element('span', 'html-game-ui__intimacy-gift-name', item.name), element('span', 'html-game-ui__intimacy-gift-experience', '+' + item.giftExperience + ' EXP'));
      const count = element('span', 'html-game-ui__intimacy-gift-count', String(quantity));
      count.setAttribute('data-gift-count', '');
      const action = element('span', 'html-game-ui__intimacy-gift-action', 'SELECIONADO');
      action.setAttribute('aria-hidden', 'true');
      gift.append(icon, itemDetails, count, action);
      gift.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (this.houseGiftPending || quantity < 1) return;
        this.selectedHouseGiftId = item.id;
        this.selectedHouseGiftQuantity = 1;
        this.renderHouse();
      });
      giftOptions.append(gift);
    }
    gifts.append(giftOptions);
    const selectedGift = giftItems.find(item => item.id === this.selectedHouseGiftId);
    if (selectedGift) {
      const available = this.game.itemInventory?.getQuantity(selectedGift.id) || 0;
      const controls = element('div', 'html-game-ui__intimacy-gift-controls');
      const field = element('label', 'html-game-ui__intimacy-gift-quantity-field');
      field.append(element('span', 'html-game-ui__intimacy-gift-quantity-label', 'QUANTIDADE'));
      const quantityInput = element('input', 'html-game-ui__intimacy-gift-quantity');
      quantityInput.type = 'number';
      quantityInput.inputMode = 'numeric';
      quantityInput.min = '1';
      quantityInput.max = String(available);
      quantityInput.step = '1';
      quantityInput.value = String(Math.max(1, Math.min(available, Number(this.selectedHouseGiftQuantity) || 1)));
      quantityInput.setAttribute('aria-label', 'Quantidade de ' + selectedGift.name + ' para presentear');
      quantityInput.setAttribute('data-gift-quantity', '');
      quantityInput.disabled = available < 1;
      quantityInput.addEventListener('input', () => {
        this.selectedHouseGiftQuantity = quantityInput.value === '' ? 0 : Number(quantityInput.value);
      });
      field.append(quantityInput);
      const maximum = element('button', 'html-game-ui__intimacy-gift-maximum', 'MÁX.');
      maximum.type = 'button';
      maximum.disabled = available < 1;
      maximum.addEventListener('click', () => {
        quantityInput.value = String(available);
        this.selectedHouseGiftQuantity = available;
      });
      const submit = element('button', 'html-game-ui__intimacy-gift-submit', 'PRESENTEAR');
      submit.type = 'button';
      submit.disabled = available < 1;
      const status = element('span', 'html-game-ui__intimacy-gift-status',
        available > 0 ? 'Disponíveis: ' + available.toLocaleString('pt-BR') : 'Você não possui este presente.');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      submit.addEventListener('click', () => this.submitHouseGift(card.instanceId, selectedGift, quantityInput, status, submit, maximum));
      controls.append(field, maximum, submit, status);
      gifts.append(controls);
    }
    layout.append(gifts);
    this.houseHost.append(layout);
  }

  renderHouseChooser() {
    const slot = this.houseSelectionSlot;
    this.houseHost.append(element('div', 'html-game-ui__house-heading', 'ESCOLHA UMA CARTA · ESPAÇO ' + (slot + 1)),
      element('p', 'html-game-ui__house-help', 'Cópias idênticas ficam agrupadas. Toque na pilha para adicionar uma unidade à Casa.'));
    const grid = element('div', 'html-game-ui__house-chooser-grid');
    const available = this.game.waifuHouse.getAvailableCards({ excludingSlot: slot })
      .filter(card => WAIFU_CARD_ASSETS[card.waifuId]);
    const stacks = new Map();
    for (const card of available) {
      const intimacy = this.game.waifuIntimacy?.getProgress(card.instanceId);
      const visualIdentity = {
        waifuId: card.waifuId,
        name: card.name || WAIFU_CATALOG.find(item => item.id === card.waifuId)?.name || 'Waifu',
        quality: card.quality || 'D',
        intimacyLevel: intimacy?.level || 1
      };
      const key = JSON.stringify(visualIdentity);
      let stack = stacks.get(key);
      if (!stack) {
        stack = { ...visualIdentity, cards: [] };
        stacks.set(key, stack);
      }
      stack.cards.push(card);
    }
    if (!stacks.size) grid.append(element('p', 'html-game-ui__card-empty', 'Nenhuma carta disponível. Obtenha novas cartas derrotando monstros.'));
    for (const stack of stacks.values()) {
      const definition = WAIFU_CATALOG.find(item => item.id === stack.waifuId);
      if (!definition) continue;
      const tile = element('button', 'html-game-ui__card-tile html-game-ui__house-chooser-card');
      tile.type = 'button';
      tile.setAttribute('aria-label', 'Selecionar pilha de ' + stack.name + ', qualidade ' + stack.quality + ', intimidade nível ' + stack.intimacyLevel + ', quantidade ' + stack.cards.length);
      const representative = stack.cards[0];
      const art = createWaifuCardArt({
        card: { ...definition, ...representative, intimacyLevel: stack.intimacyLevel },
        alt: 'Pilha de ' + stack.name
      });
      const pile = element('span', 'html-game-ui__house-chooser-pile');
      pile.append(art.node);
      if (stack.cards.length > 1) {
        pile.append(element('span', 'html-game-ui__house-chooser-quantity', String(stack.cards.length)));
        pile.classList.add('has-stack');
      }
      tile.append(pile);
      const details = element('span', 'html-game-ui__house-chooser-details');
      details.append(element('strong', '', stack.name),
        element('span', '', 'Intimidade Nv. ' + stack.intimacyLevel));
      tile.append(details);
      tile.addEventListener('click', async () => {
        // Uma unidade da pilha é colocada por toque; as cópias restantes continuam agrupadas.
        tile.disabled = true;
        const result = await this.game.waifuHouse.place(representative.instanceId, slot);
        if (!result?.changed) { tile.disabled = false; return; }
        this.houseMode = 'slots'; this.houseSelectionSlot = null; this.renderHouse(); this.updateBackButton();
      });
      grid.append(tile);
    }
    this.houseHost.append(grid);
    this.houseHost.append(imageButton('CANCELAR', null, () => {
      this.houseMode = 'slots'; this.houseSelectionSlot = null; this.renderHouse();
    }, 'html-game-ui__house-cancel'));
  }
  buildProfile() {
    this.profilePortraitFrame = element('div', 'html-game-ui__profile-portrait-frame');
    this.profilePortraitFallback = element('span', 'html-game-ui__portrait-fallback');
    this.profilePortraitFallback.setAttribute('aria-hidden', 'true');
    this.portrait = element('img', 'html-game-ui__profile-portrait');
    this.portrait.alt = 'Retrato do personagem';
    this.portrait.draggable = false;
    this.portrait.addEventListener('load', () => { this.profilePortraitFallback.hidden = true; });
    this.portrait.addEventListener('error', () => { this.profilePortraitFallback.hidden = false; });
    this.profilePortraitFrame.append(this.profilePortraitFallback, this.portrait);
    this.profileIdentity = element('div', 'html-game-ui__profile-identity');
    this.profileTitlebar = element('div', 'html-game-ui__profile-titlebar');
    this.profileTitlebar.append(element('span', 'html-game-ui__profile-title', 'PERFIL DO PERSONAGEM'));
    this.profileExitButton = element('button', 'html-game-ui__profile-exit', 'SAIR');
    this.profileExitButton.type = 'button';
    this.profileExitButton.setAttribute('aria-label', 'Sair do Perfil e voltar ao jogo');
    this.profileExitButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.owner.closePanel();
    });
    this.profileTitlebar.append(this.profileExitButton);
    this.profileIdentity.append(this.profileTitlebar);
    this.profileHeader = element('header', 'html-game-ui__profile-header');
    this.statsPage = element('div', 'html-game-ui__stats-page');
    this.statsPage.setAttribute('aria-label', 'Status do personagem');
    this.attributesPage = element('div', 'html-game-ui__attributes-page');
    this.attributesPage.setAttribute('aria-label', 'Atributos do personagem');

    this.publicName = element('div', 'html-game-ui__profile-public-name');
    this.publicNameLabel = element('span', 'html-game-ui__profile-public-name-label', 'APELIDO PÚBLICO');
    this.publicNameInput = element('input', 'html-game-ui__profile-public-name-input');
    this.publicNameInput.type = 'text';
    this.publicNameInput.maxLength = 20;
    this.publicNameInput.autocomplete = 'nickname';
    this.publicNameInput.setAttribute('aria-label', 'Apelido público');
    this.publicNameInput.spellcheck = false;
    this.publicNameInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.savePublicName();
      }
    });
    this.publicNameSave = imageButton('SALVAR', null, () => this.savePublicName(), 'html-game-ui__profile-public-name-save');
    this.publicNameStatus = element('span', 'html-game-ui__profile-public-name-status');
    this.publicNameStatus.setAttribute('role', 'status');
    this.publicNameStatus.setAttribute('aria-live', 'polite');
    this.publicName.append(this.publicNameLabel, this.publicNameInput, this.publicNameSave, this.publicNameStatus);
    this.profileIdentity.append(this.publicName);
    this.loadPublicName();

    this.summary = element('section', 'html-game-ui__profile-summary');
    this.summaryTop = element('div', 'html-game-ui__profile-summary-top');
    this.summaryLevel = this.addText(this.summaryTop, 'html-game-ui__profile-summary-level', '');
    this.summaryPoints = this.addText(this.summaryTop, 'html-game-ui__profile-summary-points', '');
    this.summaryTop.append(this.summaryLevel, this.summaryPoints);
    this.summaryExpRow = element('div', 'html-game-ui__profile-summary-exp-row');
    this.summaryExpLabel = this.addText(this.summaryExpRow, 'html-game-ui__profile-summary-exp-label', 'EXP');
    this.summaryExpValue = this.addText(this.summaryExpRow, 'html-game-ui__profile-summary-exp-value', '');
    this.summaryExpRow.append(this.summaryExpLabel, this.summaryExpValue);
    this.summaryTrack = element('div', 'html-game-ui__profile-summary-track');
    this.summaryTrack.setAttribute('role', 'progressbar');
    this.summaryTrack.setAttribute('aria-valuemin', '0');
    this.summaryTrack.setAttribute('aria-label', 'Experiência para o próximo nível');
    this.summaryFill = element('div', 'html-game-ui__profile-summary-fill');
    this.summaryTrack.append(this.summaryFill);
    this.summary.append(this.summaryTop, this.summaryExpRow, this.summaryTrack);
    this.profileIdentity.append(this.summary);
    this.profileHeader.append(this.profilePortraitFrame, this.profileIdentity);
    this.content.append(this.profileHeader);
    this.profileTabs = element('nav', 'html-game-ui__profile-tabs');
    this.profileTabs.setAttribute('role', 'tablist');
    this.profileTabButtons = ['STATUS', 'ATRIBUTOS', 'EQUIPAMENTOS'].map((label, index) => {
      const button = element('button', 'html-game-ui__profile-tab', label);
      button.type = 'button';
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', 'false');
      button.addEventListener('click', () => this.setPage(index, index > this.page ? 'forward' : 'backward'));
      this.profileTabs.append(button);
      return button;
    });
    this.content.append(this.profileTabs);
    this.vitals = element('section', 'html-game-ui__profile-vitals');
    this.vitalsBars = {};
    for (const vital of [
      { key: 'health', label: 'VIDA', icon: '♥', color: 'health' },
      { key: 'energy', label: 'ENERGIA', icon: '✦', color: 'energy' }
    ]) {
      const row = element('div', 'html-game-ui__vital-row html-game-ui__vital-row--' + vital.color);
      const icon = this.addText(row, 'html-game-ui__vital-icon', vital.icon);
      icon.setAttribute('aria-hidden', 'true');
      const details = element('div', 'html-game-ui__vital-details');
      const heading = element('div', 'html-game-ui__vital-heading');
      this.addText(heading, 'html-game-ui__vital-label', vital.label);
      const value = this.addText(heading, 'html-game-ui__vital-value', '');
      const track = element('div', 'html-game-ui__vital-track');
      const fill = element('div', 'html-game-ui__vital-fill');
      track.append(fill);
      details.append(heading, track);
      row.append(icon, details);
      this.vitals.append(row);
      this.vitalsBars[vital.key] = { value, fill };
    }
    this.statsPage.append(this.vitals);
    this.pendingStatPoints = Object.fromEntries(Object.keys(PLAYER_ATTRIBUTES).map(key => [key, 0]));
    this.selectedAttribute = null;
    this.attributesSection = element('section', 'html-game-ui__profile-section html-game-ui__attributes-section');
    this.addText(this.attributesSection, 'html-game-ui__profile-section-title', 'ATRIBUTOS');
    this.attributesGrid = element('div', 'html-game-ui__attributes-grid');
    this.statRows = [];
    for (const [key, definition] of Object.entries(STAT_UPGRADES)) {
      const row = element('div', 'html-game-ui__stat-row');
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.setAttribute('aria-expanded', 'false');
      const label = this.addText(row, 'html-game-ui__stat-label', definition.label);
      const value = this.addText(row, 'html-game-ui__stat-value', '');
      const controls = element('div', 'html-game-ui__stat-controls');
      const minus = imageButton('−', null, () => this.removePendingStat(key), 'html-game-ui__minus');
      const plus = imageButton('+', null, () => this.allocateStat(key), 'html-game-ui__plus');
      controls.append(minus, plus);
      row.append(value, controls);
      const toggleDetails = event => {
        if (event?.target?.tagName === 'BUTTON') return;
        this.selectedAttribute = this.selectedAttribute === key ? null : key;
        this.refreshAttributeDetails();
      };
      row.addEventListener('click', toggleDetails);
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.selectedAttribute = this.selectedAttribute === key ? null : key;
          this.refreshAttributeDetails();
        }
      });
      this.attributesGrid.append(row);
      this.statRows.push({ key, row, label, value, minus, plus });
    }
    this.attributesSection.append(this.attributesGrid);
    this.attributeDetails = element('section', 'html-game-ui__attribute-details');
    this.attributeDetails.hidden = true;
    this.attributesSection.append(this.attributeDetails);
    this.confirmStatsButton = imageButton('CONFIRMAR', null, () => this.confirmPendingStats(), 'html-game-ui__confirm-stats');
    this.confirmStatsButton.hidden = true;
    this.attributesSection.append(this.confirmStatsButton);
    this.attributesPage.append(this.attributesSection);

    this.derivedStats = element('div', 'html-game-ui__derived-groups');
    this.derivedStatValues = {};
    const statGroups = [
      { title: 'OFENSIVO', keys: ['attack', 'penetration', 'attackSpeed', 'skillPower'] },
      { title: 'DEFENSIVO', keys: ['defense', 'maxHealth', 'healthRegen', 'tenacity'] },
      { title: 'RECURSOS E MOBILIDADE', keys: ['maxEnergy', 'energyRegen', 'movementSpeed'] }
    ];
    for (const group of statGroups) {
      const section = element('section', 'html-game-ui__profile-section html-game-ui__derived-group');
      this.addText(section, 'html-game-ui__profile-section-title', group.title);
      const grid = element('div', 'html-game-ui__derived-stats');
      for (const key of group.keys) {
        const item = element('div', 'html-game-ui__derived-stat html-game-ui__derived-stat--' + key);
        this.addText(item, 'html-game-ui__derived-stat-label', DERIVED_STAT_LABELS[key]);
        this.derivedStatValues[key] = this.addText(item, 'html-game-ui__derived-stat-value', '');
        grid.append(item);
      }
      section.append(grid);
      this.derivedStats.append(section);
    }
    this.statsPage.append(this.derivedStats);
    this.statsFooter = this.addText(this.statsPage, 'html-game-ui__profile-footer', 'Valores atuais considerando atributos e bônus equipados.');
    this.content.append(this.statsPage, this.attributesPage);

    this.waifuEquipPage = element('div', 'html-game-ui__waifu-equipment-page');
    this.waifuEquipSlots = element('div', 'html-game-ui__waifu-equip-slots');
    this.waifuEquipList = element('div', 'html-game-ui__waifu-equip-list');
    this.waifuEquipDetails = element('section', 'html-game-ui__waifu-equip-details');
    this.waifuEquipDetails.hidden = true;
    this.waifuEquipPage.append(this.waifuEquipSlots, this.waifuEquipList, this.waifuEquipDetails);
    this.content.append(this.waifuEquipPage);
    this.buildWaifuEquipmentPage();

    this.setPage(this.page);
    this.refreshProfileData();
  }


  async loadPublicName() {
    const cloud = globalThis.colecionadorCloudSync;
    this.publicNameInput.disabled = true;
    this.publicNameSave.disabled = true;
    if (!cloud?.user) {
      this.publicNameStatus.textContent = "Conecte-se com Google para editar.";
      return;
    }
    this.publicNameStatus.textContent = "Carregando apelido...";
    try {
      const profile = cloud.profile || await cloud.requestProfile();
      this.savedPublicName = profile.displayName;
      this.publicNameInput.value = profile.displayName;
      this.publicNameStatus.textContent = "";
      this.publicNameInput.disabled = false;
      this.publicNameSave.disabled = false;
    } catch (error) {
      this.publicNameStatus.textContent = error.message || "Falha ao carregar apelido.";
    }
  }

  async savePublicName() {
    const cloud = globalThis.colecionadorCloudSync;
    if (!cloud?.user || !this.publicNameInput || this.publicNameSave.disabled) return;
    const displayName = this.publicNameInput.value.normalize("NFKC").trim().replace(/\s+/gu, " ");
    if (displayName.length < 3 || displayName.length > 20 ||
        !/^[\p{L}\p{N}][\p{L}\p{N} _-]*[\p{L}\p{N}]$/u.test(displayName)) {
      this.publicNameStatus.textContent = "Use de 3 a 20 caracteres: letras, números, espaços, hífen ou sublinhado.";
      this.publicNameInput.focus();
      return;
    }
    if (displayName === this.savedPublicName) {
      this.publicNameInput.value = displayName;
      this.publicNameStatus.textContent = "Nenhuma alteração.";
      return;
    }
    this.publicNameSave.disabled = true;
    this.publicNameInput.disabled = true;
    this.publicNameStatus.textContent = "Salvando...";
    try {
      const profile = await cloud.updateProfileName(displayName);
      this.savedPublicName = profile.displayName;
      this.publicNameInput.value = profile.displayName;
      this.publicNameStatus.textContent = "Apelido atualizado.";
    } catch (error) {
      this.publicNameStatus.textContent = error.message || "Não foi possível salvar.";
    } finally {
      this.publicNameInput.disabled = false;
      this.publicNameSave.disabled = false;
    }
  }

  async buildRanking() {
    this.rankingContent = element('div', 'html-game-ui__ranking-content');
    this.rankingContent.append(element('div', 'html-game-ui__ranking-title', 'RANKING DE JOGADORES'));
    this.rankingStatus = element('div', 'html-game-ui__ranking-status', 'Carregando ranking...');
    this.rankingList = element('ol', 'html-game-ui__ranking-list');
    this.rankingContent.append(this.rankingStatus, this.rankingList);
    this.content.append(this.rankingContent);
    try {
      const entries = await globalThis.colecionadorCloudSync?.getLeaderboard?.();
      if (!Array.isArray(entries)) throw new Error("Ranking indisponível.");
      this.rankingList.replaceChildren();
      for (const entry of entries) {
        const row = element('li', 'html-game-ui__ranking-row');
        row.append(
          element('span', 'html-game-ui__ranking-position', String(entry.position)),
          element('span', 'html-game-ui__ranking-name', entry.displayName),
          element('span', 'html-game-ui__ranking-level', 'Nível ' + entry.level)
        );
        this.rankingList.append(row);
      }
      this.rankingStatus.textContent = entries.length ? entries.length + " jogadores" : "Ainda não há jogadores no ranking.";
    } catch (error) {
      this.rankingStatus.textContent = error.message || "Não foi possível carregar o ranking.";
    }
  }

  buildWaifuEquipmentPage() {
    const equipment = this.game?.waifuEquipment;
    const equipped = equipment?.getEquippedSlots?.() || equipment?.getEquipped?.() || [];
    const signature = equipped.map(card => {
      if (!card) return '-';
      const intimacy = this.game?.waifuIntimacy?.getProgress(card.instanceId);
      return [card.instanceId || card.waifuId, card.quality || 'D', intimacy?.level || 1,
        intimacy?.experience || 0, intimacy?.experienceToNextLevel || 100].join(':');
    }).join('|');
    if (signature === this.waifuEquipSignature && this.waifuEquipSlots.children.length === 3) {
      return;
    }
    this.waifuEquipSignature = signature;
    this.waifuEquipDetails.hidden = false;
    this.waifuEquipDetails.replaceChildren();
    this.waifuEquipSlots.hidden = false;
    this.waifuEquipSlots.replaceChildren();
    for (let index = 0; index < 3; index++) {
      const card = equipped[index];
      const slot = element('div', 'html-game-ui__waifu-equip-slot');
      slot.setAttribute('aria-label', 'Espaço de carta ' + (index + 1));
      const frame = element('div', 'html-game-ui__waifu-equip-card-frame');
      if (card) {
        const definition = WAIFU_CATALOG.find(item => item.id === card.waifuId);
        const intimacy = this.game?.waifuIntimacy?.getProgress(card.instanceId);
        const art = createWaifuCardArt({
          card: { ...definition, ...card, intimacyLevel: intimacy?.level || 1 },
          imageClass: 'html-game-ui__waifu-equip-card-image',
          alt: 'Carta equipada: ' + (card.name || definition?.name || 'Waifu')
        });
        frame.setAttribute('role', 'button');
        frame.setAttribute('tabindex', '0');
        frame.setAttribute('aria-label', 'Ver detalhes de ' + (card.name || definition?.name || 'Waifu'));
        frame.addEventListener('click', () => this.openWaifuCardDetails(card));
        frame.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          this.openWaifuCardDetails(card);
        });
        frame.append(art.node);
        slot.append(frame);
        slot.append(imageButton('REMOVER', null, () => this.unequipWaifu(index), 'html-game-ui__waifu-equip-equip html-game-ui__profile-action'));
        slot.append(imageButton('DETALHES', null, () => this.openWaifuCardDetails(card), 'html-game-ui__waifu-equip-equip html-game-ui__waifu-equip-details-button html-game-ui__profile-action'));
      } else {
        slot.append(element('span', 'html-game-ui__waifu-equip-slot-label', 'CARTA ' + (index + 1)));
        slot.append(imageButton('EQUIPAR', null, () => this.owner.openPanel('waifus', { waifuSlot: index }), 'html-game-ui__waifu-equip-equip html-game-ui__profile-action'));
      }
      this.waifuEquipSlots.append(slot);
    }
    this.waifuEquipList.replaceChildren();
    const selectedIndex = this.waifuEquipSelectedInstanceId
      ? equipped.findIndex(card => card?.instanceId === this.waifuEquipSelectedInstanceId)
      : -1;
    this.renderWaifuPassiveSummary(equipped, selectedIndex >= 0 ? selectedIndex : null);
  }

  renderWaifuPassiveSummary(equipped, selectedIndex = null) {
    if (selectedIndex !== null) {
      this.waifuEquipSelectedInstanceId = equipped[selectedIndex]?.instanceId || null;
      return this.renderWaifuPassiveDetails(equipped, selectedIndex);
    }
    this.waifuEquipSelectedInstanceId = null;
    const formatNumber = value => {
      const number = Number(value);
      return Number.isFinite(number) ? number.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '0';
    };
    const formatSigned = value => {
      const number = Number(value) || 0;
      return (number > 0 ? '+' : '') + formatNumber(number);
    };
    const statLabels = {
      attack: 'Ataque', defense: 'Defesa', penetration: 'Penetração',
      attackSpeed: 'Velocidade de ataque', movementSpeed: 'Velocidade de movimento',
      maxHealth: 'Vida máxima', maxEnergy: 'Energia máxima',
      healthRegen: 'Regeneração de vida', energyRegen: 'Regeneração de energia',
      tenacity: 'Tenacidade', skillPower: 'Poder da habilidade'
    };
    const content = element('div', 'html-game-ui__waifu-equip-details-content');
    content.append(element('div', 'html-game-ui__waifu-equip-details-heading', 'BÔNUS DAS CARTAS EQUIPADAS'));

    const intimacyLevel = instanceId => this.game?.waifuIntimacy?.getProgress(instanceId)?.level || 1;
    const modifiers = aggregatePassiveAbilities(
      equipped,
      waifuId => WAIFU_CATALOG.find(item => item.id === waifuId),
      intimacyLevel
    );
    let hasValues = false;

    for (const [stat, label] of Object.entries(statLabels)) {
      const modifier = modifiers[stat];
      if (!modifier) continue;
      for (const mode of ['flat', 'percent']) {
        const value = Number(modifier[mode]) || 0;
        if (!value) continue;
        const row = element('div', 'html-game-ui__waifu-equip-passive-row');
        row.append(element('span', 'html-game-ui__waifu-equip-passive-value',
          label + ' ' + formatSigned(value) + (mode === 'percent' ? '%' : '')));
        content.append(row);
        hasValues = true;
      }
    }

    for (const card of equipped || []) {
      if (!card?.instanceId) continue;
      const definition = WAIFU_CATALOG.find(item => item.id === card.waifuId);
      const qualityId = card.quality || 'D';
      const level = intimacyLevel(card.instanceId);
      for (const passive of definition?.passiveAbilities || []) {
        const combat = passive.combatEffect;
        let label = '';
        let value = null;
        if (combat?.type === 'damage-to-energy' && Number.isFinite(combat.amount)) {
          value = getIntimacyEffectValue({ type: 'gain-energy', amount: combat.amount }, qualityId, level)?.total ?? combat.amount;
          label = 'Energia ' + formatSigned(value) + ' por golpe recebido';
        } else if (combat?.type === 'damage-vs-marked' && Number.isFinite(combat.bonus)) {
          value = getIntimacyEffectValue({ type: 'damage-modifier', mode: 'flat', value: combat.bonus }, qualityId, level)?.total ?? combat.bonus;
          label = 'Dano ' + formatSigned(value) + ' contra inimigos marcados';
        } else if (combat?.type === 'damage-per-kill' && Number.isFinite(combat.bonusPerStack)) {
          value = getIntimacyEffectValue({ type: 'damage-modifier', mode: 'flat', value: combat.bonusPerStack }, qualityId, level)?.total ?? combat.bonusPerStack;
          const maximum = value * Math.max(1, Number(combat.maxStacks) || 1);
          label = 'Dano ' + formatSigned(value) + ' por eliminação · máximo ' + formatSigned(maximum);
        }
        if (!label) continue;
        const row = element('div', 'html-game-ui__waifu-equip-passive-row');
        row.append(element('span', 'html-game-ui__waifu-equip-passive-value', label));
        content.append(row);
        hasValues = true;
      }
    }

    if (!hasValues) {
      content.append(element('p', 'html-game-ui__waifu-equip-passive-empty', 'Nenhum bônus passivo ativo.'));
    }
    this.waifuEquipDetails.replaceChildren(content);
    this.waifuEquipDetails.hidden = false;
  }

  renderWaifuPassiveDetails(equipped, selectedIndex) {
    const formatNumber = value => {
      const number = Number(value);
      return Number.isFinite(number) ? number.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '0';
    };
    const formatSigned = value => {
      const number = Number(value) || 0;
      return (number > 0 ? '+' : '') + formatNumber(number);
    };
    const statLabels = {
      attack: 'Ataque', defense: 'Defesa', penetration: 'Penetração',
      attackSpeed: 'Velocidade de ataque', movementSpeed: 'Velocidade de movimento',
      maxHealth: 'Vida máxima', maxEnergy: 'Energia máxima',
      healthRegen: 'Regeneração de vida', energyRegen: 'Regeneração de energia',
      tenacity: 'Tenacidade', skillPower: 'Poder da habilidade'
    };
    const content = element('div', 'html-game-ui__waifu-equip-details-content');
    content.append(element('div', 'html-game-ui__waifu-equip-details-heading', selectedIndex === null ? 'STATUS DAS PASSIVAS' : 'PASSIVAS · ' + (equipped[selectedIndex]?.name || 'WAIFU')));
    let hasPassive = false;

    const selectedCards = selectedIndex === null ? equipped : [equipped[selectedIndex]];
    for (const card of selectedCards) {
      if (!card?.instanceId) continue;
      const definition = WAIFU_CATALOG.find(item => item.id === card.waifuId);
      const passives = definition?.passiveAbilities || [];
      if (!passives.length) continue;
      const intimacy = this.game?.waifuIntimacy?.getProgress(card.instanceId) || { level: 1 };
      const qualityId = card.quality || 'D';
      const intimacyLevel = intimacy.level || 1;
      const group = element('section', 'html-game-ui__waifu-equip-passive-group');
      group.append(element('div', 'html-game-ui__waifu-equip-details-title', card.name || definition.name));
      const rows = element('div', 'html-game-ui__waifu-equip-passive-values');

      for (const passive of passives) {
        const values = [];
        const addStat = effect => {
          if (!effect?.stat || !Number.isFinite(effect.value)) return;
          const scaledEffect = { ...effect, type: 'modify-stat' };
          const scaled = getIntimacyEffectValue(scaledEffect, qualityId, intimacyLevel);
          values.push((statLabels[effect.stat] || effect.stat) + ' ' +
            formatSigned(scaled?.total ?? effect.value) + (effect.mode === 'percent' ? '%' : ''));
        };
        const addEnergy = effect => {
          if (!effect || effect.type !== 'gain-energy' || !Number.isFinite(effect.amount)) return;
          const scaled = getIntimacyEffectValue(effect, qualityId, intimacyLevel);
          values.push('Energia ' + formatSigned(scaled?.total ?? effect.amount));
        };
        const combat = passive.combatEffect;
        if (combat?.type === 'damage-to-energy' && Number.isFinite(combat.amount)) {
          const scaled = getIntimacyEffectValue({ type: 'gain-energy', amount: combat.amount }, qualityId, intimacyLevel);
          values.push('Energia ' + formatSigned(scaled?.total ?? combat.amount) + ' por golpe recebido');
        } else if (combat?.type === 'damage-vs-marked' && Number.isFinite(combat.bonus)) {
          const scaled = getIntimacyEffectValue({ type: 'damage-modifier', mode: 'flat', value: combat.bonus }, qualityId, intimacyLevel);
          values.push('Dano ' + formatSigned(scaled?.total ?? combat.bonus) + ' contra marcados');
        } else if (combat?.type === 'damage-per-kill' && Number.isFinite(combat.bonusPerStack)) {
          const scaled = getIntimacyEffectValue({ type: 'damage-modifier', mode: 'flat', value: combat.bonusPerStack }, qualityId, intimacyLevel);
          const perStack = scaled?.total ?? combat.bonusPerStack;
          values.push('Dano ' + formatSigned(perStack) + ' por eliminação · máx. ' +
            formatSigned(perStack * Math.max(1, Number(combat.maxStacks) || 1)));
        } else {
          addStat(passive.effect);
          for (const effect of [...(passive.effects || []), ...(passive.modifiers || [])]) {
            addStat(effect);
            addEnergy(effect);
            if (effect?.type === 'damage-modifier' && Number.isFinite(effect.value)) {
              const scaled = getIntimacyEffectValue(effect, qualityId, intimacyLevel);
              values.push('Dano ' + formatSigned(scaled?.total ?? effect.value));
            }
          }
        }
        const uniqueValues = [...new Set(values)];
        if (!uniqueValues.length) continue;
        hasPassive = true;
        const row = element('div', 'html-game-ui__waifu-equip-passive-row');
        row.append(
          element('span', 'html-game-ui__waifu-equip-passive-name', passive.name),
          element('span', 'html-game-ui__waifu-equip-passive-value', uniqueValues.join(' · '))
        );
        rows.append(row);
      }
      if (rows.children.length) group.append(rows), content.append(group);
    }

    if (!hasPassive) {
      content.append(element('p', 'html-game-ui__waifu-equip-passive-empty', 'Nenhum status passivo cadastrado.'));
    }
    if (selectedIndex !== null) {
      content.append(imageButton('TODAS AS CARTAS', null,
        () => this.renderWaifuPassiveSummary(equipped),
        'html-game-ui__waifu-equip-details-back html-game-ui__profile-action'));
    }
    this.waifuEquipDetails.replaceChildren(content);
    this.waifuEquipDetails.hidden = false;
  }
  openWaifuCardDetails(card) {
    const instanceId = card?.instanceId || card?.instanceIds?.find(Boolean);
    if (!instanceId) return false;
    const collectionCard = (this.game?.waifuCollection || []).find(item => item?.instanceId === instanceId);
    const sourceCard = collectionCard || card;
    const definition = WAIFU_CATALOG.find(item => item.id === sourceCard?.waifuId || item.id === card?.waifuId);
    if (!definition?.cardAsset) return false;
    const intimacy = this.game?.waifuIntimacy?.getProgress(instanceId);
    const entry = {
      ...definition,
      ...sourceCard,
      id: instanceId,
      instanceId,
      category: 'waifu',
      name: sourceCard.name || definition.name,
      cardAsset: definition.cardAsset,
      description: definition.description || '',
      role: definition.role,
      activeAbility: definition.activeAbility,
      passiveAbilities: definition.passiveAbilities || [],
      quality: sourceCard.quality || card.quality || 'D',
      intimacyLevel: intimacy?.level || card.intimacyLevel || 1
    };
    this.owner.openPanel('waifu-card-details', { waifuCard: entry });
    return true;
  }

  buildWaifuSelection() {
    if (!this.waifuGalleryHost) return;
    this.waifuGalleryHost.classList.add('html-game-ui__waifu-selection');
    const equipment = this.game?.waifuEquipment;
    const equipped = equipment?.getEquippedSlots?.() || [];
    const housedCards = (this.game?.waifuHouse?.getSlots?.() || [])
      .map(slot => slot?.card)
      .filter(Boolean);
    const signature = JSON.stringify({
      slot: this.waifuSlot,
      equipped: equipped.map(card => card ? [card.instanceId, card.waifuId, card.quality] : null),
      housed: housedCards.map(card => {
        const intimacy = this.game?.waifuIntimacy?.getProgress(card.instanceId);
        return [card.instanceId, card.waifuId, card.name, card.quality, intimacy?.level || 1];
      })
    });
    if (signature === this.waifuSelectionSignature && this.waifuGalleryHost.children.length > 0) return;
    this.waifuSelectionSignature = signature;
    this.waifuGalleryHost.replaceChildren();
    this.addText(this.waifuGalleryHost, 'html-game-ui__waifu-selection-title', 'ESCOLHA UMA CARTA DA CASA PARA EQUIPAR');
    const grid = element('div', 'html-game-ui__waifu-selection-grid');
    const slotSpecies = equipped[this.waifuSlot]?.waifuId || null;
    const available = housedCards.filter(card =>
      card.instanceId &&
      !equipped.some((item, index) => index !== this.waifuSlot && item?.instanceId === card.instanceId) &&
      (!equipped.some((item, index) => index !== this.waifuSlot && item?.waifuId === card.waifuId) ||
        card.waifuId === slotSpecies));
    if (!available.length) {
      grid.append(element('p', 'html-game-ui__card-empty', 'Nenhuma carta disponível na Casa. Adicione cartas à Casa antes de equipar.'));
    }
    for (const card of available) {
      const definition = WAIFU_CATALOG.find(item => item.id === card.waifuId);
      if (!definition || !WAIFU_CARD_ASSETS[card.waifuId]) continue;
      const tile = element('div', 'html-game-ui__waifu-selection-card');
      const intimacy = this.game?.waifuIntimacy?.getProgress(card.instanceId);
      const art = createWaifuCardArt({
        card: { ...definition, ...card, intimacyLevel: intimacy?.level || 1 },
        alt: 'Carta de ' + (card.name || definition.name)
      });
      tile.append(art.node, element('span', 'html-game-ui__card-name', card.name || definition.name));
      tile.append(imageButton('EQUIPAR', null, () => {
        const result = equipment?.equip(card.instanceId, this.waifuSlot);
        if (!result?.changed) return;
        this.owner.panelHistory.clear();
        this.owner.openPanel('profile', { pushHistory: false, page: 2 });
      }, 'html-game-ui__waifu-selection-equip html-game-ui__cage-action'));
      grid.append(tile);
    }
    this.waifuGalleryHost.append(grid);
  }

  equipWaifu(instanceId, slot = null) {
    const result = this.game?.waifuEquipment?.equip?.(instanceId, slot);
    if (!result?.changed) return false;
    return true;
  }

  unequipWaifu(slot) {
    const result = this.game?.waifuEquipment?.unequip?.(slot);
    if (!result?.changed) return false;
    this.owner.refresh();
    return true;
  }

  allocateStat(key) {
    const player = this.game?.player;
    if (!player || !Object.hasOwn(this.pendingStatPoints || {}, key)) return false;
    const pendingTotal = Object.values(this.pendingStatPoints).reduce((sum, value) => sum + value, 0);
    if (pendingTotal >= player.statPoints) return false;
    this.pendingStatPoints[key] += 1;
    this.refreshProfileData();
    return true;
  }

  removePendingStat(key) {
    if (!Object.hasOwn(this.pendingStatPoints || {}, key) || this.pendingStatPoints[key] < 1) return false;
    this.pendingStatPoints[key] -= 1;
    this.refreshProfileData();
    return true;
  }

  confirmPendingStats() {
    const player = this.game?.player;
    if (!player) return false;
    const pendingTotal = Object.values(this.pendingStatPoints).reduce((sum, value) => sum + value, 0);
    if (!pendingTotal || pendingTotal > player.statPoints) return false;
    for (const [key, count] of Object.entries(this.pendingStatPoints)) {
      for (let index = 0; index < count; index += 1) {
        if (!player.allocateStat(key)) return false;
      }
    }
    this.pendingStatPoints = Object.fromEntries(Object.keys(PLAYER_ATTRIBUTES).map(key => [key, 0]));
    this.game.persistProgress?.();
    this.refreshProfileData();
    return true;
  }

  refreshAttributeDetails() {
    if (!this.attributeDetails) return;
    const key = this.selectedAttribute;
    if (key === this.attributeDetailsKey) return;
    this.attributeDetailsKey = key;
    this.attributeDetails.replaceChildren();
    for (const row of this.statRows || []) {
      const selected = row.key === key;
      if (row.row.classList.contains('is-selected') !== selected) row.row.classList.toggle('is-selected', selected);
      const expanded = String(selected);
      if (row.row.getAttribute('aria-expanded') !== expanded) row.row.setAttribute('aria-expanded', expanded);
    }
    if (!key || !PLAYER_ATTRIBUTES[key]) {
      this.attributeDetails.hidden = true;
      return;
    }
    const definition = PLAYER_ATTRIBUTES[key];
    this.attributeDetails.hidden = false;
    this.attributeDetails.append(
      element('div', 'html-game-ui__attribute-details-title', definition.label),
      element('div', 'html-game-ui__attribute-details-description', definition.description)
    );
    const effects = element('div', 'html-game-ui__attribute-effects');
    for (const [stat, amount] of Object.entries(definition.effects)) {
      const formatted = stat === 'skillPower'
        ? '+' + Math.round(amount * 100) + '%'
        : ['attackSpeed', 'movementSpeed'].includes(stat)
          ? '+' + amount.toFixed(2) + 'x'
          : '+' + amount;
      effects.append(element('span', 'html-game-ui__attribute-effect',
        DERIVED_STAT_LABELS[stat] + ' ' + formatted));
    }
    this.attributeDetails.append(effects);
  }

  handleBack() {
    if (this.key === 'wardrobe') { this.wardrobePanel?.refresh(); return; }
    if (this.key === 'mailbox') { this.mailboxPanel?.refresh(); return; }
    if (this.key === 'statue-exchange') {
      if (this.statueExchangePanel && !this.statueExchangePanel.jailView.hidden) {
        this.statueExchangePanel.closeJail();
        return;
      }
      this.owner.goBackPanel();
      return;
    }
    if (this.key === 'house' && (this.houseMode === 'intimacy' || this.houseMode === 'intimacy-info')) { this.houseMode = 'actions'; this.renderHouse(); this.updateBackButton(); return; }
    if (this.key === 'house' && this.houseMode !== 'slots') {
      this.houseMode = 'slots'; this.houseSelectionSlot = null; this.houseActionSlot = null;
      this.renderHouse(); this.updateBackButton(); return;
    }
    if (this.key === 'bestiary' && this.waifuSlot !== null) { this.owner.goBackPanel(); return; }
    if (this.key === 'waifus' && this.waifuSlot !== null) { this.owner.goBackPanel(); return; }
    if (this.key === 'waifus') {
      if (this.cardGallery?.backToGallery()) {
        this.updateBackButton();
        return;
      }
      this.owner.goBackPanel();
      return;
    }
    if (this.key === 'bestiary') {
      if (this.cardGallery?.backToGallery()) {
        this.updateBackButton();
        return;
      }
      if (this.bestiaryMode !== 'categories') {
        this.cardGallery?.destroy();
        this.cardGallery = null;
        this.cardGalleryHost?.remove();
        this.cardGalleryHost = null;
        this.bestiaryMode = 'categories';
        this.buildBestiaryCategories();
        return;
      }
      this.owner.goBackPanel();
      return;
    }
    if (this.key === 'profile' && this.page > 0) {
      this.setPage(this.page - 1, 'backward');
      return;
    }
    this.owner.goBackPanel();
  }

  updateBackButton() {
    if (!this.backButton) return;
    let label = 'Voltar';
    let direction = this.definition.navigationStyle === 'cage' ? 'VOLTAR' : '‹';
    if (this.key === 'bestiary' && this.waifuSlot !== null) {
      label = 'Voltar ao equipamento';
    } else if (this.key === 'waifus' && this.waifuSlot !== null) {
      label = 'Voltar ao equipamento';
    } else if (this.key === 'waifu-card-details') {
      label = 'Voltar ao painel anterior';
    } else if (this.key === 'waifus') {
      label = this.cardGallery?.page === 'detail' ? 'Voltar à coleção de waifus' : 'Voltar ao menu';
    } else if (this.key === 'bestiary') {
      if (this.bestiaryMode === 'categories') {
        label = 'Voltar ao menu';
      } else if (this.cardGallery?.page === 'detail') {
        label = 'Voltar à categoria';
      } else {
        label = 'Voltar às categorias';
      }
    } else if (this.key === 'statue-exchange') {
      label = this.statueExchangePanel && !this.statueExchangePanel.jailView.hidden ? 'Voltar à estátua' : 'Voltar ao menu';
    } else if (this.key === 'house' && this.houseMode !== 'slots') {
      label = 'Voltar aos espaços da Casa';
    } else if (this.key === 'profile' && this.page === 0) {
      label = 'Voltar ao menu';
    } else if (this.key === 'profile') {
      label = 'Voltar à página anterior';
    } else if (this.key === 'menu') {
      label = 'Voltar ao jogo';
    } else {
      label = 'Voltar ao menu';
    }
    if (this.backButton.textContent !== direction) this.backButton.textContent = direction;
    if (this.backButton.getAttribute('aria-label') !== label) this.backButton.setAttribute('aria-label', label);
  }

  bindProfileSwipe() {
    let start = null;
    this.content.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' || event.target?.tagName === 'BUTTON') return;
      start = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
      if (event.target?.setPointerCapture && event.pointerId !== undefined) {
        try { event.target.setPointerCapture(event.pointerId); } catch { /* captura não suportada pelo navegador */ }
      }
    });
    this.content.addEventListener('pointerup', event => {
      if (!start || event.pointerType !== 'touch' || (start.pointerId !== undefined && event.pointerId !== start.pointerId)) return;
      const deltaX = event.clientX - start.x;
      const deltaY = event.clientY - start.y;
      start = null;
      if (Math.abs(deltaX) < 18 || Math.abs(deltaX) < Math.abs(deltaY) * 1.05) return;
      const direction = deltaX < 0 ? 'forward' : 'backward';
      this.setPage(this.page + (direction === 'forward' ? 1 : -1), direction);
    });
    this.content.addEventListener('pointercancel', () => { start = null; });
  }

  setPage(page, direction = 'forward') {
    const previous = this.page;
    this.page = Math.max(0, Math.min(2, page));
    this.profilePortraitFrame.hidden = false;
    this.statsPage.hidden = this.page !== 0;
    this.attributesPage.hidden = this.page !== 1;
    this.waifuEquipPage.hidden = this.page !== 2;
    for (const [index, button] of this.profileTabButtons.entries()) {
      const selected = index === this.page;
      button.setAttribute('aria-selected', String(selected));
      button.classList.toggle('is-active', selected);
    }
    if (previous !== this.page) {
      const active = this.page === 0 ? this.statsPage : this.page === 1 ? this.attributesPage : this.waifuEquipPage;
      active.scrollTop = 0;
      active.className = active.className.replace(/\s+is-entering-from-(?:left|right)/g, '')
        + (direction === 'forward' ? ' is-entering-from-right' : ' is-entering-from-left');
    }
    this.updateBackButton();
    if (this.page === 0 || this.page === 1) this.refreshProfileData();
    if (this.page === 2) this.buildWaifuEquipmentPage();
  }

  refreshProfileData() {
    const player = this.game?.player;
    if (!player || !this.summary) return;
    const required = Math.max(0, Number(this.game.progression?.getRequiredExperience(player.level)) || 0);
    const experience = Math.max(0, Number(player.experience) || 0);
    const progress = required > 0 ? Math.max(0, Math.min(1, experience / required)) : 0;
    const pendingTotal = Object.values(this.pendingStatPoints || {}).reduce((sum, value) => sum + value, 0);
    const points = player.statPoints - pendingTotal;
    const levelText = 'NÍVEL ' + player.level;
    const pointsText = 'PONTOS ' + points;
    const experienceText = formatCompactExperience(experience) + ' / ' + formatCompactExperience(required);
    const fullExperienceText = 'Experiência: ' + experience.toLocaleString('pt-BR') + ' / ' + required.toLocaleString('pt-BR');
    if (this.summaryLevel.textContent !== levelText) this.summaryLevel.textContent = levelText;
    if (this.summaryPoints.textContent !== pointsText) this.summaryPoints.textContent = pointsText;
    if (this.summaryExpValue.textContent !== experienceText) this.summaryExpValue.textContent = experienceText;
    if (this.summaryExpRow.title !== fullExperienceText) this.summaryExpRow.title = fullExperienceText;
    if (this.summaryTrack.getAttribute('aria-valuemax') !== String(required)) this.summaryTrack.setAttribute('aria-valuemax', String(required));
    if (this.summaryTrack.getAttribute('aria-valuenow') !== String(Math.min(experience, required))) this.summaryTrack.setAttribute('aria-valuenow', String(Math.min(experience, required)));
    if (this.summaryTrack.getAttribute('aria-valuetext') !== fullExperienceText) this.summaryTrack.setAttribute('aria-valuetext', fullExperienceText);
    const progressWidth = (progress * 100) + '%';
    if (this.summaryFill.style.width !== progressWidth) this.summaryFill.style.width = progressWidth;
    for (const key of ['health', 'energy']) {
      const current = Math.max(0, Number(player[key]) || 0);
      const maximum = Math.max(0, Number(player.stats[key === 'health' ? 'maxHealth' : 'maxEnergy']) || 0);
      const ratio = maximum > 0 ? Math.max(0, Math.min(1, current / maximum)) : 0;
      const bar = this.vitalsBars[key];
      const valueText = Math.round(current) + ' / ' + Math.round(maximum);
      const width = (ratio * 100) + '%';
      const ariaNow = String(Math.round(current));
      const ariaMax = String(Math.round(maximum));
      if (bar.value.textContent !== valueText) bar.value.textContent = valueText;
      if (bar.fill.style.width !== width) bar.fill.style.width = width;
      if (bar.fill.getAttribute('aria-valuenow') !== ariaNow) bar.fill.setAttribute('aria-valuenow', ariaNow);
      if (bar.fill.getAttribute('aria-valuemax') !== ariaMax) bar.fill.setAttribute('aria-valuemax', ariaMax);
    }
    for (const row of this.statRows) {
      const pending = this.pendingStatPoints?.[row.key] || 0;
      const valueText = STAT_UPGRADES[row.key].format(player.attributes[row.key]) + (pending ? ' +' + pending : '');
      if (row.value.textContent !== valueText) row.value.textContent = valueText;
      if (row.value.classList.contains('has-pending') !== (pending > 0)) row.value.classList.toggle('has-pending', pending > 0);
      const minusDisabled = pending < 1;
      const plusDisabled = player.statPoints - pendingTotal <= 0;
      if (row.minus.disabled !== minusDisabled) row.minus.disabled = minusDisabled;
      if (row.plus.disabled !== plusDisabled) row.plus.disabled = plusDisabled;
    }
    const confirmHidden = pendingTotal === 0;
    const confirmDisabled = pendingTotal === 0 || pendingTotal > player.statPoints;
    if (this.confirmStatsButton.hidden !== confirmHidden) this.confirmStatsButton.hidden = confirmHidden;
    if (this.confirmStatsButton.disabled !== confirmDisabled) this.confirmStatsButton.disabled = confirmDisabled;
    this.refreshAttributeDetails();
    for (const [key, node] of Object.entries(this.derivedStatValues || {})) {
      const value = player.stats[key];
      const valueText = key === 'skillPower'
        ? Math.round(value * 100) + '%'
        : key === 'attackSpeed'
          ? value.toFixed(2).replace('.', ',') + ' ataques/s'
          : key === 'movementSpeed'
            ? (player.speed / 150).toFixed(2).replace('.', ',') + ' m/s'
            : Number.isInteger(value) ? String(value) : value.toFixed(1);
      if (node.textContent !== valueText) node.textContent = valueText;
    }
  }

  refresh() {
    if (!this.node?.isConnected && !this.node?.parentNode) return;
    if (this.key === 'statue-exchange') {
      this.statueExchangePanel?.refresh();
      return;
    }
    if (this.key === 'demon-altar') { this.demonAltarPanel?.refresh(); return; }
    if (this.key === 'quest-dialogue') { this.questDialoguePanel?.refresh(); return; }
    if (this.key === 'house') {
      if (this.houseMode === 'slots') {
        const count = this.houseHost?.querySelector('.html-game-ui__house-count');
        const value = this.game.waifuHouse.getSlots().filter(slot => slot.instanceId).length + ' / 12';
        if (count && count.textContent !== value) count.textContent = value;
      } else if (this.houseMode === 'intimacy') {
        for (const gift of this.houseHost?.querySelectorAll('[data-gift-item-id]') || []) {
          const itemId = gift.getAttribute('data-gift-item-id');
          const count = this.game.itemInventory?.getQuantity(itemId) || 0;
          const countNode = gift.querySelector('[data-gift-count]');
          if (countNode && countNode.textContent !== String(count)) countNode.textContent = String(count);
          if (gift.disabled !== (count < 1)) gift.disabled = count < 1;
          const selected = this.selectedHouseGiftId === itemId;
          gift.setAttribute('aria-label', selected
            ? 'Selecionar ' + (ITEM_CATALOG[itemId]?.name || 'presente') + ' para escolher a quantidade, disponível ' + count
            : 'Selecionar ' + (ITEM_CATALOG[itemId]?.name || 'presente') + ', quantidade ' + count);
        }
        const quantityInput = this.houseHost?.querySelector('[data-gift-quantity]');
        const maximum = this.houseHost?.querySelector('.html-game-ui__intimacy-gift-maximum');
        const submit = this.houseHost?.querySelector('.html-game-ui__intimacy-gift-submit');
        if (quantityInput && this.selectedHouseGiftId) {
          const available = this.game.itemInventory?.getQuantity(this.selectedHouseGiftId) || 0;
          quantityInput.max = String(available);
          if (Number(quantityInput.value) > available) quantityInput.value = String(available);
          quantityInput.disabled = available < 1 || this.houseGiftPending;
          if (maximum) maximum.disabled = available < 1 || this.houseGiftPending;
          if (submit) submit.disabled = available < 1 || this.houseGiftPending;
        }
        this.updateBackButton();
      } else {
        this.updateBackButton();
      }
      return;
    }
    if (this.key === 'album') {
      this.albumPanel?.refresh();
      return;
    }
    if (this.key === 'achievements') {
      this.achievementsPanel?.refresh();
      return;
    }
    if (this.key === 'inventory') {
      this.inventoryPanel?.refresh();
      return;
    }
    if (this.key === 'shop') {
      this.shopPanel?.refresh();
      return;
    }
    if (this.key === 'waifus') {
      if (this.waifuSlot !== null) this.buildWaifuSelection();
      else this.renderWaifuCollection();
      this.updateBackButton();
      return;
    }
    if (this.key !== 'profile') return;
    const skin = this.owner.getSelectedSkin();
    const portrait = skin?.portrait ? asset(skin.portrait) : '';
    if (portrait && this.portrait.src !== new URL(portrait, document.baseURI).href) {
      this.profilePortraitFallback.hidden = false;
      this.portrait.src = portrait;
    }
    const portraitHidden = !portrait;
    const fallbackHidden = Boolean(portrait && this.portrait.complete && this.portrait.naturalWidth > 0);
    if (this.portrait.hidden !== portraitHidden) this.portrait.hidden = portraitHidden;
    if (this.profilePortraitFallback.hidden !== fallbackHidden) this.profilePortraitFallback.hidden = fallbackHidden;
    this.refreshProfileData();
    if (this.page === 2) this.buildWaifuEquipmentPage();
    this.updateBackButton();
  }

  destroy() {
    this.albumPanel?.destroy(); this.albumPanel = null;
    this.achievementsPanel?.destroy(); this.achievementsPanel = null;
    this.mailboxPanel?.destroy(); this.mailboxPanel = null;
    this.supportPanel?.destroy();
    this.supportPanel = null;
    this.wardrobePanel?.destroy();
    this.wardrobePanel = null;
    this.islandSelectionPanel?.destroy();
    this.islandSelectionPanel = null;
    this.statueExchangePanel?.destroy();
    this.statueExchangePanel = null;
    this.demonAltarPanel?.destroy();
    this.demonAltarPanel = null;
    this.questDialoguePanel?.destroy();
    this.questDialoguePanel = null;
    this.inventoryPanel?.destroy();
    this.inventoryPanel = null;
    this.shopPanel?.destroy();
    this.shopPanel = null;
    this.waifuCardDetailsPanel?.destroy();
    this.waifuCardDetailsPanel = null;
    this.cardGallery?.destroy();
    this.cardGallery = null;
    if (this.statRows) this.statRows.length = 0;
    this.node?.remove();
    this.node = null;
    this.owner = null;
    this.game = null;
  }
}
