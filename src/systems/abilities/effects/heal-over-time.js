/** Aplica cura periódica ao conjurador e reproduz o descritor visual declarado. */
export default function healOverTime(context, params) {
  const { caster, ability, services } = context;
  const value = Math.max(0, Number(params.value) || 0);
  const intervalMs = Math.max(1, Number(params.intervalMs) || 1000);
  const durationMs = Math.max(0, Number(params.durationMs) || 0);
  if (!caster?.alive || !services.periodic || !services.health?.restore || value <= 0 || durationMs < intervalMs) return false;
  services.periodic.apply({
    target: caster, id: params.statusId || context.abilityId, now: context.now,
    durationMs, intervalMs, metadata: { sourceAbilityId: ability?.id },
    onTick: (target, elapsedTicks) => services.health.restore(target, value * intervalMs / 1000 * elapsedTicks)
  });
  const visual = ability?.vfx;
  if (visual?.animationKey && visual?.frameKey) {
    services.vfx?.playAt({ ...visual, x: caster.x, y: caster.y, follow: visual.followTarget === false ? null : caster });
  }
  return true;
}
