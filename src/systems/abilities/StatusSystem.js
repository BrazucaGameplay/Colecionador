import { getEffectiveControlDuration } from './ControlResistance.js';

/** Status temporários vinculados à entidade e ao relógio da simulação. */
export default class StatusSystem {
  constructor({ scheduler, definitions = {}, executeEffects = () => {} } = {}) {
    if (!scheduler) throw new TypeError('StatusSystem exige um scheduler.');
    this.scheduler = scheduler;
    this.definitions = definitions;
    this.executeEffects = executeEffects;
    this.owned = new Map();
    this.destroyed = false;
  }

  track(entity, storageId, status) {
    let statuses = this.owned.get(entity);
    if (!statuses) this.owned.set(entity, statuses = new Map());
    statuses.set(storageId, status);
  }

  untrack(entity, storageId, status) {
    const statuses = this.owned.get(entity);
    if (!statuses || (status && statuses.get(storageId) !== status)) return;
    statuses.delete(storageId);
    if (!statuses.size) this.owned.delete(entity);
  }

  apply(entity, statusId, options = {}) {
    if (this.destroyed || !entity || !statusId) return null;
    const definition = this.definitions[statusId] || (Number.isFinite(Number(options.durationMs)) ? {} : null);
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
      stacks = Math.min(maxStacks, (Number(previous.stacks) || 0) + stacks);
    } else if (previous && stackRule === 'refresh') {
      stacks = Math.min(maxStacks, Number(previous.stacks) || stacks);
    } else {
      stacks = Math.min(maxStacks, stacks);
    }
    if (previous?.scheduleId) this.scheduler.cancel(previous.scheduleId, 'replaced');
    const requestedDuration = Math.max(0, Number(options.durationMs ?? definition.durationMs) || 0);
    const resistedDuration = getEffectiveControlDuration(entity, statusId, requestedDuration, definition, options.control);
    const remainingStun = statusId === 'stun' ? Math.max(0, Number(entity.stunnedUntil) - now) : 0;
    const durationMs = Math.max(resistedDuration, remainingStun);
    if (statusId === 'stun') entity.applyStun?.(now, durationMs);
    const status = {
      id: statusId, storageId, sourceId: options.sourceId || null,
      startedAt: now, endsAt: now + durationMs, stacks, maxStacks,
      metadata: options.metadata || previous?.metadata || null, scheduleId: null
    };
    const onExpire = (_scheduled, reason) => {
      if (reason === 'expired') {
        if (entity.statusEffects?.get(storageId) !== status) return;
        this.run(options.onExpire || definition.onExpire, { entity, status, now: status.endsAt });
      } else {
        this.run(definition.onRemove, { entity, status, now });
      }
      if (entity.statusEffects?.get(storageId) === status) entity.statusEffects.delete(storageId);
      this.untrack(entity, storageId, status);
    };
    status.scheduleId = this.scheduler.schedule({
      now, durationMs,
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
    this.track(entity, storageId, status);
    this.run(options.onApply || definition.onApply, { entity, status, now });
    return status;
  }

  run(effects, context) {
    if (!effects) return;
    if (typeof effects === 'function') {
      effects(context.entity, context.status, context.now, context.elapsedTicks);
      return;
    }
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
      if (status.id === id) total += Number(status.stacks) || 0;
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
      this.untrack(entity, storageId, status);
      removed = true;
    }
    return removed;
  }

  removeBySource(sourceId) {
    if (!sourceId) return 0;
    const prefix = sourceId + ':';
    let removed = 0;
    for (const [entity, statuses] of this.owned) {
      for (const [storageId, status] of statuses) {
        if (status.sourceId !== sourceId && !String(status.sourceId || '').startsWith(prefix)) continue;
        if (entity.statusEffects?.get(storageId) === status) entity.statusEffects.delete(storageId);
        if (status.scheduleId) this.scheduler.cancel(status.scheduleId, 'removed');
        this.untrack(entity, storageId, status);
        removed++;
      }
    }
    return removed;
  }

  update(nowMs) { this.scheduler.update(nowMs); }

  destroy() {
    if (this.destroyed) return;
    for (const [entity, statuses] of this.owned) {
      for (const [storageId, status] of statuses) {
        if (entity.statusEffects?.get(storageId) === status) entity.statusEffects.delete(storageId);
        if (status.scheduleId) this.scheduler.cancel(status.scheduleId, 'destroyed');
      }
    }
    this.owned.clear();
    this.scheduler = null;
    this.definitions = null;
    this.executeEffects = null;
    this.destroyed = true;
  }
}
