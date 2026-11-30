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
    if (!portrait && !this.portraitFallback.hidden) this.portraitFallback.hidden = false;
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
