import { COMBAT_EVENTS } from '../combat/CombatEventPipeline.js';

/** Executa operações genéricas de efeitos sem acoplar regras à cena Phaser. */
export default class EffectRuntime {
  constructor({ pipeline, scheduler, getTargets = null } = {}) {
    this.pipeline = pipeline;
    this.scheduler = scheduler;
    this.getTargets = getTargets;
    this.stacks = new WeakMap();
    this.destroyed = false;
  }

  applyDamage({ source = null, target, amount, penetration = 0, now = 0, damageType = 'skill' } = {}) {
    if (!target || !this.pipeline) return { applied: 0, dead: !target?.alive };
    return this.pipeline.applyDamage({
      source, target, amount, penetration, now, damageType,
      apply: (value, defensePenetration) => target.takeDamage(value, defensePenetration, now)
    });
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

  applyStatus(target, { id, durationMs, now = 0, onExpire = null, metadata = null } = {}) {
    if (!target || !id || !this.scheduler) return null;
    target.statusEffects ||= new Map();
    const previous = target.statusEffects.get(id);
    if (previous?.scheduleId) this.scheduler.cancel(previous.scheduleId, 'replaced');
    const status = { id, startedAt: now, endsAt: now + Math.max(0, Number(durationMs) || 0), metadata };
    const scheduleId = this.scheduler.schedule({
      now, durationMs, metadata: status,
      onExpire: () => {
        if (target.statusEffects?.get(id) !== status) return;
        target.statusEffects.delete(id);
        onExpire?.(target, status);
        this.pipeline?.emit(COMBAT_EVENTS.EFFECT_ENDED, { target, effect: status, now: status.endsAt });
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
    const next = Math.min(Math.max(1, Number(maxStacks) || Infinity), (actorStacks.get(effectId) || 0) + Math.max(0, Number(amount) || 0));
    actorStacks.set(effectId, next);
    return next;
  }

  detonateStacks(target, effectId, { damagePerStack = 0, source = null, now = 0, penetration = 0 } = {}) {
    const actorStacks = this.stacks.get(target);
    const stacks = actorStacks?.get(effectId) || 0;
    if (!stacks) return { stacks: 0, applied: 0 };
    actorStacks.delete(effectId);
    const result = this.applyDamage({ source, target, amount: stacks * Math.max(0, Number(damagePerStack) || 0), penetration, now });
    return { stacks, applied: result.applied || 0, dead: Boolean(result.dead) };
  }

  destroy() { this.destroyed = true; this.pipeline = null; this.scheduler = null; this.getTargets = null; this.stacks = new WeakMap(); }
}
