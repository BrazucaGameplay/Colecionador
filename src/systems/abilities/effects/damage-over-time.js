/** Aplica dano periódico genérico aos alvos resolvidos na ativação. */
export default function damageOverTime(context, params) {
  const { caster, targets, services } = context;
  const damage = services?.damage;
  const periodic = services?.periodic;
  const status = services?.status;
  const scheduler = services?.scheduler;
  const durationMs = Math.max(0, Number(params.durationMs) || 0);
  const intervalMs = Math.max(1, Number(params.intervalMs) || 1000);
  const value = Math.max(0, Number(params.value) || 0);
  if (!caster?.alive || !Array.isArray(targets) || !targets.length ||
      !damage?.apply || !periodic?.apply || !status?.apply || !scheduler ||
      durationMs <= 0 || value <= 0) return false;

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
        damage.apply(entity, value * elapsedTicks, {
          ...context, target: entity, now: tickNow, damageType: 'skill', periodic: true
        });
      }
    });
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
