export default function damageModifier(context, params) {
  const damage = context.services.damage;
  if (!damage || typeof damage.register !== 'function') return false;
  return damage.register(context.sourceId, params, context.modifierIndex) !== false;
}
