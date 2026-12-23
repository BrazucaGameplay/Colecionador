import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../data/characters/CharacterSkinCatalog.js';
import PanelNavigationHistory from './PanelNavigationHistory.js';
import { getPanelDefinition } from './core/PanelRegistry.js';
import HtmlPanel from './HtmlPanel.js';
import { createElement as element, getAssetUrl as asset } from './dom.js';
import { ITEM_CATALOG, getItemEffects, isUsableItem } from '../data/items/catalog.js';

const HUD_PORTRAIT_DROP = 10;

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

    this.combatControls = element('div', 'html-game-ui__combat-controls');
    this.combatControls.setAttribute('aria-label', 'Controles de combate');
    this.skillButtons = [];
    this.skillColumn = element('div', 'html-game-ui__skill-column');
    for (let index = 0; index < 3; index++) {
      const container = element('div', 'html-game-ui__skill-entry');
      const button = element('button', 'html-game-ui__skill-button html-game-ui__skill-button--empty');
      button.type = 'button';
      button.disabled = true;
      button.setAttribute('aria-label', 'Espaço de habilidade ' + (index + 1) + ' vazio');
      const image = element('img', 'html-game-ui__skill-icon');
      image.alt = '';
      image.draggable = false;
      const cooldown = element('span', 'html-game-ui__skill-cooldown');
      cooldown.hidden = true;
      button.append(image, cooldown);
      const autoToggle = element('button', 'html-game-ui__skill-auto-toggle');
      autoToggle.type = 'button';
      autoToggle.textContent = 'A';
      autoToggle.hidden = true;
      autoToggle.setAttribute('aria-label', 'Alternar ativação automática da habilidade');
      const entry = { container, button, image, cooldown, autoToggle, instanceId: null, icon: '', autoEnabled: true };
      button.addEventListener('pointerdown', event => event.stopPropagation());
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const instanceId = button.dataset.instanceId;
        if (!instanceId) return;
        this.gameScene?.activateWaifuAbility?.(instanceId);
        this.refresh();
      });
      autoToggle.addEventListener('pointerdown', event => event.stopPropagation());
      autoToggle.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (!entry.instanceId) return;
        this.gameScene?.abilityRuntime?.setAutoEnabled?.(entry.instanceId, !entry.autoEnabled);
        this.refresh();
      });
      container.append(button, autoToggle);
      this.skillButtons.push(entry);
      this.skillColumn.append(container);
    }
    this.potionSlots = [];
    this.combatSkillGroup = element('div', 'html-game-ui__combat-skill-group');
    this.potionRow = element('div', 'html-game-ui__potion-row');
    this.potionRow.setAttribute('aria-label', 'Poções rápidas');
    for (let index = 0; index < 2; index += 1) {
      const container = element('div', 'html-game-ui__skill-entry');
      const button = element('button', 'html-game-ui__skill-button html-game-ui__skill-button--empty html-game-ui__skill-button--potion');
      button.type = 'button';
      const image = element('img', 'html-game-ui__skill-icon');
      image.alt = '';
      image.draggable = false;
      const quantity = element('span', 'html-game-ui__potion-quantity');
      const cooldown = element('span', 'html-game-ui__skill-cooldown');
      cooldown.hidden = true;
      button.append(image, cooldown, quantity);
      const changeButton = element('button', 'html-game-ui__potion-change', 'TROCAR');
      changeButton.type = 'button';
      changeButton.setAttribute('aria-label', 'Escolher ou trocar a poção deste espaço');
      changeButton.addEventListener('pointerdown', event => event.stopPropagation());
      changeButton.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        this.openPotionPicker(index);
      });
      const autoToggle = element('button', 'html-game-ui__skill-auto-toggle');
      autoToggle.type = 'button';
      autoToggle.textContent = 'A';
      autoToggle.hidden = true;
      autoToggle.setAttribute('aria-label', 'Alternar uso automático da poção');
      const entry = { container, button, image, quantity, cooldown, changeButton, autoToggle, itemId: null, autoEnabled: true };
      autoToggle.addEventListener('pointerdown', event => event.stopPropagation());
      autoToggle.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (!entry.itemId) return;
        this.gameScene?.setQuickPotionAutoEnabled?.(index, !entry.autoEnabled);
        this.refreshCombatControls();
      });
      container.append(button, changeButton, autoToggle);
      button.setAttribute('aria-label', 'Usar poção equipada no espaço ' + (index + 1) + '; use TROCAR para selecionar outra.');
      button.addEventListener('pointerdown', event => event.stopPropagation());
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = this.potionSlots[index]?.itemId;
        if (itemId) {
          this.gameScene?.useItem?.(itemId);
          this.refreshCombatControls();
          return;
        }
        this.openPotionPicker(index);
      });
      button.addEventListener('contextmenu', event => {
        event.preventDefault();
        event.stopPropagation();
        this.openPotionPicker(index);
      });
      this.potionSlots.push(entry);
      this.potionRow.append(container);
    }
    this.potionPicker = element('div', 'html-game-ui__potion-picker');
    this.potionPicker.hidden = true;
    this.potionPicker.setAttribute('aria-label', 'Escolher poção');
    this.combatSkillGroup.append(this.potionRow, this.skillColumn);
    this.combatControls.append(this.combatSkillGroup, this.potionPicker);

    this.autoAttackStatus = element('div', 'html-game-ui__auto-attack');
    this.autoAttackStatus.setAttribute('role', 'img');
    this.autoAttackStatus.setAttribute('aria-label', 'Autoataque pronto');
    this.autoAttackGlyph = element('img', 'html-game-ui__auto-attack-glyph');
    this.autoAttackGlyph.src = asset('assets/ui/abilities/auto-attack-final.png');
    this.autoAttackGlyph.alt = '';
    this.autoAttackGlyph.draggable = false;
    this.autoAttackStatus.append(this.autoAttackGlyph);
    this.combatControls.append(this.autoAttackStatus);
    this.root.append(this.combatControls);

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
    if (this.portraitButton.hidden !== !portrait) this.portraitButton.hidden = !portrait;
    if (!portrait && this.portraitFallback.hidden) this.portraitFallback.hidden = false;
    this.refreshCombatControls();
    this.activePanel?.refresh?.();
  }

  refreshCombatControls() {
    const game = this.gameScene;
    if (!game || !this.skillButtons) return;
    const now = game.gameplaySimulation?.getTime?.() ?? game.time?.now ?? 0;
    const player = game.player;
    const slots = game.abilityRuntime?.getActiveAbilitySlots?.(now) || [null, null, null];
    const target = game.combatDirector?.target?.alive
      ? game.combatDirector.target
      : game.combatDirector?.selectTarget?.(now);
    this.skillButtons.forEach((entry, index) => {
      const slot = slots[index] || null;
      const button = entry.button;
      if (slot?.instanceId !== entry.instanceId) {
        entry.instanceId = slot?.instanceId || null;
        button.dataset.instanceId = entry.instanceId || '';
      }
      if (slot?.icon && slot.icon !== entry.icon) {
        entry.icon = slot.icon;
        entry.image.src = asset(slot.icon);
      } else if (!slot?.icon && entry.icon) {
        entry.icon = '';
        entry.image.removeAttribute('src');
      }
      button.classList.toggle('html-game-ui__skill-button--empty', !slot);
      button.classList.toggle('html-game-ui__skill-button--cooldown', Boolean(slot?.remainingMs > 0));
      const remaining = slot?.remainingMs || 0;
      const duration = Math.max(1, slot?.cooldownMs || 1);
      const cooldownProgress = Math.max(0, Math.min(1, 1 - remaining / duration));
      entry.cooldown.hidden = !slot || remaining <= 0;
      entry.cooldown.textContent = '';
      entry.cooldown.style.setProperty('--cooldown-progress', String(cooldownProgress));
      const canUse = Boolean(slot && player?.alive && player.energy >= slot.energyCost &&
        (!slot.requiresTarget || target?.alive) && remaining <= 0);
      button.disabled = !canUse;
      entry.autoEnabled = slot?.autoEnabled !== false;
      entry.autoToggle.hidden = !slot;
      entry.autoToggle.disabled = !slot;
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--enabled', Boolean(slot?.autoEnabled));
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--disabled', Boolean(slot && !slot.autoEnabled));
      entry.autoToggle.setAttribute('aria-label', slot
        ? (slot.autoEnabled ? 'Desativar ativação automática de ' : 'Ativar ativação automática de ') + slot.name
        : 'Ativação automática indisponível');
      entry.autoToggle.title = slot ? 'Automático: ' + (slot.autoEnabled ? 'ligado' : 'desligado') : '';
      button.setAttribute('aria-label', slot
        ? slot.name + ' — ' + slot.cardName + (remaining > 0 ? ', recarga ' + Math.ceil(remaining / 1000) + ' segundos' : ', ' + (canUse ? 'pronta' : 'indisponível'))
        : 'Espaço de habilidade ' + (index + 1) + ' vazio');
      button.title = slot ? slot.name : 'Espaço vazio';
    });
    const quickSlots = game.getQuickPotionSlots?.() || [null, null];
    const quickAutoEnabled = game.getQuickPotionAutoEnabled?.() || [true, true];
    const potionCooldown = game.getQuickPotionCooldown?.(now) || { remainingMs: 0, cooldownMs: 5000, progress: 1, ready: true };
    this.potionSlots.forEach((entry, index) => {
      const itemId = quickSlots[index] || null;
      const item = itemId ? ITEM_CATALOG[itemId] : null;
      const quantity = itemId ? game.itemInventory?.getQuantity(itemId) || 0 : 0;
      entry.itemId = item && quantity > 0 ? itemId : null;
      entry.button.classList.toggle('html-game-ui__skill-button--empty', !entry.itemId);
      if (entry.itemId && item.iconAsset) {
        const icon = asset(item.iconAsset);
        if (entry.image.getAttribute('src') !== icon) entry.image.src = icon;
      } else {
        entry.image.removeAttribute('src');
      }
      entry.quantity.textContent = entry.itemId ? '' : '+';
      entry.quantity.hidden = Boolean(entry.itemId);
      const remaining = potionCooldown.remainingMs || 0;
      const cooldownProgress = Math.max(0, Math.min(1, potionCooldown.progress ?? 1));
      entry.button.classList.toggle('html-game-ui__skill-button--cooldown', Boolean(entry.itemId && remaining > 0));
      entry.cooldown.hidden = !entry.itemId || remaining <= 0;
      entry.cooldown.style.setProperty('--cooldown-progress', String(cooldownProgress));
      entry.button.disabled = !entry.itemId || remaining > 0;
      entry.autoEnabled = quickAutoEnabled[index] !== false;
      const supportsAutomaticUse = Boolean(entry.itemId && getItemEffects(item).some(effect => effect?.type === 'restore-resource'));
      entry.autoToggle.hidden = !supportsAutomaticUse;
      entry.autoToggle.disabled = !supportsAutomaticUse;
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--enabled', Boolean(entry.autoEnabled));
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--disabled', Boolean(!entry.autoEnabled));
      entry.autoToggle.setAttribute('aria-label', entry.itemId
        ? (entry.autoEnabled ? 'Desativar uso automático de ' : 'Ativar uso automático de ') + item.name
        : 'Uso automático indisponível');
      entry.autoToggle.title = entry.itemId ? 'Uso automático: ' + (entry.autoEnabled ? 'ligado' : 'desligado') : '';
      entry.button.setAttribute('aria-label', entry.itemId
        ? item.name + '. Toque para usar. Use o botão TROCAR para selecionar outra.'
        : 'Espaço vazio. Use TROCAR para escolher uma poção.');
      entry.button.title = entry.itemId ? item.name + ' — toque para usar' : 'Espaço vazio';
      entry.changeButton.textContent = entry.itemId ? 'TROCAR' : 'EQUIPAR';
      entry.changeButton.setAttribute('aria-label', entry.itemId
        ? 'Trocar poção do espaço ' + (index + 1)
        : 'Equipar poção no espaço ' + (index + 1));
    });
    const cooldown = game.combatResolver?.getPlayerAttackCooldown?.(now) || { remainingMs: 0, durationMs: 0, progress: 1, ready: true };
    const remaining = cooldown.remainingMs || 0;
    const progress = Math.max(0, Math.min(1, cooldown.progress ?? 1));
    this.autoAttackStatus.style.background = 'conic-gradient(#e9b95f ' + (progress * 100) + '%, rgba(35,22,18,.94) 0)';
    this.autoAttackStatus.setAttribute('aria-label', remaining > 0
      ? 'Autoataque em recarga por ' + (remaining / 1000).toFixed(1) + ' segundos'
      : 'Autoataque pronto');
  }

  openPotionPicker(slotIndex) {
    if (!this.potionPicker || !this.gameScene) return;
    this.potionPicker.replaceChildren();
    const heading = element('div', 'html-game-ui__potion-picker-title', 'ESCOLHER CONSUMÍVEL');
    this.potionPicker.append(heading);
    const available = Object.values(ITEM_CATALOG).filter(item =>
      isUsableItem(item) &&
      (this.gameScene.itemInventory?.getQuantity(item.id) || 0) > 0
    );
    for (const item of available) {
      const option = element('button', 'html-game-ui__potion-option');
      option.type = 'button';
      const icon = element('img', 'html-game-ui__potion-option-icon');
      icon.src = asset(item.iconAsset);
      icon.alt = '';
      icon.draggable = false;
      const label = element('span', 'html-game-ui__potion-option-label', item.name);
      const count = element('span', 'html-game-ui__potion-option-count', '×' + this.gameScene.itemInventory.getQuantity(item.id));
      option.append(icon, label, count);
      option.addEventListener('pointerdown', event => event.stopPropagation());
      option.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        this.gameScene.setQuickPotionSlot(slotIndex, item.id);
        this.closePotionPicker();
        this.refreshCombatControls();
      });
      this.potionPicker.append(option);
    }
    if (!available.length) this.potionPicker.append(element('p', 'html-game-ui__potion-picker-empty', 'Nenhum consumível disponível no inventário.'));
    const clear = element('button', 'html-game-ui__potion-clear', 'REMOVER DO ESPAÇO');
    clear.type = 'button';
    clear.addEventListener('pointerdown', event => event.stopPropagation());
    clear.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.gameScene.setQuickPotionSlot(slotIndex, null);
      this.closePotionPicker();
      this.refreshCombatControls();
    });
    this.potionPicker.append(clear);
    this.potionPicker.hidden = false;
  }

  closePotionPicker() {
    if (!this.potionPicker) return;
    this.potionPicker.hidden = true;
    this.potionPicker.replaceChildren();
  }

  toggleWaifuSkin(abilityId) {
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
    if (this.combatControls && this.scene) {
      const height = this.scene.scale.height;
      const skillSize = Math.max(44, Math.min(52, this.scene.scale.width * 0.12));
      const autoAttackSize = height <= 620 ? 48 : 56;
      const gap = height <= 620 ? 4 : 6;
      const controlsHeight = 5 * skillSize + autoAttackSize + 6 * gap;
      const top = height - Math.max(12, 12) - controlsHeight;
      if (x >= 8 && x <= 8 + 112 && y >= top - 4 && y <= height - 12) return true;
    }
    if (!this.portraitButton || this.portraitButton.hidden || !this.scene) return false;
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const containerRect = this.root?.getBoundingClientRect?.();
    const portraitRect = this.portraitButton.getBoundingClientRect?.();
    if (containerRect?.width > 0 && containerRect?.height > 0 && portraitRect?.width > 0 && portraitRect?.height > 0) {
      const clientX = containerRect.left + x * containerRect.width / width;
      const clientY = containerRect.top + y * containerRect.height / height;
      if (clientX >= portraitRect.left && clientX <= portraitRect.right &&
          clientY >= portraitRect.top && clientY <= portraitRect.bottom) return true;
    }
    const barWidth = Math.min(220, width * 0.58);
    const barHeight = barWidth * 201 / 600;
    const centerY = height - barHeight - 6 - 54 + HUD_PORTRAIT_DROP;
    if (Math.abs(x - width / 2) <= 40 && Math.abs(y - centerY) <= 52) return true;
    return false;
  }

  openPanel(key, { pushHistory = true, waifuSlot = null, page = 0, waifuCard = null } = {}) {
    getPanelDefinition(key);
    const previousPanel = this.activePanel;
    const previousKey = previousPanel?.key;
    if (pushHistory && previousPanel && previousKey !== key) {
      this.panelHistory.push({ key: previousKey, page: previousPanel.page, waifuSlot: previousPanel.waifuSlot, waifuCard: previousPanel.waifuCard });
    }
    // Troca atômica: substituir o conteúdo não fecha nem reabre o modal.
    this.closePanel({ clearHistory: false, notifyVisibility: false });
    const shade = element('div', 'html-game-ui__shade' + (key === 'shop' ? ' html-game-ui__shade--shop' : ''));
    shade.addEventListener('pointerdown', event => {
      if (event.target === shade) this.closePanel();
      event.stopPropagation();
    });
    const skin = this.getSelectedSkin();
    const panel = new HtmlPanel(this, key, skin, { waifuSlot, page, waifuCard });
    this.activePanel = panel;
    // Painéis modais ocupam a tela inteira: ocultar as habilidades da HUD
    // evita que os ícones de combate apareçam sobre o perfil/menu.
    this.closePotionPicker();
    this.combatControls.hidden = true;
    shade.append(panel.node);
    this.root.append(shade);
    // Every replacement is a modal ownership boundary: discard world pointers even when a panel was already open.
    this.onPanelVisibilityChange(true);
    panel.refresh();
  }

  goBackPanel() {
    const previousPanel = this.panelHistory.pop();
    if (previousPanel) {
      this.openPanel(previousPanel.key, { pushHistory: false, waifuSlot: previousPanel.waifuSlot, page: previousPanel.page, waifuCard: previousPanel.waifuCard });
      return;
    }
    this.closePanel();
  }

  closePanel({ clearHistory = true, notifyVisibility = true } = {}) {
    if (!this.root) return;
    const hadActivePanel = Boolean(this.activePanel);
    this.activePanel?.destroy();
    this.activePanel = null;
    this.combatControls.hidden = false;
    if (clearHistory) this.panelHistory.clear();
    this.root?.querySelector('.html-game-ui__shade')?.remove();
    if (hadActivePanel && notifyVisibility) this.onPanelVisibilityChange(false);
  }

  destroy() {
    if (!this.root) return;
    this.closePanel();
    this.portraitButton?.remove();
    this.combatControls?.remove();
    this.root?.remove();
    this.root = null;
    this.portraitButton = null;
    this.portraitImage = null;
    this.combatControls = null;
    this.skillButtons = null;
    this.skillColumn = null;
    this.combatSkillGroup = null;
    this.potionSlots = null;
    this.potionPicker = null;
    this.potionRow = null;
    this.autoAttackStatus = null;
    this.gameScene = null;
    this.onPanelVisibilityChange = null;
    this.scene = null;
  }
}
