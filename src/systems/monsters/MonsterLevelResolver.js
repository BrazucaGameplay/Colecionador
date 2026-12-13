const SCALING_STATS = new Set(['attack', 'defense', 'maxHealth']);
const toLevel = (value, fallback = 1) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : fallback;
};

/** Resolve nível, atributos de combate e recompensa para uma aparição individual. */
export default class MonsterLevelResolver {
  constructor({ random = Math.random, playerInfluence = 0.25, statGrowthPerLevel = 0.05, monsterAttackGrowthPerLevel = 0.01, monsterDefenseGrowthPerLevel = 0.01 } = {}) {
    this.random = typeof random === 'function' ? random : Math.random;
    this.playerInfluence = Math.max(0, Math.min(1, Number(playerInfluence) || 0));
    this.statGrowthPerLevel = Math.max(0, Number(statGrowthPerLevel) || 0);
    this.monsterAttackGrowthPerLevel = Math.max(0, Number(monsterAttackGrowthPerLevel) || 0);
    this.monsterDefenseGrowthPerLevel = Math.max(0, Number(monsterDefenseGrowthPerLevel) || 0);
  }

  resolve(definition, zone = {}, playerLevel = 1) {
    if (!definition || typeof definition !== 'object') {
      throw new TypeError('MonsterLevelResolver exige uma definição de espécie.');
    }
    const configuredBase = Number(zone.baseLevel ?? definition.level);
    const minLevel = toLevel(zone.minLevel, Number.isFinite(configuredBase) ? toLevel(configuredBase) : 1);
    const maxConfigured = Number(zone.maxLevel);
    const maxLevel = Number.isFinite(maxConfigured) ? Math.max(minLevel, Math.floor(maxConfigured)) : Infinity;
    const baseMax = Number.isFinite(maxLevel) ? maxLevel : minLevel;
    const randomValue = Math.min(0.999999, Math.max(0, Number(this.random()) || 0));
    const baseLevel = Number.isFinite(configuredBase)
      ? Math.min(maxLevel, Math.max(minLevel, toLevel(configuredBase)))
      : minLevel + Math.floor(randomValue * (baseMax - minLevel + 1));
    const safePlayerLevel = toLevel(playerLevel);
    const adjustedLevel = baseLevel + Math.round((safePlayerLevel - baseLevel) * this.playerInfluence);
    const level = Math.max(minLevel, Math.min(maxLevel, adjustedLevel));
    const statMultiplier = 1 + Math.max(0, level - 1) * this.statGrowthPerLevel;
    const sourceStats = definition.stats && typeof definition.stats === 'object' ? definition.stats : {};
    const stats = Object.fromEntries(Object.entries(sourceStats).map(([key, value]) => {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) return [key, value];
      const growthPerLevel = definition.category !== 'boss' && key === 'attack'
        ? this.monsterAttackGrowthPerLevel
        : definition.category !== 'boss' && key === 'defense'
          ? this.monsterDefenseGrowthPerLevel
          : this.statGrowthPerLevel;
      const multiplier = 1 + Math.max(0, level - 1) * growthPerLevel;
      const scaled = numeric * multiplier;
      return [key, SCALING_STATS.has(key) ? Math.max(0, Math.round(scaled * 100) / 100) : numeric];
    }));
    const baseExperience = Math.max(100, Math.floor(Number(definition.experience) || 0));
    return Object.freeze({
      level, baseLevel, statMultiplier, stats: Object.freeze(stats),
      experience: Math.floor(baseExperience * Math.pow(2, level - 1))
    });
  }
}
