/**
 * Estado lógico puro de um monstro. Não importa Phaser, física, input ou arte.
 */
import { calculateDamageAfterDefense } from './combat-damage.js';
export default class Monster {
  constructor({ id, speciesId, x, y, definition, spawnZoneId, level = 1, stats = null, experienceReward = null }) {
    if (!id || !speciesId || !definition) {
      throw new TypeError('Monster exige id, speciesId e definition.');
    }
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      throw new TypeError('A posição inicial do monstro precisa ser numérica.');
    }

    this.id = id;
    this.speciesId = speciesId;
    this.definition = definition;
    this.spawnZoneId = spawnZoneId;
    this.x = x;
    this.y = y;
    // Mesmo contrato de atributos do Player, mas com estado próprio e valores-base 1.
    this.level = Math.max(1, Math.floor(Number(level) || 1));
    this.experienceReward = Math.max(0, Math.floor(Number(experienceReward ?? (Number(definition.experience) || 0) * this.level) || 0));
    const configuredStats = stats && typeof stats === 'object'
      ? stats
      : definition.stats && typeof definition.stats === 'object' ? definition.stats : {};
    const defaultStats = {
      attack: 1, defense: 1, penetration: 1, attackSpeed: 1,
      movementSpeed: 1, maxHealth: 1, maxEnergy: 1,
      healthRegen: 1, energyRegen: 1, tenacity: 0
    };
    this.stats = Object.freeze(Object.fromEntries(
      Object.entries(defaultStats).map(([key, fallback]) => {
        const value = Number(configuredStats[key]);
        return [key, Number.isFinite(value) ? Math.max(0, value) : fallback];
      })
    ));
    this.maxHealth = this.stats.maxHealth;
    this.health = this.maxHealth;
    this.maxEnergy = this.stats.maxEnergy;
    this.energy = this.maxEnergy;
    this.inCombatUntil = 0;
    this.stunnedUntil = 0;
    this.nextMonsterAttackAt = 0;
    this.speed = Math.max(0, Number(definition.speed) || 0) * this.stats.movementSpeed;
    this.defense = this.stats.defense;
    this.moving = false;
    this.facing = { x: 0, y: 1 };
    this.state = 'alive';
    this.isBoss = definition.category === 'boss';
    this.isCasting = false;
  }

  get effectiveAttackSpeed() {
    const enrage = this.definition.enrage;
    const enraged = this.isBoss && enrage && this.health / Math.max(1, this.maxHealth) < enrage.healthThreshold;
    return this.stats.attackSpeed * (enraged ? enrage.attackSpeedMultiplier : 1);
  }

  get alive() {
    return this.state === 'alive';
  }

  get dead() {
    return this.state === 'dead';
  }

  setPosition(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    this.x = x;
    this.y = y;
    return true;
  }

  setFacing(x, y) {
    const length = Math.hypot(x, y);
    if (length <= 0.0001) return;
    this.facing = { x: x / length, y: y / length };
  }

  setMoving(moving) {
    this.moving = this.alive && Boolean(moving);
  }

  applyStun(now = 0, durationMs = 0) {
    if (!this.alive) return false;
    this.stunnedUntil = Math.max(this.stunnedUntil, Number(now) + Math.max(0, Number(durationMs) || 0));
    this.setMoving(false);
    return true;
  }

  isStunned(now = 0) {
    return this.alive && Number(now) < this.stunnedUntil;
  }

  isRooted(now = 0) {
    if (!this.alive || !this.statusEffects) return false;
    for (const status of this.statusEffects.values()) {
      if (status.id === 'rooted' && Number(now) < Number(status.endsAt)) return true;
    }
    return false;
  }

  markCombat(now, duration = 5000) {
    this.inCombatUntil = Math.max(this.inCombatUntil, Number(now) + duration);
  }

  isInCombat(now) {
    return Number(now) < this.inCombatUntil;
  }

  restoreHealth(amount = this.maxHealth) {
    this.health = Math.min(this.maxHealth, this.health + Math.max(0, Number(amount) || 0));
    if (this.health > 0) this.state = 'alive';
    return this.health;
  }

  restoreEnergy(amount = this.maxEnergy) {
    this.energy = Math.min(this.maxEnergy, this.energy + Math.max(0, Number(amount) || 0));
    return this.energy;
  }

  spendEnergy(amount = 0) {
    const cost = Math.max(0, Number(amount) || 0);
    if (this.energy < cost) return false;
    this.energy -= cost;
    return true;
  }

  update(delta = 16.67, now = 0) {
    if (!this.alive) return;
    const seconds = Math.min(Math.max(Number(delta) || 0, 0), 100) / 1000;
    if (!seconds) return;
    if (!this.isInCombat(now)) {
      this.health = Math.min(this.maxHealth, this.health + this.stats.healthRegen * seconds);
    }
    this.energy = Math.min(this.maxEnergy, this.energy + this.stats.energyRegen * seconds);
  }

  takeDamage(amount = 1, penetration = 0, now = 0) {
    if (!this.alive) return { applied: 0, health: this.health, dead: this.dead };

    const applied = calculateDamageAfterDefense(amount, this.defense, penetration);
    if (applied <= 0) return { applied: 0, health: this.health, dead: false };

    this.markCombat(now);
    this.health = Math.max(0, this.health - applied);
    if (this.health === 0) {
      this.state = 'dead';
      this.moving = false;
    }
    return { applied, health: this.health, dead: this.dead };
  }

  restore() {
    this.health = this.maxHealth;
    this.energy = this.maxEnergy;
    this.inCombatUntil = 0;
    this.stunnedUntil = 0;
    this.state = 'alive';
    this.isCasting = false;
    this.moving = false;
    this.facing = { x: 0, y: 1 };
  }
}
