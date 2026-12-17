export default function applyStatus(context, params) {
  const status = context.services.status;
  if (!status || typeof status.apply !== 'function' || !params.status) return false;
  let targets;
  if (params.target === 'self') targets = [context.caster];
  else if (params.target === 'area') targets = context.targets;
  else targets = [context.target];
  for (let index = 0; index < targets.length; index++) {
    const entity = targets[index];
    if (!entity || entity.alive === false) continue;
    status.apply(entity, params.status, {
      now: context.now, sourceId: context.sourceId, durationMs: params.durationMs,
      maxStacks: params.maxStacks, stacks: params.stacks, stackRule: params.stackOn || (params.refresh ? 'refresh' : undefined),
      metadata: params.metadata, control: params.control
    });
  }
  return true;
}
