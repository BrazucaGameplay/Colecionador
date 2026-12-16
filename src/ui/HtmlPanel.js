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
import IntimacyProgressionInfoPanel from './panels/IntimacyProgressionInfoPanel.js';
import WaifuCardDetailsPanel from './panels/WaifuCardDetailsPanel.js';

const WAIFU_CARD_ASSETS = Object.freeze(Object.fromEntries(WAIFU_CATALOG.map(card => [card.id, card.cardAsset])));
const UI = Object.freeze({
  button200: asset('assets/ui/buttons/botao_sem_ornamento_central_200x100.webp'),
  button300: asset('assets/ui/buttons/botao_sem_ornamento_central_300x100.webp'),
  button400: asset('assets/ui/buttons/botao_sem_ornamento_central_400x100.webp')
});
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
  inventory: ['INVENTÁRIO', 'Itens disponíveis', 'Itens obtidos durante a exploração. Presentes podem ser usados nas waifus armazenadas na Casa.'],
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
    this.definition = getPanelDefinition(key);
    const frame = createPanelFrame({
      key,
      definition: this.definition,
      onClose: () => owner.closePanel(),
      onBack: () => this.handleBack(),
      showBack: Boolean(this.definition.backable || (key === 'waifus' && waifuSlot !== null))
    });
    this.node = frame.node;
    this.art = frame.art;
    this.closeButton = frame.closeButton;
    this.backButton = frame.backButton;
    this.content = frame.content;
    if (key === 'profile') this.buildProfile(skin);
    else if (key === 'audio-settings') this.buildAudioSettings();
    else if (key === 'menu') this.buildMenu();
    else if (key === 'islands') this.buildIslandSelection();
    else if (key === 'house') this.buildHouse();
    else if (key === 'waifu-card-details') this.buildWaifuCardDetails();
    else if (key === 'statue-exchange') this.buildStatueExchange();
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
    const entries = [['Bestiário','bestiary'],['Jaula','waifus'],['Inventário','inventory'],['Casa','house'],['Ilhas','islands']];
    const grid = element('div', 'html-game-ui__menu-grid');
    for (const [label, key] of entries) {
      grid.append(imageButton(label, UI.button400, () => this.owner.openPanel(key)));
    }
    this.content.append(grid);
    const audio = imageButton('ÁUDIO', null, () => this.owner.openPanel('audio-settings'), 'html-game-ui__audio-settings-button');
    this.content.append(audio);
    const monitor = imageButton('FPS', null, () => {
      const target = this.owner.scene.scene.get('Game')?.performanceMonitor;
      const enabled = !Boolean(target?.enabled);
      target?.setEnabled(enabled);
      monitor.setAttribute('aria-pressed', String(enabled));
      monitor.querySelector('span').textContent = enabled ? 'FPS ON' : 'FPS';
    }, 'html-game-ui__fps-button');
    monitor.setAttribute('aria-pressed', 'false');
    this.content.append(monitor);
  }


  buildIslandSelection() {
    this.islandSelectionPanel = new IslandSelectionPanel(this.game, this.content, {
      onSelect: islandId => {
        if (islandId === this.game?.activeIslandId) { this.owner.closePanel(); return; }
        this.game?.worldTransition?.travelTo(islandId);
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
    if (this.key === 'inventory') { this.buildInventory(); return; }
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
      ['Monstros', 'monsters', 'html-game-ui__bestiary-monsters'],
      ['Boss', 'bosses', 'html-game-ui__bestiary-bosses'],
      ['Waifus', 'waifus', 'html-game-ui__bestiary-waifus']
    ];
    for (const [label, category, className] of options) {
      const choice = imageButton(label, null, () => this.openBestiaryCategory(category), className);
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

  buildInventory() {
    this.inventoryList = element('div', 'html-game-ui__inventory-list');
    this.inventoryEmpty = element('div', 'html-game-ui__inventory-empty', 'Seu inventário está vazio.');
    this.inventoryItems = element('div', 'html-game-ui__inventory-items');
    this.inventoryDetails = element('section', 'html-game-ui__inventory-details');
    this.inventoryDetails.hidden = true;
    this.inventoryRows = new Map();
    this.inventoryDetailItemId = null;
    this.selectedInventoryItemId = null;
    this.inventoryList.append(this.inventoryEmpty, this.inventoryItems);
    this.content.append(this.inventoryList);
    this.renderInventory();
  }

  renderInventory() {
    if (!this.inventoryList) return;
    const ownedItems = Object.values(ITEM_CATALOG)
      .map(item => ({ item, quantity: this.game?.itemInventory?.getQuantity(item.id) || 0 }))
      .filter(entry => entry.quantity > 0);
    const ownedIds = new Set(ownedItems.map(({ item }) => item.id));

    for (const [itemId, row] of this.inventoryRows) {
      if (ownedIds.has(itemId)) continue;
      row.remove();
      this.inventoryRows.delete(itemId);
    }
    if (this.selectedInventoryItemId && !ownedIds.has(this.selectedInventoryItemId)) {
      this.selectedInventoryItemId = null;
    }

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
        row.setAttribute('aria-label', item.name + ', quantidade ' + quantity);
        row.addEventListener('click', () => {
          this.selectedInventoryItemId = this.selectedInventoryItemId === item.id ? null : item.id;
          this.renderInventory();
        });
        this.inventoryRows.set(item.id, row);
        this.inventoryItems.append(row);
      }

      const quantityText = String(quantity);
      if (row.quantityNode.textContent !== quantityText) row.quantityNode.textContent = quantityText;
      const selected = this.selectedInventoryItemId === item.id;
      row.classList.toggle('is-selected', selected);
      if (row.getAttribute('aria-pressed') !== String(selected)) {
        row.setAttribute('aria-pressed', String(selected));
      }
    }

    const selectedEntry = ownedItems.find(({ item }) => item.id === this.selectedInventoryItemId);
    this.inventoryEmpty.hidden = ownedItems.length > 0;
    this.inventoryItems.hidden = ownedItems.length === 0;
    this.inventoryList.classList.toggle('is-detail', Boolean(selectedEntry));
    if (selectedEntry) {
      if (this.inventoryDetails.parentNode !== this.inventoryList) {
        this.inventoryList.append(this.inventoryDetails);
      }
      this.inventoryDetails.hidden = false;
      if (this.inventoryDetailItemId !== selectedEntry.item.id) {
        this.inventoryDetails.replaceChildren(
          element('div', 'html-game-ui__inventory-item-description', selectedEntry.item.description)
        );
        this.inventoryDetailItemId = selectedEntry.item.id;
      }
    } else {
      this.inventoryDetails.remove();
      this.inventoryDetails.hidden = true;
      if (this.inventoryDetailItemId !== null) {
        this.inventoryDetails.replaceChildren();
        this.inventoryDetailItemId = null;
      }
    }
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
    this.stopHouseGiftPress();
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
    if (definition?.description) details.append(element('p', 'html-game-ui__house-action-biography', definition.description));
    if (definition?.description) {
      details.append(element('p', 'html-game-ui__house-action-biography', definition.description));
    }
    details.append(progress);
    const skills = element('div', 'html-game-ui__house-action-skills');
    const formatSigned = value => {
      const number = Number(value) || 0;
      return (number > 0 ? '+' : '') + formatNumber(number);
    };
    const statLabels = {
      attack: 'Ataque', defense: 'Defesa', penetration: 'Penetração',
      attackSpeed: 'Velocidade de ataque', movementSpeed: 'Velocidade de movimento',
      maxHealth: 'Vida máxima', maxEnergy: 'Energia máxima',
      healthRegen: 'Regeneração de vida', energyRegen: 'Regeneração de energia'
    };
    const appendSkill = ({ name, description, statLabel, base, bonus, unit = '', valueText }) => {
      const item = element('section', 'html-game-ui__house-action-skill');
      item.append(element('h4', 'html-game-ui__house-action-skill-name', name || 'Habilidade'));
      if (description) item.append(element('p', 'html-game-ui__house-action-skill-description', description));
      if (valueText !== undefined || statLabel) {
        const value = element('p', 'html-game-ui__house-action-skill-value');
        value.textContent = (statLabel ? statLabel + ': ' : '') +
          (valueText !== undefined ? String(valueText) : String(base) + unit +
            (bonus !== undefined && Number(bonus) !== 0 ? ' +' + String(bonus) + unit : ''));
        item.append(value);
      }
      skills.append(item);
      return item;
    };
    if (definition?.activeAbility) {
      skills.append(element('h3', 'html-game-ui__house-action-group-title', 'HABILIDADE ATIVA'));
      const ability = definition.activeAbility;
      const scaledAbility = scaleLegacyAbilityValues(ability, qualityId, intimacy.level);
      if (Array.isArray(ability.effects)) {
        scaledAbility.effects = scaleAbilityEffects(ability.effects, qualityId, intimacy.level);
      }
      const activeSkill = appendSkill({
        name: ability.name,
        description: ability.flavorDescription || ''
      });
      const currentValues = buildActiveAbilityDescription(scaledAbility);
      if (currentValues) activeSkill.append(element('div', 'html-game-ui__house-action-skill-meta', currentValues));
    }
    const describePassiveDescriptor = descriptor => {
      if (descriptor.type === 'damage-modifier' && Number.isFinite(descriptor.value)) {
        const scaled = getIntimacyEffectValue(descriptor, qualityId, intimacy.level);
        const value = scaled?.total ?? descriptor.value;
        const unit = descriptor.mode === 'percent' ? '%' : '';
        const condition = descriptor.condition?.targetHasStatus === 'hecathria-ruin'
          ? ' contra inimigos afetados pelo Decreto da Ruína'
          : descriptor.condition?.sourceSpeciesIds?.length ? ' contra criaturas de gelo' : '';
        const label = descriptor.direction === 'incoming' || descriptor.value < 0
          ? 'Redução de dano recebido' : 'Modificador de dano';
        return label + condition + ': ' + formatSigned(value) + unit;
      }
      if (descriptor.type === 'gain-energy') {
        if (Number.isFinite(descriptor.amount)) {
          const scaled = getIntimacyEffectValue(descriptor, qualityId, intimacy.level);
          return '+' + formatNumber(scaled?.total ?? descriptor.amount) + ' de energia por ativação';
        }
        if (Number.isFinite(descriptor.ratioOfDamage)) {
          const cap = Number.isFinite(descriptor.maxPerHit) ? ' · máximo de ' + formatNumber(descriptor.maxPerHit) + ' por golpe' : '';
          return formatNumber(descriptor.ratioOfDamage * 100) + '% do dano convertido em energia' + cap;
        }
      }
      if (descriptor.type === 'apply-status') {
        const status = String(descriptor.status || 'efeito').replaceAll('-', ' ');
        const target = descriptor.target === 'self' ? 'na protagonista' :
          descriptor.target === 'area' ? 'na área' : 'no alvo';
        const scaled = scaleIntimacyEffect(descriptor, qualityId, intimacy.level);
        const duration = Number.isFinite(scaled.durationMs)
          ? ' por ' + formatNumber(scaled.durationMs / 1000) + ' s' : '';
        return 'Aplica ' + status + ' ' + target + duration;
      }
      return null;
    };
    const passiveAbilities = definition?.passiveAbilities || [];
    if (passiveAbilities.length) {
      skills.append(element('h3', 'html-game-ui__house-action-group-title html-game-ui__house-action-group-title--passive', 'HABILIDADES PASSIVAS'));
    }
    for (const passive of passiveAbilities) {
      const description = passive.flavorDescription || '';
      if (passive.combatEffect) {
        const combat = passive.combatEffect;
        const item = appendSkill({ name: passive.name, description });
        let summary = passive.statusSummary || 'Efeito passivo configurado';
        if (combat.type === 'damage-to-energy') {
          const scaled = getIntimacyEffectValue({ type: 'gain-energy', amount: combat.amount }, qualityId, intimacy.level);
          summary = '+' + formatNumber(scaled?.total ?? combat.amount) + ' de energia por golpe recebido';
        } else if (combat.type === 'damage-vs-marked') {
          const scaled = getIntimacyEffectValue({ type: 'damage-modifier', mode: 'flat', value: combat.bonus }, qualityId, intimacy.level);
          summary = 'Dano adicional contra inimigos marcados: +' + formatNumber(scaled?.total ?? combat.bonus);
        } else if (combat.type === 'damage-per-kill') {
          const scaled = getIntimacyEffectValue({ type: 'damage-modifier', mode: 'flat', value: combat.bonusPerStack }, qualityId, intimacy.level);
          const perStack = scaled?.total ?? combat.bonusPerStack;
          const maximum = perStack * Math.max(1, Number(combat.maxStacks) || 1);
          summary = 'Dano por eliminação: +' + formatNumber(perStack) +
            ' · máximo: +' + formatNumber(maximum) +
            ' · duração: ' + formatNumber((Number(combat.durationMs) || 0) / 1000) + ' s';
        }
        item.append(element('div', 'html-game-ui__house-action-skill-meta', summary));
        continue;
      }
      const descriptors = [
        ...(Array.isArray(passive.effects) ? passive.effects : []),
        ...(Array.isArray(passive.modifiers) ? passive.modifiers : [])
      ];
      if (descriptors.length) {
        const item = appendSkill({ name: passive.name, description });
        const summaries = descriptors.map(describePassiveDescriptor).filter(Boolean);
        item.append(element('div', 'html-game-ui__house-action-skill-meta',
          summaries.join(' · ') || passive.statusSummary || 'Efeito passivo configurado'));
        continue;
      }
      const effect = passive.effect;
      if (effect?.stat && Number.isFinite(effect.value)) {
        const scaled = getIntimacyEffectValue({ ...effect, type: 'modify-stat' }, qualityId, intimacy.level);
        const unit = effect.mode === 'percent' ? '%' : '';
        appendSkill({
          name: passive.name, description,
          statLabel: passive.valueDescription || statLabels[effect.stat] || effect.stat,
          valueText: formatSigned(scaled?.total ?? effect.value) + unit
        });
        continue;
      }
      appendSkill({ name: passive.name, description });
      const fallback = passive.statusSummary || passive.description;
      if (fallback) skills.lastChild.append(element('div', 'html-game-ui__house-action-skill-meta', fallback));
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
      imageButton('RETIRAR', null, () => {
        const result = this.game.waifuHouse.remove(slot.slotId);
        if (!result?.changed) return;
        this.houseMode = 'slots';
        this.houseActionSlot = null;
        this.renderHouse();
        this.updateBackButton();
      }, 'html-game-ui__house-action html-game-ui__house-action--danger'),
      imageButton('INTIMIDADE', null, () => { this.houseMode = 'intimacy'; this.renderHouse(); this.updateBackButton(); }, 'html-game-ui__house-action html-game-ui__house-action--secondary')
    );
    this.houseHost.append(buttons);
  }

  stopHouseGiftPress({ refresh = false } = {}) {
    const press = this.activeHouseGiftPress;
    if (!press) return;
    clearTimeout(press.delayId);
    clearInterval(press.repeatId);
    this.activeHouseGiftPress = null;
    if (refresh && this.houseMode === 'intimacy' && this.houseHost?.isConnected) this.renderHouse();
  }

  useHouseGift(instanceId, itemId) {
    const result = this.game?.giveGiftToWaifu?.(instanceId, itemId);
    if (!result?.changed) return false;
    this.selectedHouseGiftId = itemId;
    this.owner?.refresh();

    const progress = this.game?.waifuIntimacy?.getProgress(instanceId);
    if (progress && this.houseHost) {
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
    return true;
  }

  startHouseGiftPress(event, card, item, gift) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    this.stopHouseGiftPress();

    this.selectedHouseGiftId = item.id;
    for (const option of this.houseHost?.querySelectorAll('[data-gift-item-id]') || []) {
      const selected = option === gift;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    }

    const press = { button: gift, pointerId: event.pointerId, delayId: null, repeatId: null };
    this.activeHouseGiftPress = press;
    try { gift.setPointerCapture(event.pointerId); } catch {}

    if (!this.useHouseGift(card.instanceId, item.id)) {
      this.stopHouseGiftPress();
      return;
    }

    press.delayId = setTimeout(() => {
      if (this.activeHouseGiftPress !== press) return;
      press.repeatId = setInterval(() => {
        if (!gift.isConnected || (this.game?.itemInventory?.getQuantity(item.id) || 0) < 1) {
          this.stopHouseGiftPress({ refresh: true });
          return;
        }
        if (!this.useHouseGift(card.instanceId, item.id)) {
          this.stopHouseGiftPress({ refresh: true });
          return;
        }
        if ((this.game?.itemInventory?.getQuantity(item.id) || 0) < 1) {
          this.stopHouseGiftPress({ refresh: true });
        }
      }, 180);
    }, 420);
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
    const addBonus = (name, description, value, detail) => {
      const row = element('article', 'html-game-ui__intimacy-bonus');
      row.append(element('div', 'html-game-ui__intimacy-bonus-name', name));
      if (value) row.append(element('div', 'html-game-ui__intimacy-bonus-value', value));
      if (detail) row.append(element('div', 'html-game-ui__intimacy-bonus-detail', detail));
      bonusList.append(row);
    };
    const formatEffect = (name, description, effect) => {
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
      addBonus(name, description, label + ': ' + value + target + condition,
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
        formatEffect(ability.name, ability.flavorDescription || ability.description, effect);
      }
    }
    for (const passive of definition?.passiveAbilities || []) {
      const description = passive.flavorDescription || passive.description || '';
      const effects = passive.effect ? [{ ...passive.effect, type: 'modify-stat' }]
        : [...(Array.isArray(passive.effects) ? flattenEffects(passive.effects) : []),
           ...(Array.isArray(passive.modifiers) ? passive.modifiers : [])];
      const rendered = effects.filter(effect => getIntimacyCategory(effect))
        .map(effect => formatEffect(passive.name, description, effect)).some(Boolean);
      if (!rendered && (passive.statusSummary || passive.description)) {
        addBonus(passive.name, description, passive.statusSummary || passive.description,
          'Efeito sem valor numérico escalável na configuração atual.');
      }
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
      const action = element('span', 'html-game-ui__intimacy-gift-action', 'USAR');
      action.setAttribute('aria-hidden', 'true');
      gift.append(icon, itemDetails, count, action);
      gift.addEventListener('pointerdown', event => this.startHouseGiftPress(event, card, item, gift));
      const finishPress = event => {
        event.stopPropagation();
        if (this.activeHouseGiftPress?.button === gift) this.stopHouseGiftPress({ refresh: true });
      };
      gift.addEventListener('pointerup', finishPress);
      gift.addEventListener('pointercancel', finishPress);
      gift.addEventListener('lostpointercapture', finishPress);
      gift.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (event.detail !== 0) return;
        if (this.useHouseGift(card.instanceId, item.id)) this.renderHouse();
      });
      gift.addEventListener('contextmenu', event => event.preventDefault());
      giftOptions.append(gift);
    }
    gifts.append(giftOptions);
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
      tile.addEventListener('click', () => {
        // Uma unidade da pilha é colocada por toque; as cópias restantes continuam agrupadas.
        if (!this.game.waifuHouse.place(representative.instanceId, slot).changed) return;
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
    this.content.append(this.profilePortraitFrame);

    this.swipeHints = element('div', 'html-game-ui__swipe-hints');
    this.swipeHints.setAttribute('aria-hidden', 'true');
    this.swipeHints.append(
      element('span', 'html-game-ui__swipe-arrow html-game-ui__swipe-arrow--left', '‹'),
      element('span', 'html-game-ui__swipe-arrow html-game-ui__swipe-arrow--right', '›')
    );
    this.content.append(this.swipeHints);

    this.statsPage = element('div', 'html-game-ui__stats-page');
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
    this.statsPage.append(this.summary);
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
      const minus = imageButton('−', UI.button200, () => this.removePendingStat(key), 'html-game-ui__minus');
      const plus = imageButton('+', UI.button200, () => this.allocateStat(key), 'html-game-ui__plus');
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
    this.confirmStatsButton = imageButton('CONFIRMAR', UI.button300, () => this.confirmPendingStats(), 'html-game-ui__confirm-stats');
    this.confirmStatsButton.hidden = true;
    this.attributesSection.append(this.confirmStatsButton);
    this.statsPage.append(this.attributesSection);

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
    this.statsFooter = this.addText(this.statsPage, 'html-game-ui__profile-footer', 'Os atributos definem seus status de combate.');
    this.content.append(this.statsPage);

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
      this.refreshWaifuSkinButtons();
      return;
    }
    this.waifuEquipSignature = signature;
    this.waifuSkinButtons = [];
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
        slot.append(imageButton('REMOVER', UI.button200, () => this.unequipWaifu(index), 'html-game-ui__waifu-equip-equip'));
        slot.append(imageButton('DETALHES', UI.button200, () => this.openWaifuCardDetails(card), 'html-game-ui__waifu-equip-equip html-game-ui__waifu-equip-details-button'));
        for (const skin of (definition?.skin ? [definition.skin] : [])) {
          const skinSystem = this.game?.waifuAbilities;
          const active = skinSystem?.isSkinActive?.(skin.id) || false;
          const skinButton = imageButton(
            active ? 'LIGADO' : 'DESLIGADO',
            UI.button300,
            () => this.toggleWaifuSkin(skin.id),
            'html-game-ui__waifu-skin-toggle'
          );
          skinButton.skinId = skin.id;
          this.waifuSkinButtons.push(skinButton);
          skinButton.setAttribute('aria-pressed', String(active));
          skinButton.disabled = !(skinSystem?.canToggleSkin?.(skin.id) ??
            (skinSystem?.canActivateSkin?.(skin.id) === true && this.game?.player?.alive !== false));
          slot.append(skinButton);
        }
      } else {
        slot.append(element('span', 'html-game-ui__waifu-equip-slot-label', 'CARTA ' + (index + 1)));
        slot.append(imageButton('EQUIPAR', UI.button200, () => this.owner.openPanel('waifus', { waifuSlot: index }), 'html-game-ui__waifu-equip-equip'));
      }
      this.waifuEquipSlots.append(slot);
    }
    this.waifuEquipList.replaceChildren();
    const selectedIndex = this.waifuEquipSelectedInstanceId
      ? equipped.findIndex(card => card?.instanceId === this.waifuEquipSelectedInstanceId)
      : -1;
    this.renderWaifuPassiveSummary(equipped, selectedIndex >= 0 ? selectedIndex : null);
    this.refreshWaifuSkinButtons();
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
      content.append(imageButton('TODAS AS CARTAS', UI.button300,
        () => this.renderWaifuPassiveSummary(equipped),
        'html-game-ui__waifu-equip-details-back'));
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
      skin: definition.skin,
      quality: sourceCard.quality || card.quality || 'D',
      intimacyLevel: intimacy?.level || card.intimacyLevel || 1
    };
    this.owner.openPanel('waifu-card-details', { waifuCard: entry });
    return true;
  }

  refreshWaifuSkinButtons() {
    const skinSystem = this.game?.waifuAbilities;
    for (const button of this.waifuSkinButtons || []) {
      const skinId = button.skinId;
      const active = skinSystem?.isSkinActive?.(skinId) === true;
      const definition = WAIFU_CATALOG.find(item => item.skin?.id === skinId);
      const skin = definition?.skin;
      if (!skin) continue;
      const caption = active ? 'LIGADO' : 'DESLIGADO';
      const ariaLabel = skin.name + ': ' + (active ? 'Ligado' : 'Desligado');
      const pressed = String(active);
      const disabled = !(skinSystem?.canToggleSkin?.(skinId) ??
        (skinSystem?.canActivateSkin?.(skinId) === true && this.game?.player?.alive !== false));
      const labelNode = button.querySelector('span');
      if (labelNode.textContent !== caption) labelNode.textContent = caption;
      if (button.getAttribute('aria-label') !== ariaLabel) button.setAttribute('aria-label', ariaLabel);
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
      if (button.disabled !== disabled) button.disabled = disabled;
    }
  }

  toggleWaifuSkin(abilityId) {
    return this.owner.toggleWaifuSkin(abilityId);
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
      tile.append(imageButton('EQUIPAR', UI.button200, () => {
        const result = equipment?.equip(card.instanceId, this.waifuSlot);
        if (!result?.changed) return;
        this.owner.panelHistory.clear();
        this.owner.openPanel('profile', { pushHistory: false, page: 2 });
      }, 'html-game-ui__waifu-selection-equip'));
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
    let direction = '‹';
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
    this.profilePortraitFrame.hidden = this.page !== 0;
    this.statsPage.hidden = this.page !== 1;
    this.waifuEquipPage.hidden = this.page !== 2;
    if (previous !== this.page && this.page === 1) this.statsPage.scrollTop = 0;
    const active = this.page === 0 ? this.profilePortraitFrame : this.page === 1 ? this.statsPage : this.waifuEquipPage;
    if (previous !== this.page && active) {
      active.className = active.className
        .replace(/\s+is-entering-from-(?:left|right)/g, '')
        + (direction === 'forward' ? ' is-entering-from-right' : ' is-entering-from-left');
    }
    this.updateBackButton();
    if (this.page === 1) this.refreshProfileData();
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
            ? (player.speed / 75).toFixed(2).replace('.', ',') + ' m/s'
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
            ? 'Usar ' + (ITEM_CATALOG[itemId]?.name || 'presente') + ' novamente para presentear, quantidade ' + count
            : 'Selecionar ' + (ITEM_CATALOG[itemId]?.name || 'presente') + ', quantidade ' + count);
        }
        this.updateBackButton();
      } else {
        this.updateBackButton();
      }
      return;
    }
    if (this.key === 'inventory') {
      this.renderInventory();
      this.updateBackButton();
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
    this.stopHouseGiftPress();
    this.islandSelectionPanel?.destroy();
    this.islandSelectionPanel = null;
    this.statueExchangePanel?.destroy();
    this.statueExchangePanel = null;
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
