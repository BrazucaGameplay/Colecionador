export default function blueSlimeProjectile(context) {
  const { caster, target, ability, services } = context;
  if (!caster?.alive || !target?.alive || !services.projectiles || !services.damage) return false;
  return services.projectiles.launch({
    caster, target, speed: ability.projectileSpeed,
    onHit: () => {
      if (!target.alive) return false;
      const amount = Math.max(0, Number(ability.damage) || 0) * (Number(caster.stats?.skillPower) || 1);
      return services.damage.apply(target, amount, { ...context, target, now: services.clock?.now?.() ?? context.now }) !== false;
    }
  }) !== false;
}
