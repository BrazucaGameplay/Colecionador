/** Returns the display scale used while a character action animation is active. */
export function getActionDisplayScale(baseScale, multiplier = 1.35) {
  const base = Number(baseScale);
  const factor = Number(multiplier);
  if (!Number.isFinite(base) || base < 0 || !Number.isFinite(factor) || factor < 0) return 0;
  return base * factor;
}


/** Applies per-frame atlas normalization without changing the gameplay body scale. */
export function getFrameDisplayScale(baseScale, frameScale = 1, actionMultiplier = 1) {
  const base = Number(baseScale);
  const frame = Number(frameScale);
  const action = Number(actionMultiplier);
  if (![base, frame, action].every(Number.isFinite) || base < 0 || frame <= 0 || action < 0) return 0;
  return base * frame * action;
}
