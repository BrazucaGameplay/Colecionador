import { COMBAT_EVENTS } from '../combat/CombatEventPipeline.js';
import { aggregatePassiveAbilities } from './PassiveModifierAggregator.js';
import { scaleWaifuBaseValue } from '../../data/waifus/classification.js';

/** Ciclo de vida das habilidades e passivas das cartas equipadas. */
export default class AbilityRuntime {
  constructor({ equipment, getDefinition, getIntimacyLevel = () => 1, registry, targeting, services = {} } = {}) {
    if (!equipment || typeof getDefinition !== 'function' || !registry || !targeting) {
      throw new TypeError('AbilityRuntime exige equipamento, catálogo, registro e resolução de alvos.');
    }
    this.equipment = equipment;
    this.getDefinition = getDefinition;
    this.getIntimacyLevel = getIntimacyLevel;
    this.registry = registry;
    this.targeting = targeting;
    this.services = services;
    this.nextActivationAt = new Map();
    this.equippedInstances = new Set();
    this.destroyed = false;
    this.damageListener = event => {
      if (!this.services.damagePipeline) return;
      if (event.source === this.services.caster) {
        event.amount = this.services.damagePipeline.compute(event.amount, {
          caster: this.services.caster, target: event.target, source: event.source, direction: 'outgoing'
        });
      } else if (event.target === this.services.caster) {
        event.amount = this.services.damagePipeline.compute(event.amount, {
          caster: this.services.caster, target: event.target, source: event.source, direction: 'incoming'
        });
      }
    };
    this.services.bus?.on?.(COMBAT_EVENTS.BEFORE_DAMAGE, this.damageListener, 'ability-runtime');
    this.reconcileEquipment();
  }

  reconcileEquipment() {
    if (this.destroyed) return;
    const next = new Set();
    const equipped = this.equipment.getEquipped();
    for (const card of equipped) {
      next.add(card.instanceId);
      this.services.bus?.off?.(card.instanceId);
      this.services.damagePipeline?.unregister(card.instanceId);
    }
    for (const instanceId of this.equippedInstances) {
      if (next.has(instanceId)) continue;
      this.services.bus?.off?.(instanceId);
      this.services.damagePipeline?.unregister(instanceId);
      this.services.status?.removeBySource(instanceId);
      this.nextActivationAt.delete(instanceId);
    }
    this.equippedInstances = next;
    for (const card of equipped) {
      const definition = this.getDefinition(card.waifuId);
      for (const passive of definition?.passiveAbilities || []) {
        const sourceId = card.instanceId + ':' + passive.id;
        const qualityId = card.quality || 'D';
        const effects = (passive.effects || (passive.effect ? [{
          type: 'modify-stat', stat: passive.effect.stat, mode: passive.effect.mode,
          value: passive.effect.value, intimacyPerLevel: passive.effect.intimacyPerLevel
        }] : [])).map(effect => {
          if (effect.type === 'gain-energy' && Number.isFinite(effect.amount)) {
            return { ...effect, amount: scaleWaifuBaseValue(effect.amount, qualityId) };
          }
          if (['damage-modifier', 'modify-stat'].includes(effect.type) && Number.isFinite(effect.value)) {
            return { ...effect, value: scaleWaifuBaseValue(effect.value, qualityId) };
          }
          return effect;
        });
        for (const modifier of passive.modifiers || []) {
          const scaledModifier = Number.isFinite(modifier.value)
            ? { ...modifier, value: scaleWaifuBaseValue(modifier.value, qualityId) }
            : modifier;
          this.registry.execute({ caster: this.services.caster, sourceId, services: this.services }, scaledModifier);
        }
        if (passive.trigger === 'always' || (!passive.trigger && effects.some(effect => effect.type === 'modify-stat'))) continue;
        if (!effects.length) continue;
        const eventName = passive.trigger === 'damage-taken' || passive.trigger === 'damage-dealt'
          ? COMBAT_EVENTS.DAMAGE_APPLIED
          : passive.trigger === 'kill' ? COMBAT_EVENTS.ACTOR_KILLED
            : passive.trigger === 'cast' ? 'cast' : null;
        if (!eventName) continue;
        this.services.bus?.on?.(eventName, event => {
          if (passive.trigger === 'damage-taken' &&
              (event.target !== this.services.caster || event.source === this.services.caster)) return;
          if (passive.trigger === 'damage-dealt' && event.source !== this.services.caster) return;
          if ((passive.trigger === 'kill' || passive.trigger === 'cast') &&
              event.source !== this.services.caster && event.caster !== this.services.caster) return;
          const context = {
            caster: this.services.caster, target: event.target || event.source || null,
            targets: [], now: event.now || 0, sourceId, abilityId: passive.id,
            damageAmount: event.applied || event.amount || 0, services: this.services
          };
          if (passive.condition?.targetHasStatus &&
              !this.services.status?.has(context.target, passive.condition.targetHasStatus)) return;
          if (passive.condition?.selfHasStatus &&
              !this.services.status?.has(context.caster, passive.condition.selfHasStatus)) return;
          this.registry.executeAll(context, effects);
        }, card.instanceId);
      }
    }
    const modifiers = aggregatePassiveAbilities(equipped, this.getDefinition, this.getIntimacyLevel);
    if (typeof this.services.stats?.set === 'function') this.services.stats.set(modifiers);
    else this.services.stats?.apply?.(modifiers);
  }

  buildActiveAbility(card) {
    const ability = this.getDefinition(card?.waifuId)?.activeAbility;
    if (!ability) return null;
    const qualityId = card?.quality || 'D';
    const scaled = { ...ability };
    for (const key of ['damage', 'damagePerTick', 'damagePerMark', 'healPerSecond']) {
      if (Number.isFinite(ability[key])) scaled[key] = scaleWaifuBaseValue(ability[key], qualityId);
    }
    if (Array.isArray(ability.effects)) {
      scaled.effects = ability.effects.map(effect => {
        if (['damage', 'damage-over-time', 'heal'].includes(effect.type) && Number.isFinite(effect.value)) {
          return { ...effect, value: scaleWaifuBaseValue(effect.value, qualityId) };
        }
        if (effect.type === 'gain-energy' && Number.isFinite(effect.amount)) {
          return { ...effect, amount: scaleWaifuBaseValue(effect.amount, qualityId) };
        }
        return effect;
      });
    }
    if (!Number.isFinite(ability.damage)) return scaled;
    const level = Math.max(1, Math.floor(Number(this.getIntimacyLevel(card.instanceId, card)) || 1));
    const intimacyBonus = (Number(ability.intimacyDamagePerLevel) || 0) * (level - 1);
    return { ...scaled, baseDamage: scaled.damage, intimacyBonus, damage: scaled.damage + intimacyBonus };
  }

  getActiveAbilitySlots(now = 0) {
    if (this.destroyed || !this.equipment) return [null, null, null];
    const cards = this.equipment.getEquippedSlots().slice(0, 3).concat([null, null, null]).slice(0, 3);
    return cards.map(card => {
      const ability = this.buildActiveAbility(card);
      if (!card || !ability) return null;
      const readyAt = this.nextActivationAt.get(card.instanceId) || 0;
      return {
        instanceId: card.instanceId,
        cardName: card.name || this.getDefinition(card.waifuId)?.name || 'Waifu',
        icon: ability.iconAsset || '',
        abilityId: ability.id,
        name: ability.name,
        kind: ability.kind,
        energyCost: Math.max(0, Number(ability.cost?.energy ?? ability.energyCost) || 0),
        cooldownMs: Math.max(0, Number(ability.cooldownMs) || 0),
        remainingMs: Math.max(0, readyAt - now)
      };
    });
  }

  activateNextReadyAbility(target, now = 0) {
    if (this.destroyed || !this.services.caster?.alive || !target?.alive) {
      return { changed: false, reason: 'unavailable' };
    }
    for (const slot of this.getActiveAbilitySlots(now)) {
      if (!slot || slot.remainingMs > 0 || slot.kind === 'heal-over-time') continue;
      const result = this.activate(slot.instanceId, target, now);
      if (result.changed) return result;
    }
    return { changed: false, reason: 'no-ready-ability' };
  }

  activate(instanceId, selectedTarget, now = 0) {
    if (this.destroyed || this.services.caster?.alive !== true) return { changed: false, reason: 'unavailable' };
    if (!this.equippedInstances.has(instanceId)) return { changed: false, reason: 'not-equipped' };
    const card = this.equipment.getEquipped().find(item => item.instanceId === instanceId);
    const ability = this.buildActiveAbility(card);
    if (!ability?.effects?.length || !ability.targeting) return { changed: false, reason: 'unsupported-definition' };
    const readyAt = this.nextActivationAt.get(instanceId) || 0;
    if (now < readyAt) return { changed: false, reason: 'cooldown', remainingMs: readyAt - now };
    const energyCost = Math.max(0, Number(ability.cost?.energy ?? ability.energyCost) || 0);
    const energy = this.services.energy;
    if (energyCost > 0 && (!energy || Number(energy.current?.()) < energyCost)) return { changed: false, reason: 'insufficient-energy' };
    const targets = this.targeting.resolve(ability.targeting, this.services.caster, selectedTarget);
    if (!targets.length) return { changed: false, reason: 'no-target' };
    const context = {
      caster: this.services.caster, target: targets[0], targets, now,
      sourceId: instanceId, abilityId: ability.id, ability, services: this.services
    };
    if (energyCost > 0 && !energy.spend(energyCost)) return { changed: false, reason: 'insufficient-energy' };
    if (!this.registry.executeAll(context, ability.effects)) {
      if (energyCost > 0) energy.restore(energyCost);
      return { changed: false, reason: 'effect-failed' };
    }
    this.services.vfx?.play?.(ability.vfx, context);
    this.nextActivationAt.set(instanceId, now + Math.max(0, Number(ability.cooldownMs) || 0));
    this.services.bus?.emit?.('cast', { caster: this.services.caster, abilityId: ability.id, instanceId, now });
    return { changed: true, abilityId: ability.id, instanceId, cooldownMs: ability.cooldownMs || 0 };
  }

  destroy() {
    if (this.destroyed) return;
    this.services.bus?.off?.('ability-runtime');
    for (const instanceId of this.equippedInstances) {
      this.services.bus?.off?.(instanceId);
      this.services.damagePipeline?.unregister(instanceId);
      this.services.status?.removeBySource(instanceId);
    }
    this.nextActivationAt.clear();
    this.equippedInstances.clear();
    this.equipment = null;
    this.getDefinition = null;
    this.getIntimacyLevel = null;
    this.registry = null;
    this.targeting?.destroy();
    this.targeting = null;
    this.services = null;
    this.destroyed = true;
  }
}
