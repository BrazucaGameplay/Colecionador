export const EXPERIENCE_GROWTH_RATE = 1.02;

export function getExperienceMultiplier(level = 1) {
  const numericLevel = Number(level);
  const safeLevel = Number.isFinite(numericLevel) ? Math.max(1, Math.floor(numericLevel)) : 1;
  return Math.pow(EXPERIENCE_GROWTH_RATE, safeLevel - 1);
}

export function convertLegacyExperience(experience, level = 1) {
  const amount = Number(experience);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const numericLevel = Number(level);
  const safeLevel = Number.isFinite(numericLevel) ? Math.max(1, Math.floor(numericLevel)) : 1;
  return amount * Math.pow(EXPERIENCE_GROWTH_RATE / 2, safeLevel - 1);
}
