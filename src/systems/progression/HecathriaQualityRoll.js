const QUALITY_WEIGHTS = Object.freeze([
  Object.freeze({ quality: 'S', weight: 0.1 }),
  Object.freeze({ quality: 'A', weight: 2 }),
  Object.freeze({ quality: 'B', weight: 3 }),
  Object.freeze({ quality: 'C', weight: 4 }),
  Object.freeze({ quality: 'D', weight: 90.9 })
]);

export function rollHecathriaQuality(random = Math.random) {
  const ticket = Math.min(0.999999999, Math.max(0, Number(random()) || 0)) * 100;
  let cumulative = 0;
  for (const entry of QUALITY_WEIGHTS) {
    cumulative += entry.weight;
    if (ticket < cumulative) return entry.quality;
  }
  return 'D';
}
