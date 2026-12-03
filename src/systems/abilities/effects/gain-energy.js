export default function gainEnergy(context, params) {
  const energy = context.services.energy;
  if (!energy || typeof energy.restore !== 'function') return false;
  const ratio = Number(params.ratioOfDamage);
  const amount = Number.isFinite(ratio)
    ? Math.min(Math.max(0, Number(params.maxPerHit) || Infinity), Math.max(0, Number(context.damageAmount) || 0) * ratio)
    : Math.max(0, Number(params.amount) || 0);
  energy.restore(amount);
  return true;
}
