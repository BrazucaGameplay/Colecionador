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
    const previous = entity.statusEffects.get(statusId);
    if (previous && stackRule === 'independent') {
      return this.apply(entity, statusId + ':' + String(this.scheduler.nextId), { ...options, stackRule: 'refresh', baseStatusId: statusId });
    }
    const maxStacks = Math.max(1, Number(options.maxStacks ?? definition.maxStacks) || 1);
    const stacks = previous && stackRule === 'stack'
      ? Math.min(maxStacks, previous.stacks + Math.max(1, Number(options.stacks) || 1))
      : Math.min(maxStacks, Math.max(1, Number(options.stacks) || 1));
    if (previous?.scheduleId) this.scheduler.cancel(previous.scheduleId, 'replaced');
    const durationMs = Math.max(0, Number(options.durationMs ?? definition.durationMs) || 0);
    const status = {
      id: statusId,
      baseStatusId: options.baseStatusId || statusId,
      sourceId: options.sourceId || null,
      startedAt: now,
      endsAt: now + durationMs,
      stacks,
      maxStacks,
      metadata: options.metadata || previous?.metadata || null,
      scheduleId: null
    };
    const onExpire = (_scheduled, reason) => {
      if (entity.statusEffects?.get(statusId) !== status) return;
      if (reason === 'expired') this.run(definition.onExpire, { entity, status, now: status.endsAt });
      entity.statusEffects.delete(statusId);
      if (!entity.statusEffects.size) this.entities.delete(entity);
    };
    status.scheduleId = this.scheduler.schedule({
      now,
      durationMs,
      intervalMs: Number(options.tickMs ?? definition.tickMs) || 0,
      metadata: status,
      onTick: definition.onTick ? (_scheduled, elapsedTicks, tickNow) => {
        if (entity.alive !== false) this.run(definition.onTick, { entity, status, now: tickNow, elapsedTicks });
      } : null,
      onExpire
    });
    entity.statusEffects.set(statusId, status);
    this.entities.add(entity);
    this.run(definition.onApply, { entity, status, now });
    return status;
  }

  run(effects, context) {
    if (!effects) return;
    this.executeEffects(Array.isArray(effects) ? effects : [effects], context);
  }

  has(entity, id) { return Boolean(entity?.statusEffects?.has(id)); }
  getStacks(entity, id) { return entity?.statusEffects?.get(id)?.stacks || 0; }

  remove(entity, id) {
    const status = entity?.statusEffects?.get(id);
    if (!status) return false;
    entity.statusEffects.delete(id);
    if (status.scheduleId) this.scheduler.cancel(status.scheduleId, 'removed');
    if (!entity.statusEffects.size) this.entities.delete(entity);
    return true;
  }

  removeBySource(sourceId) {
    if (!sourceId) return 0;
    let removed = 0;
    for (const entity of this.entities) {
      for (const [id, status] of entity.statusEffects || []) {
        if (status.sourceId === sourceId) {
          this.remove(entity, id);
          removed++;
        }
      }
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
