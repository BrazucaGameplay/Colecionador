/** Coalesces frequent progress updates into one synchronous storage write. */
export default class DebouncedSaveScheduler {
  constructor(save, { delay = 1000, setTimer = (callback, ms) => globalThis.setTimeout(callback, ms), clearTimer = timer => globalThis.clearTimeout(timer) } = {}) {
    if (typeof save !== 'function') throw new TypeError('DebouncedSaveScheduler exige uma função de gravação.');
    this.save = save;
    this.delay = Math.max(0, Number(delay) || 0);
    this.setTimer = setTimer;
    this.clearTimer = clearTimer;
    this.timer = null;
    this.pending = false;
    this.destroyed = false;
  }

  schedule() {
    if (this.destroyed) return false;
    this.pending = true;
    if (this.timer !== null) this.clearTimer(this.timer);
    this.timer = this.setTimer(() => {
      this.timer = null;
      this.flush();
    }, this.delay);
    return true;
  }

  flush() {
    if (this.destroyed || !this.pending) return false;
    if (this.timer !== null) this.clearTimer(this.timer);
    this.timer = null;
    this.pending = false;
    return this.save();
  }

  destroy() {
    if (this.timer !== null) this.clearTimer(this.timer);
    this.timer = null;
    this.pending = false;
    this.destroyed = true;
  }
}
