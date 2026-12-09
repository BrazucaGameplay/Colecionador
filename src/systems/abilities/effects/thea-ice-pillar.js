export default function theaIcePillar(context) {
  const { caster, target, ability, services } = context;
  if (!caster?.alive || !target?.alive || !services.scheduler || !services.damage || !services.vfx) return false;
  const castMs = Math.max(0, Number(ability?.castMs) || 800);
  const animation = services.vfx.playAt({
    animationKey: 'thea-ice-pillar', frameKey: 'thea-ice-pillar-003',
    x: target.x, y: target.y, width: 330, height: 390, originX: 0.5, originY: 1, follow: target
  });
  if (!animation) return false;
  services.scheduler.schedule({
    now: context.now, durationMs: castMs,
    onExpire: (_effect, reason) => {
      if (reason !== 'expired' || !caster.alive || !target.alive) return;
      const damage = Math.max(0, Number(ability.damage) || 0) * (Number(caster.stats?.skillPower) || 1);
      services.damage.apply(target, damage, { ...context, now: context.now + castMs });
    }
  });
  return true;
}