import {
  ATTRIBUTE_KEYS, ATTRIBUTE_SCALING, DEFAULT_PLAYER_ATTRIBUTES, DEFAULT_SKILL_POWER, PLAYER_ATTRIBUTES
} from '../data/player/PlayerAttributeConfig.js';

export const DEFAULT_PLAYER_STATS = Object.freeze({
  attack: 5, defense: 0, penetration: 0, attackSpeed: 1, movementSpeed: 1,
  maxHealth: 100, maxEnergy: 100, healthRegen: 1, energyRegen: 2, skillPower: DEFAULT_SKILL_POWER
});

export const STAT_UPGRADES = Object.freeze(Object.fromEntries(ATTRIBUTE_KEYS.map(key => [
  key, { label: PLAYER_ATTRIBUTES[key].label, format: value => String(value) }
])));

const LEGACY_ATTRIBUTE_ALIASES = Object.freeze({
  attack: 'strength', penetration: 'strength', defense: 'vitality',
  maxHealth: 'vitality', healthRegen: 'vitality', maxEnergy: 'vitality',
  attackSpeed: 'agility', movementSpeed: 'agility', energyRegen: 'innerPower',
  skillPower: 'innerPower'
});
const safe = (value, fallback) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
const normalizeAttributes = source => Object.fromEntries(ATTRIBUTE_KEYS.map(key => [
  key, Math.floor(safe(source?.[key], DEFAULT_PLAYER_ATTRIBUTES[key]))
]));

export default class Player {
  constructor({ x = 0, y = 0, speed = 220, saveData = null } = {}) {
    const saved = saveData && typeof saveData === 'object' ? saveData : {};
    const savedStats = saved.stats && typeof saved.stats === 'object' ? saved.stats : {};
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.baseSpeed = safe(speed, 220);

    // stats de saves antigos são preservados como base permanente legada.
    this.legacyBaseStats = Object.fromEntries(Object.entries(DEFAULT_PLAYER_STATS).map(([key, value]) => [
      key, key === 'skillPower' && savedStats[key] == null
        ? DEFAULT_SKILL_POWER
        : safe(savedStats[key], value)
    ]));
    this.attributes = normalizeAttributes(saved.attributes);
    this.baseStats = this.calculateBaseStats();
    this.waifuPassiveModifiers = {};
    this.stats = { ...this.baseStats };

    this.level = Math.max(1, Math.floor(safe(saved.level, 1)));
    this.experience = safe(saved.experience, 0);
    this.statPoints = Math.floor(safe(saved.statPoints, 0));
    this.maxHealth = this.stats.maxHealth;
    this.maxEnergy = this.stats.maxEnergy;
    this.health = Math.min(this.maxHealth, safe(saved.health, this.maxHealth));
    this.energy = Math.min(this.maxEnergy, safe(saved.energy, this.maxEnergy));
    this.alive = this.health > 0;
    this.moving = false;
    this.inCombatUntil = 0;
    this.facing = { x: 0, y: 1 };
  }

  calculateBaseStats() {
    const result = { ...this.legacyBaseStats };
    for (const [attribute, definition] of Object.entries(ATTRIBUTE_SCALING)) {
      const points = this.attributes[attribute] || 0;
      for (const [stat, perPoint] of Object.entries(definition.effects)) {
        result[stat] = (result[stat] ?? 0) + points * perPoint;
      }
    }
    return result;
  }

  setWaifuPassiveModifiers(modifiers = {}) {
    this.waifuPassiveModifiers = modifiers && typeof modifiers === 'object' ? modifiers : {};
    this.baseStats = this.calculateBaseStats();
    this.stats = { ...this.baseStats };
    for (const [stat, effect] of Object.entries(this.waifuPassiveModifiers)) {
      if (!Object.hasOwn(this.baseStats, stat) || !effect ||
          !Number.isFinite(effect.flat) || !Number.isFinite(effect.percent)) continue;
      this.stats[stat] = Math.max(0, (this.baseStats[stat] + effect.flat) * (1 + effect.percent / 100));
    }
    this.maxHealth = this.stats.maxHealth;
    this.maxEnergy = this.stats.maxEnergy;
    this.health = Math.min(this.health, this.maxHealth);
    this.energy = Math.min(this.energy, this.maxEnergy);
    return this.stats;
  }

  get speed() { return this.baseSpeed * this.stats.movementSpeed; }
  setPosition(x, y) { this.x = x; this.y = y; }
  setFacing(x, y) { const length = Math.hypot(x, y); if (length > 0.0001) this.facing = { x: x / length, y: y / length }; }
  setMoving(value) { this.moving = this.alive && Boolean(value); }
  markCombat(now, duration = 5000) { this.inCombatUntil = Math.max(this.inCombatUntil, Number(now) + duration); }
  isInCombat(now) { return Number(now) < this.inCombatUntil; }

  takeDamage(amount = 1, now = 0, penetration = 0) {
    if (!this.alive) return { applied: 0, health: this.health, dead: true };
    const effectiveDefense = Math.max(0, this.stats.defense - Math.max(0, safe(penetration, 0)));
    const applied = Math.max(0, safe(amount, 0) - effectiveDefense);
    if (!applied) return { applied: 0, health: this.health, dead: false };
    this.markCombat(now);
    this.health = Math.max(0, this.health - applied);
    if (!this.health) { this.alive = false; this.moving = false; }
    return { applied, health: this.health, dead: !this.alive };
  }

  restoreHealth(amount = this.maxHealth) {
    this.health = Math.min(this.maxHealth, this.health + safe(amount, 0));
    this.alive = this.health > 0;
    return this.health;
  }
  restoreEnergy(amount = this.maxEnergy) {
    this.energy = Math.min(this.maxEnergy, this.energy + safe(amount, 0));
    return this.energy;
  }
  spendEnergy(amount = 0) {
    amount = safe(amount, 0);
    if (this.energy < amount) return false;
    this.energy -= amount;
    return true;
  }
  getAttackDamage(defense = 0) {
    return Math.max(1, Math.floor(this.stats.attack - Math.max(0, safe(defense, 0) - this.stats.penetration)));
  }

  allocateStat(attribute) {
    const key = ATTRIBUTE_KEYS.includes(attribute) ? attribute : LEGACY_ATTRIBUTE_ALIASES[attribute];
    if (!key || this.statPoints < 1) return false;
    const previous = this.calculateBaseStats();
    this.attributes[key] += 1;
    this.baseStats = this.calculateBaseStats();
    this.setWaifuPassiveModifiers(this.waifuPassiveModifiers);
    if (this.baseStats.maxHealth > previous.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + this.baseStats.maxHealth - previous.maxHealth);
    }
    if (this.baseStats.maxEnergy > previous.maxEnergy) {
      this.energy = Math.min(this.maxEnergy, this.energy + this.baseStats.maxEnergy - previous.maxEnergy);
    }
    this.statPoints -= 1;
    return true;
  }

  update(delta = 16.67, now = 0) {
    if (!this.alive) return;
    const seconds = Math.min(Math.max(Number(delta) || 0, 0), 100) / 1000;
    if (!seconds) return;
    if (!this.isInCombat(now)) this.health = Math.min(this.maxHealth, this.health + this.stats.healthRegen * seconds);
    this.energy = Math.min(this.maxEnergy, this.energy + this.stats.energyRegen * seconds);
  }

  toSaveData() {
    return {
      level: this.level, experience: this.experience, statPoints: this.statPoints,
      stats: { ...this.legacyBaseStats }, attributes: { ...this.attributes },
      health: this.health, energy: this.energy
    };
  }
}
