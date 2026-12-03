/** Ciclo de vida das habilidades das cartas equipadas. */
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
    this.reconcileEquipment();
  }

  reconcileEquipment() {
    if (this.destroyed) return;
    this.equippedInstances.clear();
    for (const card of this.equipment.getEquipped()) this.equippedInstances.add(card.instanceId);
    for (const instanceId of this.nextActivationAt.keys()) {
      if (!this.equippedInstances.has(instanceId)) this.nextActivationAt.delete(instanceId);
    }
  }

  buildActiveAbility(card) {
    const ability = this.getDefinition(card?.waifuId)?.activeAbility;
    if (!ability) return null;
    const level = Math.max(1, Math.floor(Number(this.getIntimacyLevel(card.instanceId, card)) || 1));
    const bonus = Number(ability.intimacyDamagePerLevel) || 0;
    if (!bonus || !Number.isFinite(ability.damage)) return ability;
    return { ...ability, damage: ability.damage + bonus * (level - 1) };
  }

  activate(instanceId, selectedTarget, now = 0) {
    if (this.destroyed || this.services.caster?.alive !== true) return { changed: false, reason: 'unavailable' };
    if (!this.equippedInstances.has(instanceId)) return { changed: false, reason: 'not-equipped' };
    const card = this.equipment.getEquipped().find(item => item.instanceId === instanceId);
    const ability = this.buildActiveAbility(card);
    if (!ability?.effects?.length || !ability.targeting) return { changed: false, reason: 'unsupported-definition' };
    const readyAt = this.nextActivationAt.get(instanceId) || 0;
    if (now < readyAt) return { changed: false, reason: 'cooldown', remainingMs: readyAt - now };
    const energyCost = Math.max(0, Number(ability.cost?.energy) || 0);
    const energy = this.services.energy;
    if (energyCost > 0 && (!energy || Number(energy.current?.()) < energyCost)) return { changed: false, reason: 'insufficient-energy' };
    const targets = this.targeting.resolve(ability.targeting, this.services.caster, selectedTarget);
    if (!targets.length) return { changed: false, reason: 'no-target' };
    const context = {
      caster: this.services.caster, target: targets[0], targets, now,
      sourceId: instanceId, abilityId: ability.id, ability,
      services: this.services
    };
    if (energyCost > 0 && !energy.spend(energyCost)) return { changed: false, reason: 'insufficient-energy' };
    const succeeded = this.registry.executeAll(context, ability.effects);
    if (!succeeded) {
      if (energyCost > 0) energy.restore(energyCost);
      return { changed: false, reason: 'effect-failed' };
    }
    this.nextActivationAt.set(instanceId, now + Math.max(0, Number(ability.cooldownMs) || 0));
    this.services.bus?.emit?.('cast', { caster: this.services.caster, abilityId: ability.id, instanceId });
    return { changed: true, abilityId: ability.id, instanceId, cooldownMs: ability.cooldownMs || 0 };
  }

  destroy() {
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
