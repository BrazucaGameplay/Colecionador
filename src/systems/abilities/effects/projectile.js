export default function projectile(context, params) {
  const projectiles = context.services.projectiles;
  if (!projectiles || typeof projectiles.launch !== 'function' || !context.target?.alive) return false;
  return projectiles.launch({
    caster: context.caster, target: context.target, speed: params.speed,
    hitCount: Math.max(1, Math.floor(Number(params.hits) || 1)),
    getTargets: context.services.entities?.getAlive,
    onHit: hitTarget => {
      if (!hitTarget?.alive) return false;
      const now = context.services.clock?.now?.() ?? context.now;
      const hitContext = { ...context, target: hitTarget, targets: [hitTarget], now };
      if (Array.isArray(params.onHit)) return context.services.executeEffects?.(hitContext, params.onHit) !== false;
      return typeof params.onHit === 'function' ? params.onHit(hitContext) !== false : true;
    },
    context
  }) !== false;
}
