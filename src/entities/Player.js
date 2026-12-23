import {
  ATTRIBUTE_KEYS, DEFAULT_PLAYER_ATTRIBUTES, DEFAULT_SKILL_POWER, DERIVED_STAT_LABELS, PLAYER_ATTRIBUTES
} from '../data/player/PlayerAttributeConfig.js';
import { calculateDamageAfterDefense } from './combat-damage.js';

export const DEFAULT_PLAYER_STATS = Object.freeze({
  attack: 100, defense: 100, penetration: 0, attackSpeed: 1, movementSpeed: 1,
  maxHealth: 3000, maxEnergy: 100, healthRegen: 10, energyRegen: 2, tenacity: 0, skillPower: DEFAULT_SKILL_POWER
});

export const STAT_UPGRADES = Object.freeze(Object.fromEntries(ATTRIBUTE_KEYS.map(key => [
  key, { label: PLAYER_ATTRIBUTES[key].label, description: PLAYER_ATTRIBUTES[key].description, format: value => String(value) }
])));

const safe = (value, fallback = 0) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
const normalizeAttributes = source => Object.fromEntries(ATTRIBUTE_KEYS.map(key => [
  key, Math.floor(safe(source?.[key], DEFAULT_PLAYER_ATTRIBUTES[key]))
]));

export default class Player {
  constructor({ x = 0, y = 0, speed = 220, saveData = null } = {}) {
    const initial = saveData && typeof saveData === 'object' ? saveData : {};
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.baseSpeed = safe(speed, 220);
    this.attributes = normalizeAttributes(initial.attributes);
    this.baseStats = this.calculateBaseStats();
    this.waifuPassiveModifiers = {};
    this.temporaryStatModifiers = {};
    this.movementSpeedModifiers = new Map();
    this.stats = { ...this.baseStats };

    this.level = Math.max(1, Math.floor(safe(initial.level, 1)));
    this.experience = safe(initial.experience, 0);
    const refundedDeterminationPoints = Math.floor(safe(initial.attributes?.determination, 0));
    this.statPoints = Math.floor(safe(initial.statPoints, 0)) + refundedDeterminationPoints;
    this.maxHealth = this.stats.maxHealth;
    this.maxEnergy = this.stats.maxEnergy;
    this.health = Math.min(this.maxHealth, safe(initial.health, this.maxHealth));
    this.energy = Math.min(this.maxEnergy, safe(initial.energy, this.maxEnergy));
    this.alive = this.health > 0;
    this.stunnedUntil = 0;
    this.invulnerableUntil = 0;
    this.lifeToken = 0;
    this.moving = false;
    this.inCombatUntil = 0;
    this.facing = { x: 0, y: 1 };
  }

  calculateBaseStats() {
    const result = { ...DEFAULT_PLAYER_STATS };
    for (const [attribute, definition] of Object.entries(PLAYER_ATTRIBUTES)) {
      const points = this.attributes[attribute] || 0;
      for (const [stat, perPoint] of Object.entries(definition.effects)) {
        result[stat] += points * perPoint;
      }
    }
    return result;
  }

  setWaifuPassiveModifiers(modifiers = {}) {
    this.waifuPassiveModifiers = modifiers && typeof modifiers === 'object' ? modifiers : {};
    return this.recalculateStats();
  }

  setTemporaryStatModifiers(modifiers = {}) {
    this.temporaryStatModifiers = modifiers && typeof modifiers === 'object' ? modifiers : {};
    return this.recalculateStats();
  }

  recalculateStats() {
    this.baseStats = this.calculateBaseStats();
    this.stats = { ...this.baseStats };
    for (const [stat, effect] of Object.entries(this.waifuPassiveModifiers)) {
      if (!Object.hasOwn(this.baseStats, stat) || !effect ||
          !Number.isFinite(effect.flat) || !Number.isFinite(effect.percent)) continue;
      this.stats[stat] = Math.max(0, (this.stats[stat] + effect.flat) * (1 + effect.percent / 100));
    }
    for (const [stat, effect] of Object.entries(this.temporaryStatModifiers)) {
      if (!Object.hasOwn(this.baseStats, stat) || !effect ||
          !Number.isFinite(effect.flat) || !Number.isFinite(effect.percent)) continue;
      this.stats[stat] = Math.max(0, (this.stats[stat] + effect.flat) * (1 + effect.percent / 100));
    }
    this.maxHealth = this.stats.maxHealth;
    this.maxEnergy = this.stats.maxEnergy;
    this.health = Math.min(this.health, this.maxHealth);
    this.energy = Math.min(this.energy, this.maxEnergy);
    return this.stats;
  }

  addMovementSpeedModifier(id, multiplier) {
    if (!id || !Number.isFinite(multiplier) || multiplier <= 0) return false;
    this.movementSpeedModifiers.set(id, multiplier);
    return true;
  }

  removeMovementSpeedModifier(id) { return this.movementSpeedModifiers.delete(id); }

  get speed() {
    let multiplier = 1;
    for (const value of this.movementSpeedModifiers.values()) multiplier *= value;
    return this.baseSpeed * this.stats.movementSpeed * multiplier;
  }
  setPosition(x, y) { this.x = x; this.y = y; }
  setFacing(x, y) { const length = Math.hypot(x, y); if (length > 0.0001) this.facing = { x: x / length, y: y / length }; }
  setMoving(value) { this.moving = this.alive && Boolean(value); }
  applyStun(now = 0, durationMs = 0) { if (!this.alive) return false; this.stunnedUntil = Math.max(this.stunnedUntil, Number(now) + Math.max(0, Number(durationMs) || 0)); this.moving = false; return true; }
  isStunned(now = 0) { return this.alive && Number(now) < this.stunnedUntil; }
  isRooted(now = 0) {
    if (!this.alive || !this.statusEffects) return false;
    for (const status of this.statusEffects.values()) {
      if (status.id === 'rooted' && Number(now) < Number(status.endsAt)) return true;
    }
    return false;
  }
  markCombat(now, duration = 5000) { this.inCombatUntil = Math.max(this.inCombatUntil, Number(now) + duration); }
  isInCombat(now) { return Number(now) < this.inCombatUntil; }

  takeDamage(amount = 1, now = 0, penetration = 0) {
    if (!this.alive) return { applied: 0, health: this.health, dead: true };
    if (Number(now) < this.invulnerableUntil) return { applied: 0, health: this.health, dead: false, invulnerable: true };
    const applied = calculateDamageAfterDefense(amount, this.stats.defense, penetration);
    if (!applied) return { applied: 0, health: this.health, dead: false };
    this.markCombat(now);
    this.health = Math.max(0, this.health - applied);
    if (!this.health) { this.alive = false; this.moving = false; this.lifeToken += 1; }
    return { applied, health: this.health, dead: !this.alive };
  }

  restoreHealth(amount = this.maxHealth) {
    if (!this.alive) return this.health;
    this.health = Math.min(this.maxHealth, this.health + safe(amount));
    return this.health;
  }
  restoreEnergy(amount = this.maxEnergy) {
    this.energy = Math.min(this.maxEnergy, this.energy + safe(amount));
    return this.energy;
  }
  spendEnergy(amount = 0) {
    amount = safe(amount);
    if (this.energy < amount) return false;
    this.energy -= amount;
    return true;
  }
  getAttackDamage(defense = 0) {
    return calculateDamageAfterDefense(this.stats.attack, defense, this.stats.penetration);
  }

  allocateStat(attribute) {
    if (!ATTRIBUTE_KEYS.includes(attribute) || this.statPoints < 1) return false;
    const previousStats = { ...this.stats };
    this.attributes[attribute] += 1;
    this.statPoints -= 1;
    this.setWaifuPassiveModifiers(this.waifuPassiveModifiers);
    this.health = Math.min(this.maxHealth, this.health + Math.max(0, this.stats.maxHealth - previousStats.maxHealth));
    this.energy = Math.min(this.maxEnergy, this.energy + Math.max(0, this.stats.maxEnergy - previousStats.maxEnergy));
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
      attributes: { ...this.attributes }, health: this.health, energy: this.energy
    };
  }
}

export { DERIVED_STAT_LABELS };
