/** Agrega modificadores de dano de fontes equipadas sem depender da cena. */
export default class DamagePipeline {
  constructor({ status = null } = {}) {
    this.status = status;
    this.modifiers = [];
    this.destroyed = false;
  }

  register(sourceId, modifier, modifierIndex = 0) {
    if (this.destroyed || !sourceId || !modifier || !Number.isFinite(modifier.value)) return false;
    const modifierId = String(sourceId) + ':' + Math.max(0, Math.floor(Number(modifierIndex) || 0));
    for (let index = this.modifiers.length - 1; index >= 0; index--) {
      if (this.modifiers[index].sourceId === modifierId) this.modifiers.splice(index, 1);
    }
    this.modifiers.push({ sourceId: modifierId, modifier });
    return true;
  }

  unregister(sourceId) {
    const ownerId = String(sourceId || '');
    const prefix = ownerId + ':';
    for (let index = this.modifiers.length - 1; index >= 0; index--) {
      const registeredId = String(this.modifiers[index].sourceId);
      if (registeredId === ownerId || registeredId.startsWith(prefix)) this.modifiers.splice(index, 1);
    }
  }

  compute(baseDamage, context = {}) {
    if (this.destroyed) return Math.max(0, Number(baseDamage) || 0);
    let percent = 0;
    let flat = 0;
    for (let index = 0; index < this.modifiers.length; index++) {
      const modifier = this.modifiers[index].modifier;
      const condition = modifier.condition;
      if (modifier.direction && modifier.direction !== context.direction) continue;
      if (condition?.sourceSpeciesIds && !condition.sourceSpeciesIds.includes(context.source?.speciesId)) continue;
      if (condition?.targetHasStatus && !this.status?.has(context.target, condition.targetHasStatus)) continue;
      if (condition?.selfHasStatus && !this.status?.has(context.caster, condition.selfHasStatus)) continue;
      let stacks = 1;
      if (modifier.perStack) {
        const entity = modifier.stackTarget === 'target' ? context.target : context.caster;
        stacks = this.status?.getStacks(entity, modifier.stackStatus || modifier.status) || 0;
        if (!stacks) continue;
      }
      const value = modifier.value * stacks;
      if (modifier.mode === 'flat') flat += value;
      else if (modifier.mode === 'percent') percent += value;
    }
    const result = (Math.max(0, Number(baseDamage) || 0) * (1 + percent / 100)) + flat;
    const minimum = this.modifiers.reduce((value, entry) => {
      const modifier = entry.modifier;
      if (!Number.isFinite(modifier.minimumDamage) ||
          (modifier.direction && modifier.direction !== context.direction) ||
          (modifier.condition?.sourceSpeciesIds && !modifier.condition.sourceSpeciesIds.includes(context.source?.speciesId))) return value;
      return Math.max(value, modifier.minimumDamage);
    }, 0);
    return Math.max(0, minimum, result);
  }

  destroy() {
    this.destroyed = true;
    this.modifiers.length = 0;
    this.status = null;
  }
}
