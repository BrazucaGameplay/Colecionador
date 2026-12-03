/** Barramento síncrono de eventos do domínio de combate. */
export default class CombatEventBus {
  constructor() {
    this.listeners = new Map();
    this.owners = new Map();
    this.destroyed = false;
  }

  on(type, listener, ownerId = null) {
    if (this.destroyed) throw new Error('CombatEventBus encerrado.');
    if (typeof type !== 'string' || !type || typeof listener !== 'function') {
      throw new TypeError('Evento e listener são obrigatórios.');
    }
    let bucket = this.listeners.get(type);
    if (!bucket) this.listeners.set(type, bucket = new Set());
    bucket.add(listener);
    if (ownerId !== null && ownerId !== undefined) {
      let owned = this.owners.get(ownerId);
      if (!owned) this.owners.set(ownerId, owned = new Set());
      owned.add({ type, listener });
    }
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      bucket.delete(listener);
      if (!bucket.size) this.listeners.delete(type);
      if (ownerId !== null && ownerId !== undefined) {
        const owned = this.owners.get(ownerId);
        if (owned) {
          for (const entry of owned) {
            if (entry.type === type && entry.listener === listener) owned.delete(entry);
          }
          if (!owned.size) this.owners.delete(ownerId);
        }
      }
    };
  }

  off(ownerId) {
    const owned = this.owners.get(ownerId);
    if (!owned) return 0;
    let removed = 0;
    for (const entry of owned) {
      const bucket = this.listeners.get(entry.type);
      if (bucket?.delete(entry.listener)) removed++;
      if (bucket && !bucket.size) this.listeners.delete(entry.type);
    }
    this.owners.delete(ownerId);
    return removed;
  }

  emit(type, payload) {
    if (this.destroyed) return;
    const bucket = this.listeners.get(type);
    if (!bucket) return;
    for (const listener of bucket) listener(payload);
  }

  clear() {
    this.listeners.clear();
    this.owners.clear();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clear();
  }
}
