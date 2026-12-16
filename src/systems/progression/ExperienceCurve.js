export const PLAYER_EXPERIENCE_GROWTH = 1.03;
export const MONSTER_EXPERIENCE_GROWTH = 1.02;

function normalizeLevel(level) {
  const numericLevel = Number(level);
  return Number.isFinite(numericLevel) ? Math.max(1, Math.floor(numericLevel)) : 1;
}

export function getPlayerExperienceMultiplier(level = 1) {
  return Math.pow(PLAYER_EXPERIENCE_GROWTH, normalizeLevel(level) - 1);
}

export function getMonsterExperienceMultiplier(level = 1) {
  return Math.pow(MONSTER_EXPERIENCE_GROWTH, normalizeLevel(level) - 1);
}

// Converte saves anteriores à compactação da curva exponencial original (2x) para 1,02x.
export function convertLegacyExperience(experience, level = 1) {
  const amount = Number(experience);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return amount * Math.pow(MONSTER_EXPERIENCE_GROWTH / 2, normalizeLevel(level) - 1);
}

// Mantém o percentual da barra ao trocar a curva exigida do jogador de 1,02x para 1,03x.
export function convertPlayerExperienceForNewCurve(experience, level = 1) {
  const amount = Number(experience);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const safeLevel = normalizeLevel(level);
  return amount * getPlayerExperienceMultiplier(safeLevel) / getMonsterExperienceMultiplier(safeLevel);
}
