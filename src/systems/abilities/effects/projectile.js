export default function projectile(context, params) {
  const projectiles = context.services.projectiles;
  if (!projectiles || typeof projectiles.launch !== 'function' || !context.target?.alive) return false;
  return projectiles.launch({
    caster: context.caster, target: context.target, speed: params.speed,
    onHit: params.onHit, context
  }) !== false;
}
