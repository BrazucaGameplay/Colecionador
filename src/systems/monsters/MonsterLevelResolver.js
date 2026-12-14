const SCALING_STATS = new Set(['attack', 'defense', 'maxHealth']);
const toLevel = (value, fallback = 1) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : fallback;
};
const roundStat = value => Math.max(0, Math.round(value * 100) / 100);

/**
 * Resolve níveis de spawn e atributos próprios da espécie.
 * A ilha define o piso; o jogador apenas centraliza a faixa de spawn em ±2 níveis.
 */
export default class MonsterLevelResolver {
  constructor({ random = Math.random, statGrowthPerLevel = 0.05, monsterAttackGrowthPerLevel = 0.01, monsterDefenseGrowthPerLevel = 0.01 } = {}) {
    this.random = typeof random === 'function' ? random : Math.random;
    this.statGrowthPerLevel = Math.max(0, Number(statGrowthPerLevel) || 0);
    this.monsterAttackGrowthPerLevel = Math.max(0, Number(monsterAttackGrowthPerLevel) || 0);
    this.monsterDefenseGrowthPerLevel = Math.max(0, Number(monsterDefenseGrowthPerLevel) || 0);
  }

  resolve(definition, zone = {}, playerLevel = 1, _playerStats = null, levelOverride = null) {
    if (!definition || typeof definition !== 'object') {
      throw new TypeError('MonsterLevelResolver exige uma definição de espécie.');
    }
    const configuredBase = Number(zone.baseLevel ?? definition.level);
    const minLevel = toLevel(zone.minLevel, Number.isFinite(configuredBase) ? toLevel(configuredBase) : 1);
    const maxConfigured = Number(zone.maxLevel);
    const maxLevel = Number.isFinite(maxConfigured) ? Math.max(minLevel, Math.floor(maxConfigured)) : Infinity;
    const safePlayerLevel = toLevel(playerLevel);
    const randomValue = Math.min(0.999999, Math.max(0, Number(this.random()) || 0));

    // O nível do jogador centraliza a faixa; o piso/teto da ilha sempre prevalece.
    const spawnMin = Math.min(maxLevel, Math.max(minLevel, safePlayerLevel - 2));
    const spawnMax = Math.max(spawnMin, Math.min(maxLevel, safePlayerLevel + 2));
    const baseLevel = spawnMin + Math.floor(randomValue * (spawnMax - spawnMin + 1));
    const level = levelOverride !== null && levelOverride !== undefined
      ? Math.max(minLevel, Math.min(maxLevel, toLevel(levelOverride)))
      : baseLevel;

    const sourceStats = definition.stats && typeof definition.stats === 'object' ? definition.stats : {};
    const isBoss = definition.category === 'boss';
    const stats = Object.freeze(Object.fromEntries(Object.entries(sourceStats).map(([key, value]) => {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) return [key, value];
      const growthPerLevel = isBoss
        ? this.statGrowthPerLevel
        : key === 'attack' ? this.monsterAttackGrowthPerLevel
          : key === 'defense' ? this.monsterDefenseGrowthPerLevel
            : key === 'maxHealth' ? this.statGrowthPerLevel : 0;
      return [key, SCALING_STATS.has(key)
        ? roundStat(numeric * (1 + Math.max(0, level - 1) * growthPerLevel))
        : numeric];
    })));

    const baseExperience = Math.max(100, Math.floor(Number(definition.experience) || 0));
    const experienceLevel = Math.min(level, safePlayerLevel);
    return Object.freeze({
      level, baseLevel, statMultiplier: 1 + Math.max(0, level - 1) * this.statGrowthPerLevel,
      stats, experience: Math.floor(baseExperience * Math.pow(2, experienceLevel - 1))
    });
  }
}
