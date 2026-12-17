export default function heal(context, params) {
  const service = context.services.health;
  if (!service || typeof service.restore !== 'function') return false;
  service.restore(context.caster, Math.max(0, Number(params.value) || 0));
  return true;
}
