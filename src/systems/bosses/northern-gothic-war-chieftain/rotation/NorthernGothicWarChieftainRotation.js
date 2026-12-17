import { NORTHERN_GOTHIC_WAR_CHIEFTAIN as DEFINITION } from '../definition.js';

export class NorthernGothicWarChieftainRotation {
  constructor({ entity, executeAbility, onRotationError = () => {} }) {
    if (!entity || typeof executeAbility !== 'function') throw new TypeError('Entidade e executor são obrigatórios.');
    Object.assign(this, { entity, executeAbility, onRotationError });
    this.elapsedMs = 0; this.nextStepAt = 0; this.sequenceIndex = 0; this.destroyed = false; this.started = false;
  }
  start() { if (this.destroyed || this.started || !this.entity?.alive) return; this.started = true; this.#activate(0); }
  update(deltaMs, { paused = false } = {}) {
    if (this.destroyed || !this.started || paused || !this.entity?.alive || !Number.isFinite(deltaMs) || deltaMs < 0) return;
    this.elapsedMs += deltaMs;
    const seconds = deltaMs / 1000;
    this.entity.energy = Math.min(this.entity.stats.maxEnergy, this.entity.energy + this.entity.stats.energyRegen * seconds);
    this.entity.health = Math.min(this.entity.stats.maxHealth, this.entity.health + this.entity.stats.healthRegen * seconds);
    while (this.elapsedMs >= this.nextStepAt && this.entity.alive) this.#activate(this.nextStepAt);
  }
  #activate(at) {
    const abilities = DEFINITION.abilities;
    let selectedIndex = -1;
    for (let offset = 0; offset < abilities.length; offset += 1) {
      const index = (this.sequenceIndex + offset) % abilities.length;
      const ability = abilities[index];
      if (at >= (this.entity.cooldowns.get(ability.id) ?? 0) && this.entity.energy >= DEFINITION.abilityCost) { selectedIndex = index; break; }
    }
    if (selectedIndex < 0) {
      this.onRotationError({ reason: 'no-ability-ready', at });
      this.nextStepAt = at + 1000;
      return;
    }
    const ability = abilities[selectedIndex];
    let executed = false;
    try { executed = this.executeAbility(ability, at) === true; }
    catch (error) { this.onRotationError({ ability, reason: 'execution', at, error }); }
    if (executed) {
      this.entity.energy -= DEFINITION.abilityCost;
      this.entity.cooldowns.set(ability.id, at + DEFINITION.abilityCooldownMs);
    }
    this.sequenceIndex = (selectedIndex + 1) % abilities.length;
    this.nextStepAt = at + 1000;
  }
  destroy() { this.destroyed = true; this.entity = this.executeAbility = this.onRotationError = null; }
}
