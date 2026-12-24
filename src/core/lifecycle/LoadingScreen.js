import '../../ui/styles/loading-screen.css';
import { LOADING_IMAGES } from './loading-images.js';

const BASE_URL = import.meta.env.BASE_URL;
const ROTATION_INTERVAL = 1500;
const IMAGE_FADE_DURATION = 320;

export default class LoadingScreen {
  constructor(root = document.getElementById('loading-screen')) {
    this.root = root;
    this.art = root?.querySelector('.loading-art');
    this.backdrop = root?.querySelector('.loading-backdrop');
    this.fill = root?.querySelector('.loading-fill');
    this.percent = root?.querySelector('.loading-percent');
    this.message = root?.querySelector('.loading-message');
    this.hint = root?.querySelector('.loading-hint');
    this.images = [...LOADING_IMAGES];
    this.imageIndex = -1;
    this.rotationTimer = null;
    this.onProgress = event => this.setProgress(event.detail?.progress ?? 0, event.detail?.message);
    this.onShow = event => this.show(event.detail?.message);
    this.onReady = () => this.hide();
    this.onError = event => this.showLoadError(event.detail?.message);
    window.addEventListener('colecionador:loading-show', this.onShow);
    window.addEventListener('colecionador:loading-progress', this.onProgress);
    window.addEventListener('colecionador:loading-error', this.onError);
    window.addEventListener('colecionador:game-ready', this.onReady);
    this.showNextImage();
    this.startRotation();
  }

  showNextImage() {
    if (!this.images.length || !this.art) return;
    this.imageIndex = (this.imageIndex + 1) % this.images.length;
    const src = BASE_URL + this.images[this.imageIndex].replace(/^\//, '');
    const probe = new Image();

    probe.onload = () => {
      if (!this.root || this.root.classList.contains('is-hidden')) return;

      const applyImage = () => {
        if (!this.root || this.root.classList.contains('is-hidden')) return;
        this.art.src = src;
        if (this.backdrop) {
          this.backdrop.style.backgroundImage = `url("${src}")`;
          this.backdrop.style.opacity = '0.9';
        }
        requestAnimationFrame(() => this.art?.classList.add('is-visible'));
      };

      if (this.art.getAttribute('src')) {
        this.art.classList.remove('is-visible');
        if (this.backdrop) this.backdrop.style.opacity = '0';
        window.setTimeout(applyImage, IMAGE_FADE_DURATION);
      } else {
        applyImage();
      }
    };

    probe.onerror = () => {
      this.images.splice(this.imageIndex, 1);
      this.imageIndex--;
      if (!this.images.length) this.showFallback();
    };
    probe.src = src;
  }

  startRotation() {
    if (this.images.length > 1 && this.rotationTimer === null) {
      this.rotationTimer = window.setInterval(() => this.showNextImage(), ROTATION_INTERVAL);
    }
  }

  show(message = 'Carregando a ilha...') {
    if (!this.root) return;
    this.root.removeAttribute('data-loading-error');
    this.root.classList.remove('is-hidden');
    this.setProgress(0, message);
    this.startRotation();
  }

  showFallback() {
    this.art?.classList.remove('is-visible');
    if (this.backdrop) this.backdrop.style.backgroundImage = '';
    if (this.hint) this.hint.textContent = 'Preparando o mundo para sua aventura';
  }

  setProgress(progress, message) {
    const value = Math.max(0, Math.min(100, Math.round(progress * 100)));
    if (this.fill) this.fill.style.width = value + '%';
    if (this.percent) this.percent.textContent = value + '%';
    if (this.message && message) this.message.textContent = message;
    if (this.hint && !message) this.hint.textContent = value < 100 ? 'Carregando recursos do mundo' : 'Finalizando...';
  }

  showLoadError(message) {
    if (this.message) this.message.textContent = 'Falha ao preparar o jogo';
    if (this.hint) this.hint.textContent = (message || 'Verifique sua conexão e recarregue a página').slice(0, 140);
    if (this.root) this.root.setAttribute('data-loading-error', 'true');
    if (this.rotationTimer) {
      window.clearInterval(this.rotationTimer);
      this.rotationTimer = null;
    }
  }

  hide() {
    if (!this.root) return;
    this.setProgress(1, 'Aventura pronta');
    this.root.classList.add('is-hidden');
    if (this.rotationTimer) {
      window.clearInterval(this.rotationTimer);
      this.rotationTimer = null;
    }
  }
}
