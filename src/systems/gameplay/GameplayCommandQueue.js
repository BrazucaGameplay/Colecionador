export default class GameplayCommandQueue {
  constructor() { this.pending = []; this.destroyed = false; }
  enqueue(command) {
    if (this.destroyed || !command || typeof command.type !== 'string') return false;
    this.pending.push(command);
    return true;
  }
  drain(handler) {
    if (this.destroyed || typeof handler !== 'function') return 0;
    let processed = 0;
    while (this.pending.length) {
      const command = this.pending.shift();
      handler(command);
      processed += 1;
    }
    return processed;
  }
  clear() { this.pending.length = 0; }
  destroy() { this.clear(); this.destroyed = true; }
}
