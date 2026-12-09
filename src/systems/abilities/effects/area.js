/** Aplica uma lista de efeitos em entidades vivas ao redor do alvo selecionado. */
export default function area(context, params) {
  const center = context.target;
  const entities = context.services.entities?.getAlive?.();
  const radius = Math.max(0, Number(params.radius) || 0);
  if (!center || !Array.isArray(entities) || radius <= 0 || !Array.isArray(params.effects)) return false;
  const radiusSquared = radius * radius;
  const targets = entities.filter(entity => {
    if (!entity?.alive) return false;
    const dx = entity.x - center.x, dy = entity.y - center.y;
    return dx * dx + dy * dy <= radiusSquared;
  });
  return context.services.executeEffects?.({ ...context, targets }, params.effects) !== false;
}
