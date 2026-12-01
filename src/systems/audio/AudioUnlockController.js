/**
 * Mobile browsers require a user gesture before WebAudio can play.
 * Unlock is attempted from the first real pointer/touch/key interaction.
 */
export default class AudioUnlockController {
  constructor(soundManager, { target = globalThis.document } = {}) {
    this.soundManager = soundManager;
    this.target = target;
    this.unlocked = false;
    this.handleGesture = this.handleGesture.bind(this);
    target?.addEventListener('pointerdown', this.handleGesture, { capture: true, passive: true });
    target?.addEventListener('touchstart', this.handleGesture, { capture: true, passive: true });
    target?.addEventListener('keydown', this.handleGesture, { capture: true });
  }

  async handleGesture() {
    if (this.unlocked || !this.soundManager) return;
    const context = this.soundManager.context;
    if (!context || context.state === 'running') {
      this.unlocked = true;
      this.removeListeners();
      return;
    }
    try {
      await context.resume();
      if (context.state === 'running') {
        this.unlocked = true;
        this.removeListeners();
      }
    } catch (error) {
      // A later user gesture may succeed; keep listeners until then.
    }
  }

  removeListeners() {
    this.target?.removeEventListener('pointerdown', this.handleGesture, true);
    this.target?.removeEventListener('touchstart', this.handleGesture, true);
    this.target?.removeEventListener('keydown', this.handleGesture, true);
  }

  destroy() {
    this.removeListeners();
    this.soundManager = null;
    this.target = null;
  }
}
