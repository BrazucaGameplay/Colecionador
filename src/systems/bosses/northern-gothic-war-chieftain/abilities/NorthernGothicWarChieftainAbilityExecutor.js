export class NorthernGothicWarChieftainAbilityExecutor {
  constructor({ entity, selectTargets, applyDamage, onAbilityStart = () => {}, onAbilityEnd = () => {} }) {
    if (!entity || typeof selectTargets !== 'function' || typeof applyDamage !== 'function') {
      throw new TypeError('Entidade, seletor de alvos e aplicador de dano são obrigatórios.');
    }
    Object.assign(this, { entity, selectTargets, applyDamage, onAbilityStart, onAbilityEnd });
    this.active = new Map();
    this.destroyed = false;
  }

  execute(ability, startedAt) {
    if (this.destroyed || !this.entity.alive) return false;
    const targets = this.selectTargets({ ability, boss: this.entity }) ?? [];
    if (!Array.isArray(targets)) throw new TypeError('selectTargets deve retornar uma lista.');
    if (ability.target !== 'self' && targets.length === 0) {
      return false;
    }
    this.onAbilityStart({ ability, boss: this.entity, targets, startedAt, durationMs: 1000 });
    if (ability.shieldHealthMultiplier) {
      const shield = Math.round(this.entity.stats.maxHealth * ability.shieldHealthMultiplier);
      this.entity.grantShield(shield);
    }
    if (ability.damageMultiplier) {
      const damage = Math.max(1, Math.round(this.entity.stats.attack * ability.damageMultiplier));
      for (const target of targets) this.applyDamage(target, damage, { source: this.entity, ability });
    }
    this.active.set(ability.id, startedAt + 1000);
    return true;
  }

  update(now) {
    for (const [id, endAt] of this.active) {
      if (now >= endAt) {
        this.active.delete(id);
        this.onAbilityEnd({ abilityId: id, boss: this.entity });
      }
    }
  }

  destroy() {
    this.destroyed = true;
    this.active.clear();
    this.entity = this.selectTargets = this.applyDamage = this.onAbilityStart = this.onAbilityEnd = null;
  }
}
