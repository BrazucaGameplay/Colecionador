import '../ui/styles/html-game-ui.css';
import * as Phaser from 'phaser';
import PlayerHUD from '../ui/HUD/PlayerHUD.js';
import HtmlGameUI from '../ui/HtmlGameUI.js';
import { getCanvasLogicalSize, getCanvasPixelRatio } from '../core/rendering/CanvasResolutionController.js';
import { requestPlaygamaRewardedReviveAd } from '../core/ads/PlaygamaRewardedReviveAd.js';

export default class GameUI extends Phaser.Scene {
  constructor() {
    super('GameUI');
    this.refreshElapsed = 0;
    this.defeatOverlay = null;
    this.defeatPanel = null;
    this.defeatTitle = null;
    this.defeatHint = null;
    this.defeatTimer = null;
    this.defeatWaitTimer = null;
    this.defeatAdButton = null;
    this.defeatWaitButton = null;
    this.defeatStatus = null;
    this.defeatBusy = false;
    this.defeatCompleted = false;
    this.defeatWaitExpired = false;
    this.defeatDeadline = 0;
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
    if (this.defeatAdButton) return;
    this.defeatCompleted = false;
    this.defeatBusy = false;
    this.defeatWaitExpired = false;
    this.defeatDeadline = (Number(this.gameScene?._playerDefeatedAt) || Date.now()) + 180000;
    this.defeatOnComplete = onComplete;
    this.htmlUI?.closePanel();
    this.gameScene?.touchInput?.setInputBlocked(true);

    this.defeatOverlay = this.add.graphics().setScrollFactor(0).setDepth(10000);
    this.defeatPanel = this.add.graphics().setScrollFactor(0).setDepth(10001);
    this.defeatTitle = this.add.text(0, 0, 'VOCÊ FOI DERROTADO', {
      fontFamily: 'Arial, sans-serif', fontSize: '20px', fontStyle: 'bold',
      color: '#f6d58d', align: 'center', stroke: '#24170c', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10002);
    this.defeatHint = this.add.text(0, 0, 'Escolha como deseja retornar.', {
      fontFamily: 'Arial, sans-serif', fontSize: '13px',
      color: '#d8e0e9', align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10002);
    this.defeatAdButton = this.add.text(0, 0, 'ASSISTIR ANÚNCIO PARA REVIVER', {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', fontStyle: 'bold',
      color: '#ffffff', backgroundColor: '#286344',
      padding: { x: 14, y: 13 }, align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10002)
      .setInteractive({ useHandCursor: true });
    this.defeatAdButton.on('pointerdown', () => void this.handleRewardedRevive());
    this.defeatWaitButton = this.add.text(0, 0, 'RETORNO AUTOMÁTICO EM 03:00', {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', fontStyle: 'bold',
      color: '#f4d28a', align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10002);
    this.defeatStatus = this.add.text(0, 0, 'Ou aguarde o fim da contagem.', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#c5ced8',
      align: 'center', wordWrap: { width: 380 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10002);

    const size = getCanvasLogicalSize(this.game);
    this.layoutDefeatOverlay(size.width, size.height);
    this.updateDefeatCountdown();
    if (!this.defeatCompleted) {
      this.defeatWaitTimer = this.time.addEvent({
        delay: 250, loop: true,
        callback: () => this.updateDefeatCountdown()
      });
    }
  }

  layoutDefeatOverlay(width, height) {
    if (!this.defeatOverlay || !this.defeatPanel) return;
    const panelWidth = Math.max(240, Math.min(440, width - 28));
    const panelHeight = Math.min(292, Math.max(220, height - 20));
    const centerX = width / 2;
    const centerY = Math.max(panelHeight / 2 + 10, Math.min(height - panelHeight / 2 - 10, height * 0.56));
    const top = centerY - panelHeight / 2;
    const buttonWidth = panelWidth - 36;

    this.defeatOverlay.clear();
    this.defeatOverlay.fillStyle(0x050b14, 0.58);
    this.defeatOverlay.fillRect(0, 0, width, height);

    this.defeatPanel.clear();
    this.defeatPanel.fillStyle(0x101b2a, 0.97);
    this.defeatPanel.fillRoundedRect(centerX - panelWidth / 2, top, panelWidth, panelHeight, 16);
    this.defeatPanel.lineStyle(3, 0xb88a45, 1);
    this.defeatPanel.strokeRoundedRect(centerX - panelWidth / 2, top, panelWidth, panelHeight, 16);
    this.defeatPanel.lineStyle(1, 0x6c522e, 0.9);
    this.defeatPanel.strokeRoundedRect(centerX - panelWidth / 2 + 7, top + 7, panelWidth - 14, panelHeight - 14, 11);

    this.defeatTitle?.setPosition(centerX, top + 34);
    this.defeatHint?.setPosition(centerX, top + 66);
    this.defeatAdButton?.setPosition(centerX, top + 119).setFixedSize(buttonWidth, 50);
    this.defeatWaitButton?.setPosition(centerX, top + 190);
    this.defeatStatus?.setPosition(centerX, top + panelHeight - 34)
      .setWordWrapWidth(panelWidth - 36);
  }

  async handleRewardedRevive() {
    if (this.defeatBusy || this.defeatCompleted) return;
    this.defeatBusy = true;
    this.defeatAdButton?.disableInteractive().setAlpha(0.55).setText('CARREGANDO ANÚNCIO...');
    this.defeatStatus?.setText('Aguarde enquanto buscamos um anúncio.');
    const adResult = await requestPlaygamaRewardedReviveAd();
    if (this.defeatCompleted || !this.gameScene) return;
    if (!adResult?.granted && adResult?.reason !== 'no_fill') {
      this.defeatBusy = false;
      if (this.defeatWaitExpired) {
        this.completeDefeat(false);
        return;
      }
      const messages = {
        no_fill: 'A Playgama não encontrou anúncio disponível neste momento.',
        sdk_unavailable: 'O serviço de anúncios da Playgama não está disponível.',
        sdk_init_failed: 'Não foi possível inicializar o serviço de anúncios da Playgama.',
        ad_request_failed: 'Não foi possível solicitar um anúncio à Playgama.',
        ad_timeout: 'A Playgama não concluiu a exibição do anúncio dentro do prazo.',
        rewarded_format_unsupported: 'Este navegador ou dispositivo não oferece suporte ao anúncio premiado.',
        gpt_script_load_failed: 'Não foi possível carregar o serviço de anúncios da Playgama. Verifique a conexão.',
        request_not_sent: 'A Playgama não conseguiu iniciar a solicitação do anúncio.',
        response_timeout: 'A Playgama não respondeu à solicitação do anúncio dentro do prazo.',
        render_timeout: 'A Playgama respondeu, mas não concluiu a entrega do anúncio.',
        rewarded_ready_timeout: 'O anúncio não ficou pronto para exibição dentro do prazo.',
        rewarded_display_rejected: 'A Playgama encontrou um anúncio, mas recusou a exibição.',
        rewarded_display_error: 'Ocorreu um erro ao tentar exibir o anúncio.',
        closed_without_reward: 'O anúncio foi fechado antes da confirmação da recompensa.',
        gpt_request_error: 'Ocorreu um erro ao solicitar o anúncio à Playgama.',
        gpt_initialization_error: 'Não foi possível inicializar o serviço de anúncios da Playgama.'
      };
      const message = messages[adResult?.reason] || 'Não foi possível exibir um anúncio.';
      console.warn('[PlaygamaRewardedReviveAd] Diagnóstico da tentativa:', adResult);
      this.defeatAdButton?.setText('TENTAR ANÚNCIO NOVAMENTE').setAlpha(1).setInteractive({ useHandCursor: true });
      this.defeatStatus?.setText(message);
      return;
    }
    this.defeatAdButton?.setText('RECOMPENSA RECEBIDA').setAlpha(0.55);
    this.defeatStatus?.setText(adResult?.reason === 'no_fill'
      ? 'Nenhum anúncio disponível. Liberando a recompensa...'
      : 'Confirmando a recompensa no servidor...');
    const revived = await this.gameScene?.authorizeRewardedRevive?.();
    if (this.defeatCompleted || !this.gameScene) return;
    if (revived) {
      this.completeDefeat(true);
      return;
    }
    this.defeatBusy = false;
    if (this.defeatWaitExpired) {
      this.completeDefeat(false);
      return;
    }
    this.defeatStatus?.setText('O servidor não confirmou a recompensa. Você poderá retornar quando a contagem terminar.');
  }

  updateDefeatCountdown() {
    if (this.defeatCompleted || !this.defeatWaitButton) return;
    const remaining = Math.max(0, Math.ceil((this.defeatDeadline - Date.now()) / 1000));
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    this.defeatWaitButton.setText(`AGUARDANDO ${minutes}:${seconds}`);
    if (remaining > 0) return;

    this.defeatWaitTimer?.remove(false);
    this.defeatWaitTimer = null;
    if (this.defeatBusy) {
      this.defeatWaitExpired = true;
      this.defeatStatus?.setText('Tempo encerrado. Aguardando a conclusão do anúncio...');
      return;
    }
    this.completeDefeat(false);
  }

  completeDefeat(alreadyRevived = false) {
    if (this.defeatCompleted) return false;
    if (!alreadyRevived && this.defeatOnComplete?.() === false) {
      this.defeatStatus?.setText('Não foi possível retornar. Tente novamente.');
      return false;
    }
    this.defeatCompleted = true;
    this.defeatTimer?.remove?.(false);
    this.defeatWaitTimer?.remove?.(false);
    this.defeatWaitTimer = null;
    this.defeatAdButton?.destroy(); this.defeatAdButton = null;
    this.defeatWaitButton?.destroy(); this.defeatWaitButton = null;
    this.defeatStatus?.destroy(); this.defeatStatus = null;
    this.defeatTitle?.destroy(); this.defeatTitle = null;
    this.defeatHint?.destroy(); this.defeatHint = null;
    this.defeatPanel?.destroy(); this.defeatPanel = null;
    this.defeatOverlay?.destroy(); this.defeatOverlay = null;
    this.gameScene?.touchInput?.setInputBlocked(false);
    return true;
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
    this.layoutDefeatOverlay(logicalWidth, logicalHeight);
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
    this.defeatWaitTimer?.remove?.(false);
    this.defeatAdButton?.destroy(); this.defeatAdButton = null;
    this.defeatWaitButton?.destroy(); this.defeatWaitButton = null;
    this.defeatStatus?.destroy(); this.defeatStatus = null;
    this.defeatTitle?.destroy(); this.defeatTitle = null;
    this.defeatHint?.destroy(); this.defeatHint = null;
    this.defeatPanel?.destroy(); this.defeatPanel = null;
    this.defeatOverlay?.destroy(); this.defeatOverlay = null;
    this.game.events.off('canvasresolutionchange', this.handleResize, this);
    this.htmlUI?.destroy();
    this.htmlUI = null;
    this.hud?.destroy();
    this.hud = null;
    if (this.gameScene?.uiScene === this) this.gameScene.uiScene = null;
    this.gameScene = null;
  }
}