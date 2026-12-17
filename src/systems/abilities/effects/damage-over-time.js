/** Aplica dano periódico genérico; áreas dinâmicas reavaliam os alvos a cada tique. */
export default function damageOverTime(context, params) {
  const { caster, targets, services } = context;
  const damage = services?.damage;
  const periodic = services?.periodic;
  const status = services?.status;
  const scheduler = services?.scheduler;
  const durationMs = Math.max(0, Number(params.durationMs) || 0);
  const intervalMs = Math.max(1, Number(params.intervalMs) || 1000);
  const value = Math.max(0, Number(params.value) || 0);
  const multiplier = params.multiplier?.stat ? Number(caster?.stats?.[params.multiplier.stat]) || 1 : 1;
  const targeting = context.ability?.targeting;
  const radius = targeting?.type === 'area-around-caster'
    ? Math.max(0, Number(targeting.radius) || 0)
    : 0;
  const getAliveEntities = services.entities?.getAlive;
  const isDynamicArea = radius > 0 && typeof getAliveEntities === 'function';
  if (!caster?.alive || !Array.isArray(targets) || (!targets.length && !isDynamicArea) ||
      !damage?.apply || !periodic?.apply || !status?.apply || !scheduler ||
      durationMs <= 0 || value <= 0) return false;

  if (radius > 0 && typeof getAliveEntities === 'function') {
    const radiusSquared = radius * radius;
    periodic.apply({
      target: caster, id: params.statusId || context.abilityId,
      durationMs, intervalMs, now: context.now,
      onTick: (_caster, elapsedTicks, tickNow) => {
        if (!caster.alive) return;
        const currentTargets = getAliveEntities();
        for (let index = 0; index < currentTargets.length; index++) {
          const target = currentTargets[index];
          if (!target?.alive) continue;
          const dx = target.x - caster.x;
          const dy = target.y - caster.y;
          if (dx * dx + dy * dy > radiusSquared) continue;

          if (params.statusId) {
            const remainingMs = Math.max(1, Math.min(intervalMs, context.now + durationMs - tickNow));
            status.apply(target, params.statusId, {
              now: tickNow, durationMs: remainingMs, sourceId: context.sourceId
            });
          }
          damage.apply(target, value * multiplier * elapsedTicks, {
            ...context, target, now: tickNow, damageType: 'skill', periodic: true
          });
        }
      }
    });
  } else {
    if (params.statusId) {
      for (let index = 0; index < targets.length; index++) {
        const target = targets[index];
        if (target?.alive) status.apply(target, params.statusId, {
          now: context.now, durationMs, sourceId: context.sourceId
        });
      }
    }

    for (let index = 0; index < targets.length; index++) {
      const target = targets[index];
      if (!target?.alive) continue;
      periodic.apply({
        target, id: params.statusId || context.abilityId, durationMs, intervalMs, now: context.now,
        onTick: (entity, elapsedTicks, tickNow) => {
          if (!entity.alive) return;
          damage.apply(entity, value * multiplier * elapsedTicks, {
            ...context, target: entity, now: tickNow, damageType: 'skill', periodic: true
          });
        }
      });
    }
  }

  const visual = context.ability?.vfx;
  if (visual?.animationKey && visual?.frameKey && services.vfx?.playAt) {
    const sprite = services.vfx.playAt({
      animationKey: visual.animationKey, frameKey: visual.frameKey,
      x: caster.x, y: caster.y, size: Math.max(1, Number(params.vfxSize) || 96),
      follow: caster
    });
    scheduler.schedule({ now: context.now, durationMs, onExpire: () => sprite?.destroy?.() });
  }
  return true;
}
