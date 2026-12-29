import { GAME_VERSION } from '../config/game-version.js';

const CHECK_INTERVAL_MS = 30_000;
const INITIAL_CHECK_DELAY_MS = 5_000;

export default class UpdateManager {
  constructor({ getGame, currentVersion = GAME_VERSION } = {}) {
    this.getGame = getGame;
    this.currentVersion = currentVersion;
    this.timer = null;
    this.initialTimer = null;
    this.checking = false;
    this.applyingUpdate = false;
    this.updateRequired = false;
    this.overlay = null;
    this.statusNode = null;
    this.retryButton = null;
    this.visibilityHandler = () => {
      if (document.visibilityState === 'visible') void this.check();
    };
  }

  start() {
    if (import.meta.env.DEV || this.timer) return this;
    this.initialTimer = globalThis.setTimeout(() => void this.check(), INITIAL_CHECK_DELAY_MS);
    this.timer = globalThis.setInterval(() => void this.check(), CHECK_INTERVAL_MS);
    document.addEventListener('visibilitychange', this.visibilityHandler);
    return this;
  }

  async check() {
    if (this.checking || this.updateRequired || document.visibilityState === 'hidden') return;
    this.checking = true;
    try {
      const url = new URL(`${import.meta.env.BASE_URL}app-version.json`, window.location.href);
      url.searchParams.set('check', String(Date.now()));
      const response = await fetch(url, {
        cache: 'no-store',
        headers: { 'cache-control': 'no-cache' }
      });
      if (!response.ok) return;
      const published = await response.json();
      if (typeof published?.version !== 'string' || published.version === this.currentVersion) return;
      this.updateRequired = true;
      this.showOverlay();
      await this.applyUpdate();
    } catch (error) {
      console.warn('[UpdateManager] Não foi possível verificar a versão publicada.', error);
    } finally {
      this.checking = false;
    }
  }

  showOverlay() {
    if (this.overlay) return;
    const overlay = document.createElement('section');
    overlay.setAttribute('role', 'alertdialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'required-update-title');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:30000',
      'display:grid',
      'place-items:center',
      'padding:24px',
      'background:rgba(3,8,18,.96)',
      'color:#fff',
      'font-family:system-ui,sans-serif',
      'text-align:center'
    ].join(';');

    const panel = document.createElement('div');
    panel.style.cssText = 'width:min(100%,420px);padding:28px 22px;border:1px solid rgba(219,178,92,.75);border-radius:16px;background:#101b2d;box-shadow:0 18px 60px #0008';
    const title = document.createElement('h1');
    title.id = 'required-update-title';
    title.textContent = 'Atualização obrigatória';
    title.style.cssText = 'margin:0 0 12px;color:#f4d28a;font-size:22px';
    const message = document.createElement('p');
    message.textContent = 'Uma nova versão do jogo está disponível. O progresso será sincronizado antes de reiniciar.';
    message.style.cssText = 'margin:0 0 14px;line-height:1.5';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.textContent = 'Salvando progresso...';
    status.style.cssText = 'min-height:24px;margin:0 0 18px;color:#d7dfed;font-size:14px';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'TENTAR ATUALIZAR NOVAMENTE';
    retry.hidden = true;
    retry.style.cssText = 'min-height:46px;padding:0 20px;border:1px solid #f4d28a;border-radius:9px;background:#8b5b1b;color:#fff;font-weight:700;cursor:pointer;touch-action:manipulation;pointer-events:auto;position:relative;z-index:1;user-select:none;-webkit-tap-highlight-color:transparent';
    const retryUpdate = event => {
      event.preventDefault();
      event.stopPropagation();
      if (this.applyingUpdate) return;
      retry.disabled = true;
      retry.hidden = true;
      status.textContent = 'Nova tentativa: sincronizando seu progresso...';
      void this.applyUpdate();
    };
    retry.addEventListener('pointerup', retryUpdate);
    retry.addEventListener('click', retryUpdate);
    panel.append(title, message, status, retry);
    overlay.append(panel);
    document.body.append(overlay);
    this.overlay = overlay;
    this.statusNode = status;
    this.retryButton = retry;
  }

  async applyUpdate() {
    if (this.applyingUpdate) return false;
    this.applyingUpdate = true;
    if (!this.overlay) this.showOverlay();
    if (this.retryButton) {
      this.retryButton.hidden = true;
      this.retryButton.disabled = true;
    }
    if (this.statusNode) this.statusNode.textContent = 'Sincronizando seu progresso...';

    try {
      const game = this.getGame?.();
      let gameScene = null;
      try {
        gameScene = game?.scene?.getScene?.('Game') || null;
      } catch (error) {
        throw new Error('Não foi possível acessar a sessão atual do jogo. ' + (error?.message || ''));
      }
      const hasActiveGame = Boolean(gameScene?.player && gameScene?.saveManager);
      const cloud = globalThis.colecionadorCloudSync;
      const canRetrySnapshot = Boolean(
        hasActiveGame && cloud && typeof cloud.retryPendingSave === 'function'
      );
      let persisted = false;

      if (hasActiveGame) {
        if (!cloud?.sessionBlocked) {
          persisted = gameScene.persistProgress?.() === true;
        }
        if (persisted !== true && !canRetrySnapshot) {
          this.showRetry('Não foi possível preparar o salvamento. O jogo continua bloqueado para proteger seu progresso.');
          return false;
        }
        try {
          game.scene.pause('Game');
          if (game.scene.isActive?.('GameUI')) game.scene.pause('GameUI');
        } catch (error) {
          console.warn('[UpdateManager] Não foi possível pausar as cenas antes da atualização.', error);
        }
      }

      if (cloud) {
        let saved = false;
        try {
          if (hasActiveGame && canRetrySnapshot && (cloud.sessionBlocked || persisted !== true)) {
            saved = await cloud.retryPendingSave(gameScene.saveManager.data);
          } else {
            saved = await cloud.flushPendingSave();
          }
          if (saved !== true && hasActiveGame && canRetrySnapshot) {
            saved = await cloud.retryPendingSave(gameScene.saveManager.data);
          }
        } catch (error) {
          console.error('[UpdateManager] Falha ao sincronizar antes da atualização.', error);
        }
        if (saved !== true) {
          this.showRetry('A sincronização não foi confirmada. Verifique a conexão e tente novamente; seu progresso não será descartado.');
          return false;
        }
      } else if (hasActiveGame) {
        this.showRetry('A conexão de salvamento não está disponível. O jogo não será reiniciado para evitar perda de progresso.');
        return false;
      }

      if (this.statusNode) this.statusNode.textContent = 'Atualização pronta. Reiniciando o jogo...';
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('__required_update', String(Date.now()));
      window.location.replace(nextUrl.toString());
      return true;
    } catch (error) {
      console.error('[UpdateManager] Não foi possível concluir a atualização obrigatória.', error);
      this.showRetry('Não foi possível concluir a atualização. Verifique a conexão e tente novamente; seu progresso será preservado.');
      return false;
    } finally {
      this.applyingUpdate = false;
    }
  }

  showRetry(message) {
    if (this.statusNode) this.statusNode.textContent = message;
    if (this.retryButton) {
      this.retryButton.hidden = false;
      this.retryButton.disabled = false;
    }
  }

  destroy() {
    if (this.initialTimer !== null) globalThis.clearTimeout(this.initialTimer);
    if (this.timer !== null) globalThis.clearInterval(this.timer);
    document.removeEventListener('visibilitychange', this.visibilityHandler);
    this.overlay?.remove();
    this.overlay = null;
    this.statusNode = null;
    this.retryButton = null;
    this.initialTimer = null;
    this.timer = null;
  }
}
