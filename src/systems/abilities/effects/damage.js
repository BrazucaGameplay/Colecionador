export default function damage(context, params) {
  const service = context.services.damage;
  if (!service) return false;
  let amount = Math.max(0, Number(params.value) || 0);
  if (params.scale) {
    const stat = Number(context.caster?.stats?.[params.scale.stat]) || 0;
    let ratio = Number(params.scale.ratio) || 0;
    if (params.scale.perStack) {
      const stacks = context.services.status?.getStacks(context.target, params.scale.status) || 0;
      ratio *= stacks;
    }
    amount = stat * ratio;
  }
  if (params.multiplier?.stat) amount *= Number(context.caster?.stats?.[params.multiplier.stat]) || 1;
  const targets = params.target === 'area' ? context.targets : [context.target];
  for (let index = 0; index < targets.length; index++) {
    const target = targets[index];
    if (target?.alive && service.apply(target, amount, { ...context, target, damageType: params.damageType ?? context.damageType }) === false) return false;
  }
  return true;
}
