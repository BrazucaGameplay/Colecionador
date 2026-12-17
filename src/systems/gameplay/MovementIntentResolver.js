const PRIORITY = Object.freeze({ idle: 0, ai: 30, pursuit: 50, manual: 100 });
export default class MovementIntentResolver {
  constructor() { this.intents = new Map(); }
  submit(actorId, intent) {
    if (!actorId || !intent || !Number.isFinite(intent.x) || !Number.isFinite(intent.y)) return false;
    const priority = Number.isFinite(intent.priority) ? intent.priority : (PRIORITY[intent.kind] ?? 0);
    const current = this.intents.get(actorId);
    if (!current || priority >= current.priority) {
      this.intents.set(actorId, { ...intent, priority });
      return true;
    }
    return false;
  }
  resolve(actorId) { return this.intents.get(actorId) || null; }
  clear(actorId) { return this.intents.delete(actorId); }
  clearAll() { this.intents.clear(); }
  destroy() { this.clearAll(); }
}
