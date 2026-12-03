/** Agrega modificadores de dano de fontes equipadas sem depender da cena. */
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
    const prefix = String(sourceId || '') + ':';
    for (let index = this.modifiers.length - 1; index >= 0; index--) {
      const owner = String(this.modifiers[index].sourceId);
      if (owner === String(sourceId) || owner.startsWith(prefix)) this.modifiers.splice(index, 1);
    }
  }

  compute(baseDamage, context = {}) {
    if (this.destroyed) return Math.max(0, Number(baseDamage) || 0);
    let percent = 0;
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
      else if (modifier.mode === 'percent') percent += value;
    }
    return Math.max(0, (Math.max(0, Number(baseDamage) || 0) * (1 + percent / 100)) + flat);
  }

  destroy() {
    this.destroyed = true;
    this.modifiers.length = 0;
    this.status = null;
  }
}
