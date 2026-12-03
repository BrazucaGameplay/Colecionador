import CombatEventBus from './CombatEventBus.js';

export const COMBAT_EVENTS = Object.freeze({
  BEFORE_DAMAGE: 'combat:before-damage',
  DAMAGE_APPLIED: 'combat:damage-applied',
  ACTOR_KILLED: 'combat:actor-killed',
  EFFECT_STARTED: 'combat:effect-started',
  EFFECT_ENDED: 'combat:effect-ended'
});

/** Única fronteira para observar e resolver dano entre entidades. */
export default class CombatEventPipeline {
  constructor({ bus = new CombatEventBus() } = {}) {
    this.bus = bus;
    this.destroyed = false;
  }

  on(type, listener, ownerId = null) { return this.bus.on(type, listener, ownerId); }
  off(ownerId) { return this.bus?.off(ownerId) || 0; }
  emit(type, payload) { this.bus.emit(type, payload); }

  applyDamage({ source = null, target, amount = 0, penetration = 0, now = 0, damageType = 'physical', apply }) {
    if (this.destroyed || !target || typeof apply !== 'function') return { applied: 0, dead: Boolean(target && !target.alive) };
    const request = { source, target, amount, penetration, now, damageType, cancelled: false };
    this.emit(COMBAT_EVENTS.BEFORE_DAMAGE, request);
    if (request.cancelled) return { applied: 0, dead: !target.alive, cancelled: true };
    const result = apply(request.amount, request.penetration);
    const event = { source, target, requested: request.amount, applied: result?.applied || 0, penetration: request.penetration, now, damageType, result };
    if (event.applied > 0) this.emit(COMBAT_EVENTS.DAMAGE_APPLIED, event);
    if (result?.dead) this.emit(COMBAT_EVENTS.ACTOR_KILLED, event);
    return result;
  }

  destroy() { if (this.destroyed) return; this.destroyed = true; this.bus?.destroy(); this.bus = null; }
}
