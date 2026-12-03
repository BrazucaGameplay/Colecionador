import damageOverTime from './damage-over-time.js';

/** Lança a adaga e aplica veneno periódico ao atingir o alvo. */
export default function globinaPoisonDagger(context) {
  const { caster, target, ability, services } = context;
  if (!caster?.alive || !target?.alive || !services.projectiles?.launch ||
      !services.damage?.apply || !services.status?.apply ||
      !services.periodic?.apply || !services.scheduler) return false;

  return services.projectiles.launch({
    caster, target, speed: ability.projectileSpeed,
    onHit: () => {
      if (!target.alive) return false;
      const now = services.clock?.now?.() ?? context.now;
      const poisonContext = { ...context, target, targets: [target], now };
      if (!damageOverTime(poisonContext, {
        statusId: 'globina-poison',
        value: ability.poisonDamagePerTick,
        intervalMs: ability.poisonIntervalMs,
        durationMs: ability.poisonDurationMs
      })) return false;
      const amount = Math.max(0, Number(ability.damage) || 0) *
        (Number(caster.stats?.skillPower) || 1);
      return services.damage.apply(target, amount, {
        ...context, target, now, damageType: 'skill'
      }) !== false;
    }
  }) !== false;
}
