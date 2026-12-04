import { COMBAT_EVENTS } from '../combat/CombatEventPipeline.js';
import { getEffectiveControlDuration } from './ControlResistance.js';

/** Executa operações genéricas de efeitos sem acoplar regras à cena Phaser. */
export default class EffectRuntime {
  constructor({ pipeline, scheduler } = {}) {
    this.pipeline = pipeline;
    this.scheduler = scheduler;
    this.stacks = new WeakMap();
    this.destroyed = false;
  }

  applyDamage({ source = null, target, amount, penetration = 0, now = 0, damageType = 'skill', apply } = {}) {
    if (!target || !this.pipeline || typeof apply !== 'function') return { applied: 0, dead: !target?.alive };
    return this.pipeline.applyDamage({ source, target, amount, penetration, now, damageType, apply });
  }

  restoreHealth(target, amount) {
    if (!target?.alive || typeof target.restoreHealth !== 'function') return 0;
    const before = target.health;
    target.restoreHealth(amount);
    return target.health - before;
  }

  restoreEnergy(target, amount) {
    if (!target || typeof target.restoreEnergy !== 'function') return 0;
    const before = target.energy;
    target.restoreEnergy(amount);
    return target.energy - before;
  }

  applyPeriodic({ target, id, durationMs, intervalMs, now = 0, onTick, onExpire = null, metadata = null } = {}) {
    if (!target || !id || !this.scheduler || typeof onTick !== 'function') return null;
    const effect = { id, target, startedAt: now, endsAt: now + Math.max(0, Number(durationMs) || 0), metadata };
    this.pipeline?.emit(COMBAT_EVENTS.EFFECT_STARTED, { target, effect, now });
    return this.scheduler.schedule({
      now, durationMs, intervalMs, metadata: effect,
      onTick: (_scheduled, elapsedTicks, tickNow) => {
        if (target.alive === false) return;
        onTick(target, elapsedTicks, tickNow, effect);
      },
      onExpire: (_scheduled, reason) => {
        onExpire?.(target, effect, reason);
        this.pipeline?.emit(COMBAT_EVENTS.EFFECT_ENDED, { target, effect, now: effect.endsAt, reason });
      }
    });
  }

  applyStatus(target, { id, durationMs, now = 0, onExpire = null, metadata = null, control = false } = {}) {
    if (!target || !id || !this.scheduler) return null;
    target.statusEffects ||= new Map();
    const previous = target.statusEffects.get(id);
    if (previous?.scheduleId) this.scheduler.cancel(previous.scheduleId, 'replaced');
    const requestedDuration = Math.max(0, Number(durationMs) || 0);
    const resistedDuration = getEffectiveControlDuration(target, id, requestedDuration, null, control);
    const stunnedUntil = Number(target.stunnedUntil) || 0;
    const currentTime = Number(now) || 0;
    const remainingStun = id === 'stun' ? Math.max(0, stunnedUntil - currentTime) : 0;
    const effectiveDuration = Math.max(resistedDuration, remainingStun);
    const status = { id, startedAt: now, endsAt: now + effectiveDuration, metadata };
    if (id === 'stun') target.applyStun?.(now, effectiveDuration);
    const scheduleId = this.scheduler.schedule({
      now, durationMs: effectiveDuration, metadata: status,
      onExpire: (_scheduled, reason) => {
        if (target.statusEffects?.get(id) !== status) return;
        target.statusEffects.delete(id);
        onExpire?.(target, status, reason);
        this.pipeline?.emit(COMBAT_EVENTS.EFFECT_ENDED, { target, effect: status, now: status.endsAt, reason });
      }
    });
    status.scheduleId = scheduleId;
    target.statusEffects.set(id, status);
    this.pipeline?.emit(COMBAT_EVENTS.EFFECT_STARTED, { target, effect: status, now });
    return status;
  }

  addStack(target, effectId, amount = 1, maxStacks = Infinity) {
    if (!target || !effectId) return 0;
    let actorStacks = this.stacks.get(target);
    if (!actorStacks) this.stacks.set(target, actorStacks = new Map());
    const limit = Number.isFinite(maxStacks) ? Math.max(0, maxStacks) : Infinity;
    const next = Math.min(limit, (actorStacks.get(effectId) || 0) + Math.max(0, Number(amount) || 0));
    actorStacks.set(effectId, next);
    return next;
  }

  detonateStacks(target, effectId, { damagePerStack = 0, source = null, now = 0, penetration = 0, apply } = {}) {
    const actorStacks = this.stacks.get(target);
    const stacks = actorStacks?.get(effectId) || 0;
    if (!stacks) return { stacks: 0, applied: 0 };
    actorStacks.delete(effectId);
    const result = this.applyDamage({ source, target, amount: stacks * Math.max(0, Number(damagePerStack) || 0), penetration, now, apply });
    return { stacks, applied: result.applied || 0, dead: Boolean(result.dead) };
  }

  destroy() { this.destroyed = true; this.pipeline = null; this.scheduler = null; this.stacks = new WeakMap(); }
}
