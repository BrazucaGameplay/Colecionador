export default function azrathiaRupture(context) {
  const { caster, target, ability, services } = context;
  const radius = Math.max(0, Number(ability?.radius) || 0);
  if (!caster?.alive || !target?.alive || radius <= 0 || !services.scheduler || !services.entities || !services.damage || !services.status) return false;
  const castMs = Math.max(0, Number(ability.castMs) || 0);
  services.vfx?.playAt({ animationKey: 'azrathia-seismic-fist-impact', frameKey: 'azrathia-seismic-fist-impact-000', x: target.x, y: target.y, size: radius * 2 });
  services.scheduler.schedule({
    now: context.now, durationMs: castMs,
    onExpire: (_effect, reason) => {
      if (reason !== 'expired' || !caster.alive) return;
      const now = context.now + castMs;
      const damage = Math.max(0, Number(ability.damage) || 0) * (Number(caster.stats?.skillPower) || 1);
      const stunMs = Math.max(0, Number(ability.stunMs) || 0), radiusSquared = radius * radius;
      const affected = new Set();
      for (const entity of services.entities.getAlive()) {
        if (!entity?.alive || affected.has(entity.id)) continue;
        const dx = entity.x - target.x, dy = entity.y - target.y;
        if (dx * dx + dy * dy > radiusSquared) continue;
        affected.add(entity.id);
        services.damage.apply(entity, damage, { ...context, target: entity, now });
        if (entity.alive && stunMs > 0) services.status.apply(entity, 'stun', { now, durationMs: stunMs, sourceId: context.sourceId, metadata: { sourceAbilityId: ability.id } });
      }
    }
  });
  return true;
}
