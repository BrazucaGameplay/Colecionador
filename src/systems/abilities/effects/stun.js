export default function stun(context, params) {
  const status = context.services.status;
  if (!status) return false;
  const targets = params.target === 'area' ? context.targets : [context.target];
  for (let index = 0; index < targets.length; index++) {
    const target = targets[index];
    if (target?.alive) status.apply(target, params.status || 'stun', {
      now: context.now, durationMs: params.durationMs, sourceId: context.sourceId, metadata: params.metadata
    });
  }
  return true;
}
