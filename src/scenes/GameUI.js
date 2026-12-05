import '../ui/styles/html-game-ui.css';
import * as Phaser from 'phaser';
import PlayerHUD from '../ui/HUD/PlayerHUD.js';
import HtmlGameUI from '../ui/HtmlGameUI.js';
import { getCanvasLogicalSize, getCanvasPixelRatio } from '../core/rendering/CanvasResolutionController.js';

const UI_ASSETS = [
  ['ui-button-menu', 'buttons/botao_menu_400x100_transparente.webp'],
  ['ui-hud-status', 'hud/moldura_hp_energia_sem_barras_600px.webp']
];

export default class GameUI extends Phaser.Scene {
  constructor() {
    super('GameUI');
    this.refreshElapsed = 0;
    this.defeatOverlay = null;
    this.defeatText = null;
    this.defeatTimer = null;
  }

  preload() {
    const base = import.meta.env.BASE_URL + 'assets/ui/';
    for (const [key, path] of UI_ASSETS) {
      this.load.image(key, base + path + '?v=20261127-html-ui-v1');
    }
    this.load.on('loaderror', file => console.error('Falha ao carregar arte da HUD:', file.key, file.src));
  }

  create() {
    this.gameScene = this.scene.get('Game');
    this.gameScene.uiScene = this;
    this.input.setGlobalTopOnly(false);
    this.htmlUI = new HtmlGameUI(this, {
      openMenu: () => this.htmlUI?.activePanel?.key === 'menu' ? this.htmlUI.closePanel() : this.htmlUI.openPanel('menu'),
      openProfile: () => this.htmlUI?.openPanel('profile'),
      // GameUI integra a camada HTML ao subsistema de toque sem transferir
      // para a UI a responsabilidade de gerenciar ponteiros ou gestos.
      onPanelVisibilityChange: visible => this.gameScene?.touchInput?.setInputBlocked(visible)
    });
    this.hud = new PlayerHUD(this, {
      onMenu: () => this.htmlUI?.activePanel?.key === 'menu' ? this.htmlUI.closePanel() : this.htmlUI.openPanel('menu')
    });
    this.game.events.on('canvasresolutionchange', this.handleResize, this);
    this.handleResize({ width: this.scale.width, height: this.scale.height, pixelRatio: getCanvasPixelRatio(this.game) });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.refreshHud();
    window.dispatchEvent(new CustomEvent('colecionador:game-ready'));
  }

  isUiPointer(x, y) {
    return Boolean(this.htmlUI?.isUiPointer(x, y)) || Boolean(this.hud?.containsScreenPoint(x, y));
  }

  refreshHud() {
    const player = this.gameScene?.player;
    if (!player || !this.hud) return;
    this.hud.setPlayer(player);
    this.htmlUI?.refresh();
  }

  showDefeatSequence(onComplete = () => {}) {
    if (this.defeatOverlay) return;
    this.htmlUI?.closePanel();
    this.gameScene?.touchInput?.setInputBlocked(true);
    const size = getCanvasLogicalSize(this.game);
    this.defeatOverlay = this.add.rectangle(size.width / 2, size.height / 2, size.width, size.height, 0x000000, 1)
      .setScrollFactor(0).setDepth(10000).setAlpha(0);
    this.defeatText = this.add.text(size.width / 2, size.height / 2, 'FRACO', {
      fontFamily: 'Georgia, serif', fontSize: `${Math.max(42, Math.min(72, size.width * 0.16))}px`,
      fontStyle: 'bold', color: '#ffffff', stroke: '#240d0d', strokeThickness: 5, align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10001).setAlpha(0);
    this.tweens.add({
      targets: this.defeatOverlay, alpha: 1, duration: 420, ease: 'Sine.easeIn',
      onComplete: () => {
        this.defeatText?.setAlpha(1);
        this.defeatTimer = this.time.delayedCall(1500, () => {
          this.defeatText?.setAlpha(0);
          onComplete();
          this.defeatOverlay?.destroy(); this.defeatOverlay = null;
          this.defeatText?.destroy(); this.defeatText = null;
          this.gameScene?.touchInput?.setInputBlocked(false);
        });
      }
    });
  }

  openPanel(key) {
    this.htmlUI?.openPanel(key);
  }

  closePanel() {
    this.htmlUI?.closePanel();
  }

  handleResize({ width, height, pixelRatio } = {}) {
    const logicalSize = getCanvasLogicalSize(this.game);
    const logicalWidth = Number(width) > 0 ? Number(width) : logicalSize.width;
    const logicalHeight = Number(height) > 0 ? Number(height) : logicalSize.height;
    const ratio = Number(pixelRatio) > 0 ? Number(pixelRatio) : getCanvasPixelRatio(this.game);
    const canvas = this.game.canvas;
    this.cameras.main.setViewport(0, 0, canvas.width, canvas.height);
    if (this.defeatOverlay) this.defeatOverlay.setPosition(logicalWidth / 2, logicalHeight / 2).setSize(logicalWidth, logicalHeight);
    if (this.defeatText) this.defeatText.setPosition(logicalWidth / 2, logicalHeight / 2);
    this.cameras.main.setOrigin(0, 0).setZoom(ratio).setScroll(0, 0);
    this.cameras.main.roundPixels = true;
    this.htmlUI?.layout();
    this.hud?.layout({ width: logicalWidth, height: logicalHeight });
  }

  update(time, delta = 16.67) {
    this.refreshElapsed += Math.max(0, delta);
    if (this.refreshElapsed < 100) return;
    this.refreshElapsed = 0;
    this.refreshHud();
  }

  shutdown() {
    this.defeatTimer?.remove?.(false);
    this.defeatOverlay?.destroy(); this.defeatOverlay = null;
    this.defeatText?.destroy(); this.defeatText = null;
    this.game.events.off('canvasresolutionchange', this.handleResize, this);
    this.htmlUI?.destroy();
    this.htmlUI = null;
    this.hud?.destroy();
    this.hud = null;
    if (this.gameScene?.uiScene === this) this.gameScene.uiScene = null;
    this.gameScene = null;
  }
}
