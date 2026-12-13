import { calculateDamageAfterDefense } from '../../entities/combat-damage.js';

const SCALING_STATS = new Set(['attack', 'defense', 'maxHealth']);
const REFERENCE_HORDE_SIZE = 10;
const REFERENCE_HORDE_DAMAGE_RATIO = 0.9;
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
      const ratio = isBoss ? 1 : level < safePlayerLevel ? 0.08 : level > safePlayerLevel ? 0.12 : 0.10;
      const playerAttackSpeed = Math.max(0.1, playerValue('attackSpeed') || 1);
      const speciesAttackSpeed = Math.max(0.1, Number(sourceStats.attackSpeed) || 1);
      // Criaturas abaixo do jogador usam 8%, no mesmo nível 10% e acima 12%.
      // Bosses preservam 100% dos atributos-base para o confronto individual.
      const monsterHealth = roundStat(playerValue('maxHealth') * ratio);
      const monsterDefense = roundStat(playerValue('defense') * ratio);
      const monsterPenetration = roundStat(playerValue('penetration') * ratio);
      let monsterAttack = playerValue('attack');

      if (!isBoss) {
        // Estima quantos golpes o jogador precisa para eliminar cada alvo da horda.
        // A soma das janelas de ataque dos dez inimigos define um orçamento de dano
        // equivalente a 90% da vida do jogador, deixando pequena margem antes das habilidades.
        const playerDamagePerHit = Math.max(1, calculateDamageAfterDefense(
          playerValue('attack'), monsterDefense, playerValue('penetration')
        ));
        const hitsToKill = Math.max(1, Math.ceil(monsterHealth / playerDamagePerHit));
        let expectedMonsterAttacks = 0;
        for (let position = 1; position <= REFERENCE_HORDE_SIZE; position++) {
          const lifetimeSeconds = Math.max(0, (position * hitsToKill - 1) / playerAttackSpeed);
          expectedMonsterAttacks += Math.max(0, Math.ceil(lifetimeSeconds * speciesAttackSpeed - 1e-9));
        }
        const targetDamagePerHit = playerValue('maxHealth') * REFERENCE_HORDE_DAMAGE_RATIO /
          Math.max(1, expectedMonsterAttacks);
        const effectivePlayerDefense = Math.max(0, playerValue('defense') - monsterPenetration);
        monsterAttack = targetDamagePerHit * (100 + effectivePlayerDefense) / 100;
      }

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
    return Object.freeze({
      level, baseLevel, statMultiplier, stats,
      experience: Math.floor(baseExperience * Math.pow(2, level - 1))
    });
  }
}
