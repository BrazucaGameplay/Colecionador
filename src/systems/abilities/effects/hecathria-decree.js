export default function hecathriaDecree(context) {
  const { caster, ability, services } = context;
  const radius = Math.max(0, Number(ability?.radius) || 0);
  if (!caster?.alive || radius <= 0 || !services.status || !services.entities || !services.scheduler || !services.damage) return false;
  const now = context.now, durationMs = Math.max(1, Number(ability.markDurationMs) || 4000);
  const maxMarks = Math.max(1, Math.floor(Number(ability.maxMarks) || 5));
  const damagePerMark = Math.max(0, Number(ability.damagePerMark) || 0.2);
  const centerX = caster.x, centerY = caster.y, radiusSquared = radius * radius;
  const vfx = services.vfx?.playAt({ animationKey: 'hecathria-decree-vfx', frameKey: 'hecathria-decree-vfx-000', x: centerX, y: centerY, size: radius * 2, follow: caster });
  services.scheduler.schedule({ now, durationMs, onExpire: () => vfx?.destroy() });
  const marked = new Set();
  for (const entity of services.entities.getAlive()) {
    if (!entity?.alive || marked.has(entity.id)) continue;
    const dx = entity.x - centerX, dy = entity.y - centerY;
    if (dx * dx + dy * dy > radiusSquared) continue;
    marked.add(entity.id);
    services.status.apply(entity, 'hecathria-doom-mark', {
      now, durationMs, sourceId: context.sourceId,
      metadata: { stacks: 0, maxMarks, sourceAbilityId: ability.id },
      onExpire: (victim, status, endsAt) => {
        const stacks = Math.min(maxMarks, Math.max(0, Number(status.metadata?.stacks) || 0));
        if (stacks <= 0 || !victim?.alive) return;
        const attack = Math.max(0, Number(caster.stats?.attack) || 0);
        services.damage.apply(victim, attack * damagePerMark * stacks, { ...context, target: victim, now: endsAt });
      }
    });
  }
  return true;
}
