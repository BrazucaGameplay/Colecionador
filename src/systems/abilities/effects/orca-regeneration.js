export default function orcaRegeneration(context) {
  const { caster, ability, services } = context;
  const healPerSecond = Math.max(0, Number(ability?.healPerSecond) || 0);
  const intervalMs = Math.max(1, Number(ability?.tickIntervalMs) || 1000);
  const durationMs = Math.max(0, Number(ability?.durationMs) || 0);
  if (!caster?.alive || !services.periodic || healPerSecond <= 0 || durationMs < intervalMs) return false;
  services.periodic.apply({
    target: caster, id: ability.id, now: context.now, durationMs, intervalMs,
    metadata: { sourceAbilityId: ability.id },
    onTick: (player, elapsedTicks) => services.health.restore(player, healPerSecond * intervalMs / 1000 * elapsedTicks)
  });
  services.vfx?.playAt({ animationKey: 'ogra-healing-vfx', frameKey: 'ogra-healing-vfx-000', x: caster.x, y: caster.y, size: 96, alpha: 0.86 });
  return true;
}
