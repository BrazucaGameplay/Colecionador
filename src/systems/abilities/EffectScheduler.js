/** Agenda determinística de efeitos temporários baseada no relógio da simulação. */
export default class EffectScheduler {
  constructor() { this.effects = new Map(); this.nextId = 1; this.destroyed = false; }

  schedule({ durationMs, intervalMs = 0, onTick = null, onExpire = null, now = 0, metadata = null } = {}) {
    if (this.destroyed) throw new Error('EffectScheduler encerrado.');
    const duration = Math.max(0, Number(durationMs) || 0);
    const interval = Math.max(0, Number(intervalMs) || 0);
    const id = this.nextId++;
    this.effects.set(id, {
      id, endsAt: Number(now) + duration, intervalMs: interval,
      nextTickAt: interval > 0 ? Number(now) + interval : Infinity,
      onTick: typeof onTick === 'function' ? onTick : null,
      onExpire: typeof onExpire === 'function' ? onExpire : null,
      metadata, cancelled: false
    });
    return id;
  }

  cancel(id, reason = 'cancelled') {
    const effect = this.effects.get(id);
    if (!effect) return false;
    this.effects.delete(id);
    effect.cancelled = true;
    effect.onExpire?.(effect, reason);
    return true;
  }

  cancelBySource(sourceId) {
    if (!sourceId) return 0;
    let cancelled = 0;
    for (const [id, effect] of this.effects) {
      if (effect.metadata?.sourceId !== sourceId) continue;
      if (this.cancel(id, 'source-removed')) cancelled++;
    }
    return cancelled;
  }

  update(now = 0) {
    if (this.destroyed || !this.effects.size) return;
    for (const [id, effect] of this.effects) {
      if (effect.onTick && now >= effect.nextTickAt && effect.nextTickAt <= effect.endsAt) {
        const lastDueTick = Math.min(now, effect.endsAt);
        const elapsedTicks = Math.floor((lastDueTick - effect.nextTickAt) / effect.intervalMs) + 1;
        effect.nextTickAt += elapsedTicks * effect.intervalMs;
        effect.onTick(effect, elapsedTicks, now);
      }
      if (now >= effect.endsAt) {
        this.effects.delete(id);
        effect.onExpire?.(effect, 'expired');
      }
    }
  }

  clear() { for (const id of [...this.effects.keys()]) this.cancel(id, 'cleared'); }
  destroy() { if (this.destroyed) return; this.clear(); this.destroyed = true; }
}
