import { COMBAT_EVENTS } from '../combat/CombatEventPipeline.js';
import { aggregatePassiveAbilities } from './PassiveModifierAggregator.js';
import { getFirstDamageValue, scaleAbilityEffects, scaleLegacyAbilityValues } from './AbilityScaling.js';
import { scaleIntimacyEffect } from './IntimacyScaling.js';

const VFX_OWNING_EFFECT_TYPES = new Set(['delay', 'damage-over-time', 'heal-over-time']);
const NESTED_EFFECT_FIELDS = ['effects', 'onHit', 'onTick', 'onExpire'];

function effectsOwnVfx(effects) {
  for (const effect of effects || []) {
    if (!effect || typeof effect !== 'object') continue;
    if (VFX_OWNING_EFFECT_TYPES.has(effect.type)) return true;
    for (const field of NESTED_EFFECT_FIELDS) {
      if (Array.isArray(effect[field]) && effectsOwnVfx(effect[field])) return true;
    }
  }
  return false;
}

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
    this.autoDisabledInstances = new Set();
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
      this.services.scheduler?.cancelBySource?.(instanceId);
      this.nextActivationAt.delete(instanceId);
    }
    for (const instanceId of this.autoDisabledInstances) {
      if (!next.has(instanceId)) this.autoDisabledInstances.delete(instanceId);
    }
    this.equippedInstances = next;
    for (const card of equipped) {
      const definition = this.getDefinition(card.waifuId);
      for (const passive of definition?.passiveAbilities || []) {
        const sourceId = card.instanceId + ':' + passive.id;
        const qualityId = card.quality || 'D';
        const intimacyLevel = Math.max(1, Math.floor(Number(this.getIntimacyLevel(card.instanceId, card)) || 1));
        const effects = scaleAbilityEffects(passive.effects || (passive.effect ? [{
          type: 'modify-stat', stat: passive.effect.stat, mode: passive.effect.mode, value: passive.effect.value
        }] : []), qualityId, intimacyLevel);
        for (let modifierIndex = 0; modifierIndex < (passive.modifiers || []).length; modifierIndex++) {
          const modifier = passive.modifiers[modifierIndex];
          const scaledModifier = scaleIntimacyEffect(modifier, qualityId, intimacyLevel);
          this.registry.execute({ caster: this.services.caster, sourceId, modifierIndex, services: this.services }, scaledModifier);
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
    const level = Math.max(1, Math.floor(Number(this.getIntimacyLevel(card.instanceId, card)) || 1));
    const scaled = scaleLegacyAbilityValues(ability, qualityId, level);
    if (Array.isArray(ability.effects)) scaled.effects = scaleAbilityEffects(ability.effects, qualityId, level);
    const baseEffects = Array.isArray(ability.effects) ? scaleAbilityEffects(ability.effects, qualityId, 1) : [];
    const baseDamage = getFirstDamageValue(baseEffects);
    const totalDamage = getFirstDamageValue(scaled.effects);
    if (totalDamage !== null) {
      scaled.baseDamage = baseDamage;
      scaled.intimacyBonus = totalDamage - (baseDamage ?? totalDamage);
      scaled.damage = totalDamage;
    }
    return scaled;
  }

  getPlayerAttackModifier(now = 0) {
    if (this.destroyed || !this.services.caster?.alive) return null;
    for (const card of this.equipment.getEquipped()) {
      const modifier = this.getDefinition(card.waifuId)?.activeAbility?.basicAttackModifier;
      if (!modifier?.statusId || !this.services.status?.has(this.services.caster, modifier.statusId)) continue;
      return {
        rangeBonusMeters: Math.max(0, Number(modifier.rangeBonusMeters) || 0),
        areaRadiusMeters: Math.max(0, Number(modifier.areaRadiusMeters) || 0),
        damageRatio: Math.max(0, Number(modifier.damageRatio) || 0)
      };
    }
    return null;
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
        remainingMs: Math.max(0, readyAt - now),
        requiresTarget: !['self', 'area-around-caster'].includes(ability.targeting?.type),
        autoEnabled: !this.autoDisabledInstances.has(card.instanceId),
        autoEligible: true
      };
    });
  }

  setAutoEnabled(instanceId, enabled) {
    if (this.destroyed || !this.equippedInstances.has(instanceId)) {
      return { changed: false, enabled: false, reason: 'not-equipped' };
    }
    const card = this.equipment.getEquipped().find(item => item.instanceId === instanceId);
    if (!this.getDefinition(card?.waifuId)?.activeAbility) {
      return { changed: false, enabled: false, reason: 'ability-unavailable' };
    }
    const nextEnabled = enabled === true;
    const currentEnabled = !this.autoDisabledInstances.has(instanceId);
    if (currentEnabled === nextEnabled) return { changed: false, enabled: currentEnabled };
    if (nextEnabled) this.autoDisabledInstances.delete(instanceId);
    else this.autoDisabledInstances.add(instanceId);
    return { changed: true, enabled: nextEnabled };
  }

  activateNextReadyAbility(target, now = 0) {
    if (this.destroyed || !this.services.caster?.alive || !target?.alive) {
      return { changed: false, reason: 'unavailable' };
    }
    for (const slot of this.getActiveAbilitySlots(now)) {
      if (!slot || !slot.autoEnabled || slot.remainingMs > 0) continue;
      if (slot.kind === 'heal-over-time') {
        const ability = this.buildActiveAbility(
          this.equipment.getEquipped().find(item => item.instanceId === slot.instanceId)
        );
        const healing = ability?.effects?.find(effect => effect?.type === 'heal-over-time');
        const intervalMs = Math.max(1, Number(healing?.intervalMs) || 1000);
        const durationMs = Math.max(0, Number(healing?.durationMs) || 0);
        const expectedHealing = Math.max(0, Number(healing?.value) || 0) *
          intervalMs / 1000 * Math.floor(durationMs / intervalMs);
        const caster = this.services.caster;
        const missingHealth = Math.max(0, Number(caster?.maxHealth) - Number(caster?.health));
        if (expectedHealing <= 0 || missingHealth < expectedHealing) continue;
      }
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
    const canCastWithoutTargets = ['self', 'area-around-caster'].includes(ability.targeting.type);
    if (!targets.length && !canCastWithoutTargets) return { changed: false, reason: 'no-target' };
    const context = {
      caster: this.services.caster,
      target: targets[0] || (ability.targeting.type === 'self' ? this.services.caster : selectedTarget?.alive ? selectedTarget : null),
      targets, now,
      sourceId: instanceId, abilityId: ability.id, ability, services: this.services
    };
    if (energyCost > 0 && !energy.spend(energyCost)) return { changed: false, reason: 'insufficient-energy' };
    if (!this.registry.executeAll(context, ability.effects)) {
      if (energyCost > 0) energy.restore(energyCost);
      return { changed: false, reason: 'effect-failed' };
    }
    const effectOwnsVfx = effectsOwnVfx(ability.effects);
    if (ability.vfx && !effectOwnsVfx) {
      const anchor = ability.vfx.target === 'self' ? context.caster : context.target;
      if (anchor) {
        this.services.vfx?.playAt?.({
          ...ability.vfx,
          x: anchor.x,
          y: anchor.y,
          follow: ability.vfx.followTarget === false ? null : anchor
        });
      }
    }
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
      this.services.scheduler?.cancelBySource?.(instanceId);
    }
    this.nextActivationAt.clear();
    this.autoDisabledInstances.clear();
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
