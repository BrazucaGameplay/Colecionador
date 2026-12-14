const SCALING_STATS = new Set(['attack', 'defense', 'maxHealth']);
const HIGHER_LEVEL_GROWTH_PER_LEVEL = 1.12;
const MAX_PLAYER_STAT_RATIO = 3;
const toLevel = (value, fallback = 1) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : fallback;
};
const roundStat = value => Math.max(0, Math.round(value * 100) / 100);

/** Resolve nível e atributos proporcionais ao jogador para cada aparição. */
export default class MonsterLevelResolver {
  constructor({ random = Math.random, playerInfluence = 0.25, statGrowthPerLevel = 0.05, monsterAttackGrowthPerLevel = 0.01, monsterDefenseGrowthPerLevel = 0.01 } = {}) {
    this.random = typeof random === 'function' ? random : Math.random;
    this.playerInfluence = Math.max(0, Math.min(1, Number(playerInfluence) || 0));
    this.statGrowthPerLevel = Math.max(0, Number(statGrowthPerLevel) || 0);
    this.monsterAttackGrowthPerLevel = Math.max(0, Number(monsterAttackGrowthPerLevel) || 0);
    this.monsterDefenseGrowthPerLevel = Math.max(0, Number(monsterDefenseGrowthPerLevel) || 0);
  }

  resolve(definition, zone = {}, playerLevel = 1, playerStats = null, levelOverride = null) {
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
    const usesPlayerBaseline = playerStats && typeof playerStats === 'object';
    // O nível continua vindo da faixa configurada na zona, com influência moderada do jogador.
    // A recalibração de atributos pode fixar o nível já sorteado para não rerrolar criaturas vivas.
    const level = levelOverride !== null && levelOverride !== undefined
      ? Math.max(minLevel, Math.min(maxLevel, toLevel(levelOverride)))
      : Math.max(minLevel, Math.min(maxLevel, baseLevel + Math.round((safePlayerLevel - baseLevel) * this.playerInfluence)));
    const statMultiplier = usesPlayerBaseline ? 1 : 1 + Math.max(0, level - 1) * this.statGrowthPerLevel;
    const sourceStats = definition.stats && typeof definition.stats === 'object' ? definition.stats : {};
    let stats;

    if (usesPlayerBaseline) {
      const playerValue = key => {
        const value = Number(playerStats[key]);
        return Number.isFinite(value) ? Math.max(0, value) : 0;
      };
      const isBoss = definition.category === 'boss';
      const levelDifference = level - safePlayerLevel;
      // Mantém 8% abaixo e 10% no mesmo nível. Acima, parte dos 12% já definidos
      // e cresce 12% multiplicativamente por nível de diferença, limitado a 300%.
      const ratio = isBoss ? 1
        : levelDifference < 0 ? 0.08
          : levelDifference === 0 ? 0.10
            : Math.min(MAX_PLAYER_STAT_RATIO,
              0.12 * Math.pow(HIGHER_LEVEL_GROWTH_PER_LEVEL, levelDifference - 1));
      const playerAttackSpeed = Math.max(0.1, playerValue('attackSpeed') || 1);
      const speciesAttackSpeed = Math.max(0.1, Number(sourceStats.attackSpeed) || 1);
      const monsterHealth = roundStat(playerValue('maxHealth') * ratio);
      const monsterDefense = roundStat(playerValue('defense') * ratio);
      const monsterPenetration = roundStat(playerValue('penetration') * ratio);
      // O ataque acompanha a mesma proporção de ameaça; não é diluído pelo cálculo
      // de uma horda hipotética, que tornava criaturas de nível alto inofensivas.
      const monsterAttack = roundStat(playerValue('attack') * ratio);

      stats = Object.freeze({
        ...sourceStats,
        attack: roundStat(monsterAttack),
        defense: monsterDefense,
        penetration: monsterPenetration,
        attackSpeed: isBoss ? playerAttackSpeed : speciesAttackSpeed,
        movementSpeed: Number.isFinite(Number(sourceStats.movementSpeed)) ? Math.max(0, Number(sourceStats.movementSpeed)) : 1,
        maxHealth: monsterHealth,
        maxEnergy: roundStat(playerValue('maxEnergy') * ratio),
        healthRegen: roundStat(playerValue('healthRegen') * ratio),
        energyRegen: roundStat(playerValue('energyRegen') * ratio),
        tenacity: roundStat(playerValue('tenacity') * ratio)
      });
    } else {
      stats = Object.freeze(Object.fromEntries(Object.entries(sourceStats).map(([key, value]) => {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) return [key, value];
        const growthPerLevel = definition.category !== 'boss' && key === 'attack'
          ? this.monsterAttackGrowthPerLevel
          : definition.category !== 'boss' && key === 'defense'
            ? this.monsterDefenseGrowthPerLevel
            : this.statGrowthPerLevel;
        const multiplier = 1 + Math.max(0, level - 1) * growthPerLevel;
        const scaled = numeric * multiplier;
        return [key, SCALING_STATS.has(key) ? roundStat(scaled) : numeric];
      })));
    }

    const baseExperience = Math.max(100, Math.floor(Number(definition.experience) || 0));
    // Monstros acima do jogador concedem EXP calculada, no máximo, pelo nível atual dele.
    const experienceLevel = Math.min(level, safePlayerLevel);
    return Object.freeze({
      level, baseLevel, statMultiplier, stats,
      experience: Math.floor(baseExperience * Math.pow(2, experienceLevel - 1))
    });
  }
}
