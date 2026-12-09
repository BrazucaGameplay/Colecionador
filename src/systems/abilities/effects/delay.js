/** Agenda efeitos após uma conjuração sem acoplar a regra a uma carta. */
export default function delay(context, params) {
  const { caster, target, ability, services } = context;
  if (!caster?.alive || !services.scheduler || !Array.isArray(params.effects)) return false;
  if (params.requireTargetAlive && !target?.alive) return false;
  const visual = ability?.vfx;
  if (visual?.animationKey && visual?.frameKey) {
    const anchor = visual.target === 'self' ? caster : (target || caster);
    const animation = services.vfx?.playAt({ ...visual, x: anchor.x, y: anchor.y, follow: visual.followTarget === false ? null : anchor });
    if (params.requireVfx && !animation) return false;
  } else if (params.requireVfx) return false;
  const durationMs = Math.max(0, Number(params.durationMs) || 0);
  services.scheduler.schedule({
    now: context.now,
    durationMs,
    onExpire: (_effect, reason) => {
      if (reason !== 'expired' || !caster.alive || (params.requireTargetAlive && !target?.alive)) return;
      services.executeEffects?.({ ...context, now: context.now + durationMs }, params.effects);
    }
  });
  return true;
}
