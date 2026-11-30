export default class GameplayCommandQueue {
  constructor() { this.pending = []; this.destroyed = false; }
  enqueue(command) {
    if (this.destroyed || !command || typeof command.type !== 'string') return false;
    this.pending.push(command);
    return true;
  }
  drain(handler) {
    if (this.destroyed || typeof handler !== 'function') return 0;
    const commands = this.pending.splice(0);
    for (const command of commands) handler(command);
    return commands.length;
  }
  clear() { this.pending.length = 0; }
  destroy() { this.clear(); this.destroyed = true; }
}
