/** Pipeline de modificadores de dano, independente da cena e da camada visual. */
export default class DamagePipeline {
  constructor({ status = null } = {}) {
    this.status = status;
    this.modifiers = [];
    this.destroyed = false;
  }

  register(sourceId, modifier) {
    if (this.destroyed || !sourceId || !modifier || !Number.isFinite(modifier.value)) return false;
    this.unregister(sourceId);
    this.modifiers.push({ sourceId, modifier });
    return true;
  }

  unregister(sourceId) {
    for (let index = this.modifiers.length - 1; index >= 0; index--) {
      if (this.modifiers[index].sourceId === sourceId || this.modifiers[index].sourceId.startsWith(sourceId + ':')) this.modifiers.splice(index, 1);
    }
  }

  compute(baseDamage, context = {}) {
    if (this.destroyed) return Math.max(0, Number(baseDamage) || 0);
    let multiplier = 1;
    let flat = 0;
    for (let index = 0; index < this.modifiers.length; index++) {
      const modifier = this.modifiers[index].modifier;
      const condition = modifier.condition;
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
      else if (modifier.mode === 'percent') multiplier *= 1 + value / 100;
    }
    return Math.max(0, (Math.max(0, Number(baseDamage) || 0) * multiplier) + flat);
  }

  destroy() {
    this.destroyed = true;
    this.modifiers.length = 0;
    this.status = null;
  }
}
