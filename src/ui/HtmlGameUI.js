import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../data/characters/CharacterSkinCatalog.js';
import PanelNavigationHistory from './PanelNavigationHistory.js';
import { getPanelDefinition } from './core/PanelRegistry.js';
import HtmlPanel from './HtmlPanel.js';
import { createElement as element, getAssetUrl as asset } from './dom.js';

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
    for (let index = 0; index < 3; index++) {
      const button = element('button', 'html-game-ui__skill-button html-game-ui__skill-button--empty');
      button.type = 'button';
      button.disabled = true;
      button.setAttribute('aria-label', 'Espaço de habilidade ' + (index + 1) + ' vazio');
      const image = element('img', 'html-game-ui__skill-icon');
      image.alt = '';
      image.draggable = false;
      const number = element('span', 'html-game-ui__skill-number', String(index + 1));
      const cooldown = element('span', 'html-game-ui__skill-cooldown');
      cooldown.hidden = true;
      button.append(image, number, cooldown);
      button.addEventListener('pointerdown', event => event.stopPropagation());
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const instanceId = button.dataset.instanceId;
        if (!instanceId) return;
        this.gameScene?.activateWaifuAbility?.(instanceId);
        this.refresh();
      });
      this.skillButtons.push({ button, image, number, cooldown, instanceId: null, icon: '' });
      this.combatControls.append(button);
    }
    this.autoAttackStatus = element('div', 'html-game-ui__auto-attack');
    this.autoAttackStatus.setAttribute('role', 'img');
    this.autoAttackStatus.setAttribute('aria-label', 'Autoataque pronto');
    this.autoAttackGlyph = element('span', 'html-game-ui__auto-attack-glyph');
    const sword = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sword.setAttribute('viewBox', '0 0 48 48');
    sword.setAttribute('aria-hidden', 'true');
    sword.classList.add('html-game-ui__auto-attack-sword');
    const swordBlade = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    swordBlade.setAttribute('d', 'M24 3 30 21 26 25 26 31 22 31 22 25 18 21Z');
    swordBlade.setAttribute('fill', '#f5ead0');
    swordBlade.setAttribute('stroke', '#6b3b19');
    swordBlade.setAttribute('stroke-width', '1.4');
    const swordGuard = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    swordGuard.setAttribute('d', 'M12 27 36 27 32 31 16 31Z');
    swordGuard.setAttribute('fill', '#e8b653');
    swordGuard.setAttribute('stroke', '#713c17');
    swordGuard.setAttribute('stroke-width', '1.2');
    const swordHandle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    swordHandle.setAttribute('d', 'M22 31 26 31 26 41 24 45 22 41Z');
    swordHandle.setAttribute('fill', '#7a351b');
    swordHandle.setAttribute('stroke', '#e8b653');
    swordHandle.setAttribute('stroke-width', '1');
    sword.append(swordBlade, swordGuard, swordHandle);
    this.autoAttackGlyph.append(sword);
    this.autoAttackCooldown = element('span', 'html-game-ui__auto-attack-cooldown');
    this.autoAttackStatus.append(this.autoAttackGlyph, this.autoAttackCooldown);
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
    const now = game.time?.now ?? 0;
    const player = game.player;
    const slots = game.waifuAbilities?.getActiveAbilitySlots?.(now) || [null, null, null];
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
      entry.number.hidden = Boolean(slot);
      const remaining = slot?.remainingMs || 0;
      entry.cooldown.hidden = !slot || remaining <= 0;
      entry.cooldown.textContent = remaining > 0 ? String(Math.ceil(remaining / 1000)) : '';
      const canUse = Boolean(slot && player?.alive && player.energy >= slot.energyCost && target?.alive && remaining <= 0);
      button.disabled = !canUse;
      button.setAttribute('aria-label', slot
        ? slot.name + ' — ' + slot.cardName + (remaining > 0 ? ', recarga ' + Math.ceil(remaining / 1000) + ' segundos' : ', ' + (canUse ? 'pronta' : 'indisponível'))
        : 'Espaço de habilidade ' + (index + 1) + ' vazio');
      button.title = slot ? slot.name : 'Espaço vazio';
    });
    const cooldown = game.combatResolver?.getPlayerAttackCooldown?.(now) || { remainingMs: 0, durationMs: 0, progress: 1, ready: true };
    const remaining = cooldown.remainingMs || 0;
    const progress = Math.max(0, Math.min(1, cooldown.progress ?? 1));
    this.autoAttackStatus.style.setProperty('--cooldown-progress', String(progress));
    this.autoAttackCooldown.textContent = '';
    this.autoAttackStatus.setAttribute('aria-label', remaining > 0
      ? 'Autoataque em recarga por ' + (remaining / 1000).toFixed(1) + ' segundos'
      : 'Autoataque pronto');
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
    if (this.combatControls && this.scene) {
      const height = this.scene.scale.height;
      const skillSize = Math.max(42, Math.min(56, this.scene.scale.width * 0.13));
      const gap = height <= 620 ? 4 : 7;
      const controlsHeight = 3 * skillSize + 3 * gap + 60;
      const top = height - Math.max(12, 12) - controlsHeight;
      if (x >= 8 && x <= 8 + skillSize && y >= top && y <= height - 12) return true;
    }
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
    this.combatControls?.remove();
    this.root?.remove();
    this.root = null;
    this.portraitButton = null;
    this.portraitImage = null;
    this.combatControls = null;
    this.skillButtons = null;
    this.autoAttackStatus = null;
    this.gameScene = null;
    this.onPanelVisibilityChange = null;
    this.scene = null;
  }
}
