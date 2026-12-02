/** Barramento síncrono de eventos do domínio de combate. */
export default class CombatEventBus {
  constructor() { this.listeners = new Map(); this.destroyed = false; }

  on(type, listener) {
    if (this.destroyed) throw new Error('CombatEventBus encerrado.');
    if (typeof type !== 'string' || !type || typeof listener !== 'function') throw new TypeError('Evento e listener são obrigatórios.');
    let bucket = this.listeners.get(type);
    if (!bucket) this.listeners.set(type, bucket = new Set());
    bucket.add(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      bucket.delete(listener);
      if (!bucket.size) this.listeners.delete(type);
    };
  }

  emit(type, payload) {
    if (this.destroyed) return;
    const bucket = this.listeners.get(type);
    if (!bucket) return;
    for (const listener of [...bucket]) listener(payload);
  }

  clear() { this.listeners.clear(); }
  destroy() { if (this.destroyed) return; this.destroyed = true; this.clear(); }
}
