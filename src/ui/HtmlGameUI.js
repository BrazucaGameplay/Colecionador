import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../data/characters/CharacterSkinCatalog.js';
import CardGallery from './cards/CardGallery.js';
import PanelNavigationHistory from './PanelNavigationHistory.js';
import { getPanelDefinition } from './core/PanelRegistry.js';
import { createPanelFrame } from './frames/PanelFrame.js';
import { STAT_UPGRADES } from '../entities/Player.js';
import { DERIVED_STAT_LABELS, PLAYER_ATTRIBUTES } from '../data/player/PlayerAttributeConfig.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const HUD_PORTRAIT_DROP = 10;
const asset = path => BASE + path;
import { WAIFU_CATALOG, getIntimacyScaledValue } from '../data/waifus/catalog.js';
import { createWaifuCardArt } from '../rendering/cards/WaifuCardLayers.js';
import { ITEM_CATALOG } from '../data/items/catalog.js';
const WAIFU_CARD_ASSETS = Object.freeze(Object.fromEntries(WAIFU_CATALOG.map(card => [card.id, card.cardAsset])));
const UI = Object.freeze({
  button200: asset('assets/ui/buttons/botao_sem_ornamento_central_200x100.webp'),
  button300: asset('assets/ui/buttons/botao_sem_ornamento_central_300x100.webp'),
  button400: asset('assets/ui/buttons/botao_sem_ornamento_central_400x100.webp')
});
const INFO = Object.freeze({
  bestiary: ['BESTIÁRIO', 'Registros ainda não conectados', 'O catálogo de espécies será preenchido quando os encontros e as derrotas forem integrados ao sistema de bestiário.'],
  waifus: ['WAIFUS', 'Sistema de vínculos pendente', 'Este painel aguarda a integração dos cards, dos vínculos, dos presentes e das habilidades. Nenhum personagem ou bônus fictício será criado.'],
  inventory: ['INVENTÁRIO', 'Itens disponíveis', 'Itens obtidos durante a exploração. Presentes podem ser usados nas waifus armazenadas na Casa.'],
  house: ['CASA', 'Sistema ainda não implementado', 'A casa aguarda os sistemas de construção, melhorias e armazenamento. Abrir este painel não consome recursos nem altera o mundo.']
});

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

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

/**
 * Native HTML layer for screen-space panels and player portraits.
 * Gameplay rendering, the menu trigger and status bars remain in Phaser.
 */
export default class HtmlGameUI {
  constructor(scene, {
    openMenu = () => {},
    openProfile = () => {},
    onPanelVisibilityChange = () => {}
  } = {}) {
    this.scene = scene;
    this.gameScene = scene.scene.get('Game');
    this.openMenu = openMenu;
    this.openProfile = openProfile;
    this.onPanelVisibilityChange = onPanelVisibilityChange;
    this.activePanel = null;
    this.panelHistory = new PanelNavigationHistory();
    this.page = 0;
    this.lastPortrait = '';
    this.root = element('div', 'html-game-ui');
    this.root.setAttribute('aria-label', 'Interface do jogo');
    this.root.setAttribute('data-html-game-ui', 'true');

    const parent = document.getElementById('game');
    if (!parent) throw new Error('Container #game não encontrado para a interface HTML.');
    parent.append(this.root);

    this.portraitButton = element('button', 'html-game-ui__hud-portrait');
    this.portraitButton.type = 'button';
    this.portraitButton.setAttribute('aria-label', 'Abrir perfil do personagem');
    this.portraitFallback = element('span', 'html-game-ui__portrait-fallback');
    this.portraitFallback.setAttribute('aria-hidden', 'true');
    this.portraitImage = element('img', 'html-game-ui__portrait-image');
    this.portraitImage.alt = 'Retrato do personagem';
    this.portraitImage.draggable = false;
    this.portraitImage.addEventListener('load', () => { this.portraitFallback.hidden = true; });
    this.portraitImage.addEventListener('error', () => { this.portraitFallback.hidden = false; });
    this.portraitButton.append(this.portraitFallback, this.portraitImage);
    this.portraitButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.portraitButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.openProfile();
    });
    this.root.append(this.portraitButton);

    this.layout();
    this.refresh();
  }

  getSelectedSkin() {
    return this.gameScene?.skinManager?.getSelectedDefinition?.() || CHARACTER_SKINS[DEFAULT_CHARACTER_SKIN];
  }

  refresh() {
    if (!this.root) return;
    const skin = this.getSelectedSkin();
    const portrait = skin?.portrait ? asset(skin.portrait) : '';
    if (portrait && portrait !== this.lastPortrait) {
      this.portraitImage.src = portrait;
      this.lastPortrait = portrait;
    }
    this.portraitButton.hidden = !portrait;
    if (!portrait) this.portraitFallback.hidden = false;
    this.activePanel?.refresh?.();
  }

  toggleManualAbility(abilityId) {
    const result = this.gameScene?.waifuAbilities?.toggleSkin?.(abilityId);
    if (!result?.changed) return false;
    this.refresh();
    return true;
  }

  layout() {
    if (!this.root || !this.scene) return;
    const width = this.scene.scale.width;
    const barWidth = Math.min(220, width * 0.58);
    const barHeight = barWidth * 201 / 600;
    this.portraitButton.style.bottom = Math.max(0, barHeight + 12 - HUD_PORTRAIT_DROP) + 'px';
  }

  isUiPointer(x, y) {
    if (this.activePanel) return true;
    if (!this.portraitButton || this.portraitButton.hidden || !this.scene) return false;
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const barWidth = Math.min(220, width * 0.58);
    const barHeight = barWidth * 201 / 600;
    const centerY = height - barHeight - 6 - 54 + HUD_PORTRAIT_DROP;
    if (Math.abs(x - width / 2) <= 40 && Math.abs(y - centerY) <= 52) return true;
    return false;
  }

  openPanel(key, { pushHistory = true, waifuSlot = null, page = 0 } = {}) {
    getPanelDefinition(key);
    const previousPanel = this.activePanel;
    const previousKey = previousPanel?.key;
    if (pushHistory && previousPanel && previousKey !== key) {
      this.panelHistory.push({ key: previousKey, page: previousPanel.page, waifuSlot: previousPanel.waifuSlot });
    }
    // Troca atômica: substituir o conteúdo não fecha nem reabre o modal.
    this.closePanel({ clearHistory: false, notifyVisibility: false });
    const shade = element('div', 'html-game-ui__shade');
    shade.addEventListener('pointerdown', event => {
      if (event.target === shade) this.closePanel();
      event.stopPropagation();
    });
    const skin = this.getSelectedSkin();
    const panel = new HtmlPanel(this, key, skin, { waifuSlot, page });
    this.activePanel = panel;
    shade.append(panel.node);
    this.root.append(shade);
    // Every replacement is a modal ownership boundary: discard world pointers even when a panel was already open.
    this.onPanelVisibilityChange(true);
    panel.refresh();
  }

  goBackPanel() {
    const previousPanel = this.panelHistory.pop();
    if (previousPanel) {
      this.openPanel(previousPanel.key, { pushHistory: false, waifuSlot: previousPanel.waifuSlot, page: previousPanel.page });
      return;
    }
    this.closePanel();
  }

  closePanel({ clearHistory = true, notifyVisibility = true } = {}) {
    const hadActivePanel = Boolean(this.activePanel);
    this.activePanel?.destroy();
    this.activePanel = null;
    if (clearHistory) this.panelHistory.clear();
    this.root?.querySelector('.html-game-ui__shade')?.remove();
    if (hadActivePanel && notifyVisibility) this.onPanelVisibilityChange(false);
  }

  destroy() {
    this.closePanel();
    this.portraitButton?.remove();
    this.root?.remove();
    this.root = null;
    this.portraitButton = null;
    this.portraitImage = null;
    this.gameScene = null;
    this.onPanelVisibilityChange = null;
    this.scene = null;
  }
}

class HtmlPanel {
  constructor(owner, key, skin, { waifuSlot = null, page = 0 } = {}) {
    this.owner = owner;
    this.game = owner.gameScene;
    this.key = key;
    this.waifuSlot = waifuSlot;
    this.page = page;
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
    else if (key === 'menu') this.buildMenu();
    else if (key === 'house') this.buildHouse();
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
    const entries = [['Bestiário','bestiary'],['Jaula','waifus'],['Inventário','inventory'],['Casa','house']];
    const grid = element('div', 'html-game-ui__menu-grid');
    for (const [label, key] of entries) {
      grid.append(imageButton(label, UI.button400, () => this.owner.openPanel(key)));
    }
    this.content.append(grid);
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

  buildInfo() {
    if (this.key === 'inventory') { this.buildInventory(); return; }
    if (this.key === 'waifus') {
      this.waifuGalleryHost = element('div', 'html-game-ui__card-gallery-host');
      this.content.append(this.waifuGalleryHost);
      if (this.waifuSlot !== null) this.buildWaifuSelection();
      else {
        this.cardGallery = new CardGallery(this.waifuGalleryHost, { entries: [], category: 'waifus', layout: this.definition.grid });
        this.renderWaifuCollection();
      }
      return;
    }
    if (this.key === 'bestiary') {
      this.cardGalleryHost = element('div', 'html-game-ui__card-gallery-host');
      this.cardGalleryHost.id = 'bestiary-card-gallery';
      this.content.append(this.cardGalleryHost);
      if (this.waifuSlot !== null) this.buildWaifuSelection();
      else this.cardGallery = new CardGallery(this.cardGalleryHost);
      return;
    }
    const [title, status, description] = INFO[this.key] || INFO.bestiary;
    this.addText(this.content, 'html-game-ui__info-title', title);
    this.addText(this.content, 'html-game-ui__info-status', status);
    this.addText(this.content, 'html-game-ui__info-description', description);
  }

  buildInventory() {
    this.inventoryList = element('div', 'html-game-ui__inventory-list');
    this.content.append(this.inventoryList);
    this.selectedInventoryItemId = null;
    this.renderInventory();
  }

  renderInventory() {
    if (!this.inventoryList) return;
    this.inventoryList.replaceChildren();
    const ownedItems = Object.values(ITEM_CATALOG)
      .map(item => ({ item, quantity: this.game?.itemInventory?.getQuantity(item.id) || 0 }))
      .filter(entry => entry.quantity > 0);
    if (ownedItems.length === 0) {
      this.inventoryList.append(element('div', 'html-game-ui__inventory-empty', 'Seu inventário está vazio.'));
      return;
    }
    const list = element('div', 'html-game-ui__inventory-items');
    this.inventoryList.classList.toggle('is-detail', Boolean(this.selectedInventoryItemId));
    for (const { item, quantity } of ownedItems) {
      const selected = this.selectedInventoryItemId === item.id;
      const row = element('button', 'html-game-ui__inventory-item' + (selected ? ' is-selected' : ''));
      row.type = 'button';
      row.setAttribute('aria-pressed', String(selected));
      row.append(element('span', 'html-game-ui__inventory-item-icon', item.id === 'rose' ? '🌹' : '📦'),
        element('span', 'html-game-ui__inventory-item-quantity', String(quantity)));
      row.addEventListener('click', () => { this.selectedInventoryItemId = selected ? null : item.id; this.renderInventory(); });
      list.append(row);
    }
    this.inventoryList.append(list);
    const selectedEntry = ownedItems.find(entry => entry.item.id === this.selectedInventoryItemId);
    if (!selectedEntry) return;
    const details = element('section', 'html-game-ui__inventory-details');
    const { item, quantity } = selectedEntry;
    details.append(element('div', 'html-game-ui__inventory-item-description', item.description));
    this.inventoryList.append(details);
  }

  renderWaifuCollection() {
    if (!this.cardGallery) return;
    const collection = Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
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
        quantity: 0
      };
      stack.quantity += 1;
      stacks.set(key, stack);
    }
    const cards = [...stacks.values()].map(stack => {
      const definition = WAIFU_CATALOG.find(item => item.id === stack.waifuId);
      return definition ? {
        ...definition,
        id: `${stack.waifuId}:${stack.quality}`,
        category: 'waifu',
        quantity: stack.quantity,
        quality: stack.quality,
        intimacyLevel: stack.intimacyLevel,
        name: stack.name || definition.name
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
    this.houseMoveSource = null;
    this.renderHouse();
  }
  renderHouse() {
    if (!this.houseHost || !this.game?.waifuHouse) return;
    const previousGrid = this.houseHost.querySelector('.html-game-ui__house-grid');
    if (previousGrid) this.houseScrollTop = previousGrid.scrollTop;
    this.houseHost.replaceChildren();
    if (this.houseMode === 'select') return this.renderHouseChooser();
    if (this.houseMode === 'move') return this.renderHouseMoveTargets();
    if (this.houseMode === 'actions') return this.renderHouseActions();
    if (this.houseMode === 'intimacy') return this.renderHouseIntimacy();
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
    this.houseHost.append(element('div', 'html-game-ui__house-heading', 'ESPAÇO ' + (slot.slotId + 1)));
    const summary = element('div', 'html-game-ui__house-action-summary');
    const cardCell = element('div', 'html-game-ui__house-action-card-cell');
    if (definition?.cardAsset) {
      const intimacy = this.game.waifuIntimacy?.getProgress(slot.card.instanceId);
      const art = createWaifuCardArt({ card: { ...definition, ...slot.card, intimacyLevel: intimacy?.level || 1 },
        alt: 'Carta de ' + (slot.card.name || definition.name) });
      art.node.classList.add('html-game-ui__house-action-card');
      cardCell.append(art.node);
    }
    const details = element('div', 'html-game-ui__house-action-details');
    const intimacy = this.game.waifuIntimacy?.getProgress(slot.card.instanceId) || { level: 1 };
    details.append(element('div', 'html-game-ui__house-action-name', slot.card.name || definition?.name || 'Waifu'),
      element('div', 'html-game-ui__house-action-quality', 'Nível ' + (slot.card.level || 1) + ' · Intimidade Nv. ' + intimacy.level));
    const skills = element('div', 'html-game-ui__house-action-skills');
    const appendSkill = ({ name, description, statLabel, base, bonus }) => {
      const item = element('section', 'html-game-ui__house-action-skill');
      item.append(element('div', 'html-game-ui__house-action-skill-name', name), element('p', 'html-game-ui__house-action-skill-description', description));
      if (statLabel) {
        const value = element('div', 'html-game-ui__house-action-skill-value');
        value.append(element('span', 'html-game-ui__house-action-skill-label', statLabel + ': '), element('span', 'html-game-ui__house-action-skill-base', String(base)), element('span', 'html-game-ui__house-action-skill-plus', ' '), element('span', 'html-game-ui__house-action-skill-bonus', String(bonus)));
        item.append(value);
      }
      skills.append(item);
      return item;
    };
    if (definition?.activeAbility) {
      const ability = definition.activeAbility, damage = getIntimacyScaledValue(ability.damage, ability.intimacyDamagePerLevel, intimacy.level);
      const activeSkill = appendSkill({ name: ability.name, description: ability.flavorDescription || ability.description, statLabel: 'Dano', base: damage.base, bonus: '+' + damage.bonus });
      activeSkill.append(element('div', 'html-game-ui__house-action-skill-meta', 'Recarga: ' + (ability.cooldownMs / 1000) + ' s · Energia: ' + ability.energyCost));
    }
    for (const passive of definition?.passiveAbilities || []) {
      const effect = passive.effect || {}, scaled = getIntimacyScaledValue(effect.value, effect.intimacyPerLevel, intimacy.level);
      appendSkill({ name: passive.name, description: passive.flavorDescription || passive.description, statLabel: passive.valueDescription || effect.stat, base: '+' + scaled.base, bonus: '+' + scaled.bonus });
    }
    details.append(skills);
    summary.append(cardCell, details);
    this.houseHost.append(summary);
    const buttons = element('div', 'html-game-ui__house-action-buttons');
    buttons.append(
      imageButton('TROCAR CARTA', null, () => { this.houseMode = 'select'; this.houseSelectionSlot = slot.slotId; this.renderHouse(); }, 'html-game-ui__house-action'),
      imageButton('INTIMIDADE', null, () => { this.houseMode = 'intimacy'; this.renderHouse(); }, 'html-game-ui__house-action'),
      imageButton('RETIRAR CARTA', null, () => { this.game.waifuHouse.remove(slot.slotId); this.houseMode = 'slots'; this.renderHouse(); this.updateBackButton(); }, 'html-game-ui__house-action'),
      imageButton('CANCELAR', null, () => { this.houseMode = 'slots'; this.houseActionSlot = null; this.renderHouse(); }, 'html-game-ui__house-action')
    );
    this.houseHost.append(buttons);
  }

  renderHouseIntimacy() {
    const slot = this.game.waifuHouse.getSlots()[this.houseActionSlot];
    if (!slot?.card) { this.houseMode = 'slots'; return this.renderHouse(); }
    const definition = WAIFU_CATALOG.find(item => item.id === slot.card.waifuId);
    const card = slot.card;
    const progress = this.game.waifuIntimacy?.getProgress(card.instanceId) || { level: 1, experience: 0, experienceToNextLevel: 100 };
    this.houseHost.classList.add('html-game-ui__house--intimacy');
    this.houseHost.append(element('div', 'html-game-ui__house-heading', 'INTIMIDADE'));
    const hero = element('div', 'html-game-ui__intimacy-hero');
    if (definition?.cardAsset) {
      const art = createWaifuCardArt({ card: { ...definition, ...card, intimacyLevel: progress.level }, alt: 'Carta de ' + (card.name || definition.name) });
      art.node.classList.add('html-game-ui__intimacy-card'); hero.append(art.node);
    }
    const details = element('div', 'html-game-ui__intimacy-details');
    details.append(element('div', 'html-game-ui__intimacy-name', card.name || definition?.name || 'Waifu'),
      element('div', 'html-game-ui__intimacy-level', 'Nível de intimidade ' + progress.level));
    const track = element('div', 'html-game-ui__intimacy-track');
    const fill = element('div', 'html-game-ui__intimacy-fill');
    fill.style.width = Math.max(0, Math.min(100, progress.experience / Math.max(1, progress.experienceToNextLevel) * 100)) + '%';
    track.append(fill); details.append(track, element('div', 'html-game-ui__intimacy-progress', progress.experience + ' / ' + progress.experienceToNextLevel));
    hero.append(details); this.houseHost.append(hero);
    const gifts = element('section', 'html-game-ui__intimacy-section');
    gifts.append(element('div', 'html-game-ui__intimacy-section-title', 'PRESENTES'));
    const roseCount = this.game.itemInventory?.getQuantity('rose') || 0;
    const rose = element('div', 'html-game-ui__intimacy-rose');
    rose.append(element('span', 'html-game-ui__intimacy-rose-icon', '🌹'),
      element('span', 'html-game-ui__intimacy-rose-count', String(roseCount)));
    const useRose = imageButton('USAR', null, () => {
      const result = this.game.giveGiftToWaifu?.(card.instanceId, 'rose');
      if (result?.changed) this.renderHouse();
    }, 'html-game-ui__intimacy-use');
    useRose.disabled = roseCount < 1;
    this.roseGiftButton = useRose;
    gifts.append(rose, useRose);
    this.houseHost.append(gifts);
  }

  renderHouseChooser() {
    const slot = this.houseSelectionSlot;
    this.houseHost.append(element('div', 'html-game-ui__house-heading', 'ESCOLHA UMA CARTA · ESPAÇO ' + (slot + 1)),
      element('p', 'html-game-ui__house-help', 'Cada cópia aparece separadamente. Cartas armazenadas em outros espaços não são listadas.'));
    const grid = element('div', 'html-game-ui__house-chooser-grid');
    const housedElsewhere = new Set(this.game.waifuHouse.getSlots()
      .filter(item => item.instanceId && item.slotId !== slot).map(item => item.instanceId));
    const available = (this.game.waifuCollection || []).filter(card =>
      card?.instanceId && !housedElsewhere.has(card.instanceId) && WAIFU_CARD_ASSETS[card.waifuId]);
    if (!available.length) grid.append(element('p', 'html-game-ui__card-empty', 'Nenhuma carta disponível. Obtenha novas cartas derrotando monstros.'));
    for (const card of available) {
      const definition = WAIFU_CATALOG.find(item => item.id === card.waifuId);
      if (!definition) continue;
      const tile = element('button', 'html-game-ui__card-tile html-game-ui__house-chooser-card');
      tile.type = 'button';
      tile.setAttribute('aria-label', 'Selecionar ' + (card.name || definition.name) + ', qualidade ' + (card.quality || 'D'));
      const intimacy = this.game.waifuIntimacy?.getProgress(card.instanceId);
      const art = createWaifuCardArt({ card: { ...definition, ...card, intimacyLevel: intimacy?.level || 1 },
        alt: 'Carta de ' + (card.name || definition.name) });
      tile.append(art.node);
      const details = element('span', 'html-game-ui__house-chooser-details');
      details.append(element('strong', '', card.name || definition.name),
        element('span', '', 'Nível ' + (card.level || 1)));
      tile.append(details);
      tile.addEventListener('click', () => {
        if (!this.game.waifuHouse.place(card.instanceId, slot).changed) return;
        this.houseMode = 'slots'; this.houseSelectionSlot = null; this.renderHouse(); this.updateBackButton();
      });
      grid.append(tile);
    }
    this.houseHost.append(grid);
    this.houseHost.append(imageButton('CANCELAR', null, () => {
      this.houseMode = 'slots'; this.houseSelectionSlot = null; this.renderHouse();
    }, 'html-game-ui__house-cancel'));
  }
  renderHouseMoveTargets() {
    const source = this.houseMoveSource;
    this.houseHost.append(element('div', 'html-game-ui__house-heading', 'MOVER ESPAÇO ' + (source + 1)),
      element('p', 'html-game-ui__house-help', 'Escolha o destino. Se estiver ocupado, as cartas trocarão de posição.'));
    const grid = element('div', 'html-game-ui__house-move-grid');
    for (const slot of this.game.waifuHouse.getSlots()) {
      const target = imageButton(slot.instanceId ? 'ESPAÇO ' + (slot.slotId + 1) + ' · OCUPADO' : 'ESPAÇO ' + (slot.slotId + 1) + ' · VAZIO',
        null, () => {
          if (!this.game.waifuHouse.move(source, slot.slotId).changed) return;
          this.houseMode = 'slots'; this.houseMoveSource = null; this.renderHouse(); this.updateBackButton();
        }, 'html-game-ui__house-move-target');
      target.disabled = slot.slotId === source;
      grid.append(target);
    }
    this.houseHost.append(grid);
    this.houseHost.append(imageButton('CANCELAR', null, () => {
      this.houseMode = 'slots'; this.houseMoveSource = null; this.renderHouse();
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
    this.summary = this.addText(this.statsPage, 'html-game-ui__profile-summary', '');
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
      { title: 'DEFENSIVO', keys: ['defense', 'maxHealth', 'healthRegen'] },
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
    this.waifuEquipPage.append(this.waifuEquipSlots, this.waifuEquipList);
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
      this.refreshWaifuAbilityButtons();
      return;
    }
    this.waifuEquipSignature = signature;
    this.waifuAbilityButtons = [];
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
        frame.append(art.node);
        slot.append(frame);
        slot.append(imageButton('REMOVER', UI.button200, () => this.unequipWaifu(index), 'html-game-ui__waifu-equip-equip'));
        const abilityDescriptions = element('div', 'html-game-ui__waifu-equip-ability-descriptions');
        const displayedAbilities = [definition?.activeAbility, ...(definition?.passiveAbilities || [])].filter(Boolean);
        for (const ability of displayedAbilities) {
          const abilityItem = element('div', 'html-game-ui__waifu-equip-ability-item');
          this.addText(abilityItem, 'html-game-ui__waifu-equip-ability-name', ability.name);
          this.addText(abilityItem, 'html-game-ui__waifu-equip-ability-description', ability.description);
          abilityDescriptions.append(abilityItem);
        }
        slot.append(abilityDescriptions);
        for (const ability of (definition?.skin ? [definition.skin] : [])) {
          const abilitySystem = this.game?.waifuAbilities;
          const active = abilitySystem?.isSkinActive?.(ability.id) || false;
          const abilityButton = imageButton(
            active ? 'LIGADO' : 'DESLIGADO',
            UI.button300,
            () => this.toggleManualWaifuAbility(ability.id),
            'html-game-ui__waifu-skin-toggle'
          );
          abilityButton.abilityId = ability.id;
          this.waifuAbilityButtons.push(abilityButton);
          abilityButton.setAttribute('aria-pressed', String(active));
          abilityButton.disabled = !(abilitySystem?.canToggleSkin?.(ability.id) ??
            (abilitySystem?.canActivateSkin?.(ability.id) === true && this.game?.player?.alive !== false));
          slot.append(abilityButton);
        }
      } else {
        slot.append(element('span', 'html-game-ui__waifu-equip-slot-label', 'CARTA ' + (index + 1)));
        slot.append(imageButton('EQUIPAR', UI.button200, () => this.owner.openPanel('waifus', { waifuSlot: index }), 'html-game-ui__waifu-equip-equip'));
      }
      this.waifuEquipSlots.append(slot);
    }
    this.waifuEquipList.replaceChildren();
    this.refreshWaifuAbilityButtons();
  }

  refreshWaifuAbilityButtons() {
    const abilitySystem = this.game?.waifuAbilities;
    for (const button of this.waifuAbilityButtons || []) {
      const abilityId = button.abilityId;
      const active = abilitySystem?.isSkinActive?.(abilityId) === true;
      const definition = WAIFU_CATALOG.find(item => item.skin?.id === abilityId);
      const ability = definition?.skin;
      if (!ability) continue;
      button.querySelector('span').textContent = active ? 'LIGADO' : 'DESLIGADO';
      button.setAttribute('aria-label', ability.name + ': ' + (active ? 'Ligado' : 'Desligado'));
      button.setAttribute('aria-pressed', String(active));
      button.disabled = !(abilitySystem?.canToggleSkin?.(abilityId) ??
        (abilitySystem?.canActivateSkin?.(abilityId) === true && this.game?.player?.alive !== false));
    }
  }

  toggleManualWaifuAbility(abilityId) {
    return this.owner.toggleManualAbility(abilityId);
  }

  buildWaifuSelection() {
    this.waifuGalleryHost.className += ' html-game-ui__waifu-selection';
    this.waifuGalleryHost.replaceChildren();
    this.addText(this.waifuGalleryHost, 'html-game-ui__waifu-selection-title', 'ESCOLHA UMA CARTA DA CASA PARA EQUIPAR');
    const grid = element('div', 'html-game-ui__waifu-selection-grid');
    const equipment = this.game?.waifuEquipment;
    const equipped = equipment?.getEquippedSlots?.() || [];
    const slotSpecies = equipped[this.waifuSlot]?.waifuId || null;
    const housedCards = (this.game?.waifuHouse?.getSlots?.() || [])
      .map(slot => slot?.card)
      .filter(Boolean);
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
    this.attributeDetails.replaceChildren();
    const key = this.selectedAttribute;
    for (const row of this.statRows || []) {
      const selected = row.key === key;
      row.row.classList.toggle('is-selected', selected);
      row.row.setAttribute('aria-expanded', String(selected));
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
    if (this.key === 'house' && this.houseMode === 'intimacy') { this.houseMode = 'actions'; this.renderHouse(); this.updateBackButton(); return; }
    if (this.key === 'house' && this.houseMode !== 'slots') {
      this.houseMode = 'slots'; this.houseSelectionSlot = null; this.houseMoveSource = null; this.houseActionSlot = null;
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
      const next = this.cardGallery?.category === 'monsters' ? 'bosses' : 'monsters';
      this.cardGallery?.setCategory(next);
      this.updateBackButton();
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
    } else if (this.key === 'waifus') {
      label = this.cardGallery?.page === 'detail' ? 'Voltar à coleção de waifus' : 'Voltar ao menu';
    } else if (this.key === 'bestiary') {
      if (this.cardGallery?.page === 'detail' || this.cardGallery?.category === 'bosses') {
        label = this.cardGallery.page === 'detail' ? 'Voltar à galeria' : 'Voltar aos monstros';
      } else {
        label = 'Mostrar Boss';
        direction = '›';
      }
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
    this.backButton.textContent = direction;
    this.backButton.setAttribute('aria-label', label);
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
    const required = this.game.progression?.getRequiredExperience(player.level) ?? 0;
    const pendingTotal = Object.values(this.pendingStatPoints || {}).reduce((sum, value) => sum + value, 0);
    this.summary.textContent = 'NÍVEL ' + player.level + '  •  EXP ' + player.experience + '/' + required + '  •  PONTOS ' + (player.statPoints - pendingTotal);
    for (const key of ['health', 'energy']) {
      const current = Math.max(0, Number(player[key]) || 0);
      const maximum = Math.max(0, Number(player.stats[key === 'health' ? 'maxHealth' : 'maxEnergy']) || 0);
      const ratio = maximum > 0 ? Math.max(0, Math.min(1, current / maximum)) : 0;
      const bar = this.vitalsBars[key];
      bar.value.textContent = Math.round(current) + ' / ' + Math.round(maximum);
      bar.fill.style.width = (ratio * 100) + '%';
      bar.fill.setAttribute('aria-valuenow', String(Math.round(current)));
      bar.fill.setAttribute('aria-valuemax', String(Math.round(maximum)));
    }
    for (const row of this.statRows) {
      const pending = this.pendingStatPoints?.[row.key] || 0;
      row.value.textContent = STAT_UPGRADES[row.key].format(player.attributes[row.key]) + (pending ? ' +' + pending : '');
      row.value.classList.toggle('has-pending', pending > 0);
      row.minus.disabled = pending < 1;
      row.plus.disabled = player.statPoints - pendingTotal <= 0;
    }
    this.confirmStatsButton.hidden = pendingTotal === 0;
    this.confirmStatsButton.disabled = pendingTotal === 0 || pendingTotal > player.statPoints;
    this.refreshAttributeDetails();
    for (const [key, node] of Object.entries(this.derivedStatValues || {})) {
      const value = player.stats[key];
      node.textContent = key === 'skillPower'
        ? Math.round(value * 100) + '%'
        : ['attackSpeed', 'movementSpeed'].includes(key)
          ? value.toFixed(2) + 'x'
          : Number.isInteger(value) ? String(value) : value.toFixed(1);
    }
  }

  refresh() {
    if (!this.node?.isConnected && !this.node?.parentNode) return;
    if (this.key === 'house') {
      if (this.houseMode === 'slots') {
        const count = this.houseHost?.querySelector('.html-game-ui__house-count');
        if (count) count.textContent = this.game.waifuHouse.getSlots().filter(slot => slot.instanceId).length + ' / 12';
      } else if (this.houseMode === 'intimacy') {
        const count = this.game.itemInventory?.getQuantity('rose') || 0;
        const caption = this.roseGiftButton?.querySelector('span');
        const roseCount = this.houseHost?.querySelector('.html-game-ui__intimacy-rose-count');
        if (roseCount) roseCount.textContent = String(count);
        if (this.roseGiftButton) this.roseGiftButton.disabled = count < 1;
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
    this.portrait.hidden = !portrait;
    this.profilePortraitFallback.hidden = Boolean(portrait && this.portrait.complete && this.portrait.naturalWidth > 0);
    this.refreshProfileData();
    if (this.page === 2) this.buildWaifuEquipmentPage();
    this.updateBackButton();
  }

  destroy() {
    this.cardGallery?.destroy();
    this.cardGallery = null;
    if (this.statRows) this.statRows.length = 0;
    this.node?.remove();
    this.node = null;
    this.owner = null;
    this.game = null;
  }
}
