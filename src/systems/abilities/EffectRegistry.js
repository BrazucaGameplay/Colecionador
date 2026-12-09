import damage from './effects/damage.js';
import heal from './effects/heal.js';
import stun from './effects/stun.js';
import gainEnergy from './effects/gain-energy.js';
import modifyStat from './effects/modify-stat.js';
import damageModifier from './effects/damage-modifier.js';
import applyStatus from './effects/apply-status.js';
import projectile from './effects/projectile.js';
import damageOverTime from './effects/damage-over-time.js';
import orcaRegeneration from './effects/orca-regeneration.js';
import azrathiaRupture from './effects/azrathia-rupture.js';
import blueSlimeProjectile from './effects/blue-slime-projectile.js';
import globinaPoisonDagger from './effects/globina-poison-dagger.js';
import theaIcePillar from './effects/thea-ice-pillar.js';

/** Registro de executores de efeitos declarativos. */
export default class EffectRegistry {
  constructor() {
    this.handlers = new Map();
    this.destroyed = false;
    this.register('damage', damage);
    this.register('heal', heal);
    this.register('stun', stun);
    this.register('gain-energy', gainEnergy);
    this.register('modify-stat', modifyStat);
    this.register('damage-modifier', damageModifier);
    this.register('apply-status', applyStatus);
    this.register('projectile', projectile);
    this.register('damage-over-time', damageOverTime);
    this.register('orca-regeneration', orcaRegeneration);
    this.register('azrathia-rupture', azrathiaRupture);
    this.register('blue-slime-projectile', blueSlimeProjectile);
    this.register('globina-poison-dagger', globinaPoisonDagger);
    this.register('thea-ice-pillar', theaIcePillar);
  }

  register(type, handler) {
    if (this.destroyed || typeof type !== 'string' || !type || typeof handler !== 'function') return false;
    this.handlers.set(type, handler);
    return true;
  }

  execute(context, effect) {
    if (this.destroyed || !effect || !this.handlers.has(effect.type)) return false;
    return this.handlers.get(effect.type)(context, effect) !== false;
  }

  executeAll(context, effects) {
    if (!Array.isArray(effects)) return false;
    for (let index = 0; index < effects.length; index++) {
      if (!this.execute(context, effects[index])) return false;
    }
    return true;
  }

  destroy() {
    this.handlers.clear();
    this.destroyed = true;
  }
}
