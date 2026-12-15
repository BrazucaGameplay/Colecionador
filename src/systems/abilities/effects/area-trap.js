/** Mantém uma área fixa por tempo limitado e processa cada inimigo apenas uma vez. */
export default function areaTrap(context, params) {
  const center = context.target;
  const scheduler = context.services?.scheduler;
  const getAliveEntities = context.services?.entities?.getAlive;
  const executeEffects = context.services?.executeEffects;
  const radius = Math.max(0, Number(params.radius) || 0);
  const durationMs = Math.max(0, Number(params.durationMs) || 0);
  const intervalMs = Math.max(1, Number(params.intervalMs) || 50);
  if (!center || !Number.isFinite(center.x) || !Number.isFinite(center.y) ||
      !scheduler?.schedule || typeof getAliveEntities !== 'function' ||
      typeof executeEffects !== 'function' || radius <= 0 || durationMs <= 0 ||
      !Array.isArray(params.effects) || !params.effects.length) return false;
  const centerX = center.x;
  const centerY = center.y;
  const radiusSquared = radius * radius;
  const processed = new Set();
  const processArea = now => {
    const entities = getAliveEntities();
    if (!Array.isArray(entities)) return;
    for (let index = 0; index < entities.length; index++) {
      const target = entities[index];
      if (!target?.alive || target === context.caster || processed.has(target)) continue;
      const dx = target.x - centerX;
      const dy = target.y - centerY;
      if (dx * dx + dy * dy > radiusSquared) continue;
      const applied = executeEffects({ ...context, target, targets: [target], now }, params.effects);
      if (applied !== false) processed.add(target);
    }
  };
  processArea(context.now);
  scheduler.schedule({
    now: context.now, durationMs, intervalMs,
    metadata: { sourceId: context.sourceId, abilityId: context.abilityId, centerX, centerY, radius },
    onTick: (_scheduled, _elapsedTicks, tickNow) => processArea(tickNow)
  });
  return true;
}
