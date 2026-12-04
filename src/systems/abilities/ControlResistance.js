const CONTROL_STATUS_IDS = new Set(['stun','root','snare','slow','silence','fear','immobilize','knockback','knock-up','airborne','taunt','disarm','blind','charm','sleep','freeze','polymorph','suppression']);
export const TENACITY_REDUCTION_MS_PER_POINT = 100;
export const MIN_CONTROL_DURATION_MS = 250;
export function isControlStatus(id, definition = null, explicitControl = false) {
  return explicitControl === true || definition?.control === true || definition?.category === 'control' || CONTROL_STATUS_IDS.has(String(id || '').toLowerCase());
}
export function getEffectiveControlDuration(entity, id, durationMs, definition = null, explicitControl = false) {
  const duration = Math.max(0, Number(durationMs) || 0);
  if (!duration || !isControlStatus(id, definition, explicitControl)) return duration;
  const tenacity = Math.max(0, Math.floor(Number(entity?.stats?.tenacity) || 0));
  if (!tenacity) return duration;
  return Math.min(duration, Math.max(MIN_CONTROL_DURATION_MS, duration - tenacity * TENACITY_REDUCTION_MS_PER_POINT));
}
