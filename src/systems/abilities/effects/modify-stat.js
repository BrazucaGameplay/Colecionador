export default function modifyStat(context, params) {
  const stats = context.services.stats;
  if (!stats || typeof stats.register !== 'function') return false;
  return stats.register(context.sourceId, params) !== false;
}
