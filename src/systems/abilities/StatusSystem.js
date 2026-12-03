/** Status temporários vinculados à entidade e ao relógio da simulação. */
export default class StatusSystem {
  constructor({ scheduler, definitions = {}, executeEffects = () => {} } = {}) {
    if (!scheduler) throw new TypeError('StatusSystem exige um scheduler.');
    this.scheduler = scheduler;
    this.definitions = definitions;
    this.executeEffects = executeEffects;
    this.entities = new Set();
    this.destroyed = false;
  }

  apply(entity, statusId, options = {}) {
    if (this.destroyed || !entity || !statusId) return null;
    const definition = this.definitions[statusId];
    if (!definition) return null;
    entity.statusEffects ||= new Map();
    const now = Number(options.now) || 0;
    const stackRule = options.stackRule || definition.stackRule || 'refresh';
    const storageId = stackRule === 'independent'
      ? statusId + ':' + String(this.scheduler.nextId)
      : statusId;
    const previous = entity.statusEffects.get(storageId);
    const maxStacks = Math.max(1, Number(options.maxStacks ?? definition.maxStacks) || 1);
    let stacks = Math.max(1, Number(options.stacks) || 1);
    if (previous && stackRule === 'stack') {
      stacks = Math.min(maxStacks, previous.stacks + stacks);
    } else if (previous && stackRule === 'refresh') {
      stacks = Math.min(maxStacks, previous.stacks);
    } else {
      stacks = Math.min(maxStacks, stacks);
    }
    if (previous?.scheduleId) this.scheduler.cancel(previous.scheduleId, 'replaced');
    const durationMs = Math.max(0, Number(options.durationMs ?? definition.durationMs) || 0);
    const status = {
      id: statusId,
      storageId,
      sourceId: options.sourceId || null,
      startedAt: now,
      endsAt: now + durationMs,
      stacks,
      maxStacks,
      metadata: options.metadata || previous?.metadata || null,
      scheduleId: null
    };
    const onExpire = (_scheduled, reason) => {
      if (entity.statusEffects?.get(storageId) !== status) return;
      if (reason === 'expired') this.run(options.onExpire || definition.onExpire, { entity, status, now: status.endsAt });
      entity.statusEffects.delete(storageId);
      if (!entity.statusEffects.size) this.entities.delete(entity);
    };
    status.scheduleId = this.scheduler.schedule({
      now,
      durationMs,
      intervalMs: Number(options.tickMs ?? definition.tickMs) || 0,
      metadata: status,
      onTick: (options.onTick || definition.onTick) ? (_scheduled, elapsedTicks, tickNow) => {
        if (entity.alive !== false) this.run(options.onTick || definition.onTick, {
          entity, status, now: tickNow, elapsedTicks
        });
      } : null,
      onExpire
    });
    entity.statusEffects.set(storageId, status);
    this.entities.add(entity);
    this.run(options.onApply || definition.onApply, { entity, status, now });
    return status;
  }

  run(effects, context) {
    if (!effects) return;
    this.executeEffects(Array.isArray(effects) ? effects : [effects], context);
  }

  has(entity, id) {
    if (!entity?.statusEffects) return false;
    if (entity.statusEffects.has(id)) return true;
    for (const status of entity.statusEffects.values()) if (status.id === id) return true;
    return false;
  }

  getStacks(entity, id) {
    if (!entity?.statusEffects) return 0;
    let total = 0;
    for (const status of entity.statusEffects.values()) {
      if (status.id === id) total += status.stacks || 0;
    }
    return total;
  }

  remove(entity, id) {
    if (!entity?.statusEffects) return false;
    let removed = false;
    for (const [storageId, status] of entity.statusEffects) {
      if (storageId !== id && status.id !== id) continue;
      entity.statusEffects.delete(storageId);
      if (status.scheduleId) this.scheduler.cancel(status.scheduleId, 'removed');
      removed = true;
    }
    if (!entity.statusEffects.size) this.entities.delete(entity);
    return removed;
  }

  removeBySource(sourceId) {
    if (!sourceId) return 0;
    let removed = 0;
    for (const entity of this.entities) {
      for (const [storageId, status] of entity.statusEffects || []) {
        if (status.sourceId === sourceId) {
          entity.statusEffects.delete(storageId);
          if (status.scheduleId) this.scheduler.cancel(status.scheduleId, 'removed');
          removed++;
        }
      }
      if (!entity.statusEffects.size) this.entities.delete(entity);
    }
    return removed;
  }

  update(nowMs) { this.scheduler.update(nowMs); }

  destroy() {
    if (this.destroyed) return;
    for (const entity of this.entities) {
      for (const status of entity.statusEffects?.values?.() || []) {
        if (status.scheduleId) this.scheduler.cancel(status.scheduleId, 'destroyed');
      }
      entity.statusEffects?.clear();
    }
    this.entities.clear();
    this.scheduler = null;
    this.definitions = null;
    this.executeEffects = null;
    this.destroyed = true;
  }
}
