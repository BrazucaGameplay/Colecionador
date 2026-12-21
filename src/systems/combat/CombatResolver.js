import { PLAYER_ATTACK_RANGE_WORLD_UNITS, WORLD_UNITS_PER_METER } from '../../core/config/index.js';

export default class CombatResolver {
  constructor({ player, getTargets, getAttackers, onPlayerAttack = () => {}, onPlayerAbility = () => false, getPlayerAttackModifier = () => null, eventPipeline = null, attackRange = PLAYER_ATTACK_RANGE_WORLD_UNITS } = {}) {
    this.player = player; this.getTargets = getTargets; this.getAttackers = getAttackers; this.onPlayerAttack = onPlayerAttack; this.onPlayerAbility = onPlayerAbility; this.getPlayerAttackModifier = getPlayerAttackModifier; this.eventPipeline = eventPipeline;
    this.attackRange = attackRange;
    this.attackRangeSquared = attackRange * attackRange; this.nextPlayerAttackAt = 0; this.lastPlayerAttackInterval = 0; this.destroyed = false;
  }
  update(now) {
    if (this.destroyed || !this.player?.alive) return;
    let target = null;
    for (const candidate of this.getTargets?.() || []) {
      if (candidate?.id === this.targetId) { target = candidate; break; }
    }
    if (target?.alive && !this.player.isStunned?.(now)) {
      // Habilidades equipadas têm prioridade sobre o autoataque básico.
      const abilityUsed = this.onPlayerAbility(target, now) === true;
      if (abilityUsed) this.player.markCombat(now);
      const dx = target.x - this.player.x, dy = target.y - this.player.y;
      const attackModifier = this.getPlayerAttackModifier?.(now) || null;
      const effectiveRange = this.attackRange +
        Math.max(0, Number(attackModifier?.rangeBonusMeters) || 0) * WORLD_UNITS_PER_METER;
      if (!abilityUsed && dx * dx + dy * dy <= effectiveRange * effectiveRange && now >= this.nextPlayerAttackAt) {
        const aps = Math.max(0.1, Number(this.player.stats?.attackSpeed) || 1);
        const interval = 1000 / aps; this.lastPlayerAttackInterval = interval; this.nextPlayerAttackAt = now + interval;
        this.player.markCombat(now);
        const damage = Math.max(1, Number(this.player.stats?.attack) || 1);
        this.onPlayerAttack(target, damage, now, this.player.stats?.penetration || 0, interval, attackModifier);
      }
    }
    for (const entry of this.getAttackers?.() || []) {
      const monster = entry?.entity;
      if (!monster?.alive || monster.isCasting || monster.isStunned?.(now) || entry.mode !== 'combat' || monster.definition?.basicAttack?.kind === 'green-orb' || monster.definition?.behavior?.kind === 'stationary') continue;
      const dx = this.player.x - monster.x, dy = this.player.y - monster.y;
      const monsterRange = Number.isFinite(monster.definition?.attackRangeMeters)
        ? Math.max(0, monster.definition.attackRangeMeters) * WORLD_UNITS_PER_METER
        : this.attackRangeSquared ** 0.5;
      const attackAnimationLocked = entry.renderer?.currentState === 'attack' && now < entry.renderer.actionUntil;
      if (!attackAnimationLocked) monster.setFacing?.(dx, dy);
      if (dx * dx + dy * dy > monsterRange * monsterRange || now < (monster.nextMonsterAttackAt || 0)) continue;
      const interval = 1000 / Math.max(0.1, Number(monster.effectiveAttackSpeed ?? monster.stats?.attackSpeed) || 1);
      monster.nextMonsterAttackAt = now + interval;
      monster.markCombat(now);
      if (monster.speciesId === 'goblin-xama') {
        const launched = entry.renderer?.play?.('attack', now, this.player, null, impactNow => {
          this.applyMonsterDamage(monster, impactNow);
        });
        if (!launched) this.applyMonsterDamage(monster, now);
        continue;
      }
      this.applyMonsterDamage(monster, now);
      if (!this.player?.alive) break;
      entry.renderer?.play?.('attack', now, this.player);
    }
  }
  applyMonsterDamage(monster, now) {
    if (!monster?.alive || !this.player?.alive) return { applied: 0, dead: false };
    const amount = Math.max(1, Number(monster.stats?.attack) || 1);
    const penetration = monster.stats?.penetration || 0;
    const apply = (value, defensePenetration) => this.player.takeDamage(value, now, defensePenetration);
    const result = this.eventPipeline
      ? this.eventPipeline.applyDamage({ source: monster, target: this.player, amount, penetration, now, apply })
      : apply(amount, penetration);
    if (this.player?.alive) this.player.markCombat(now);
    return result;
  }
  getPlayerAttackCooldown(now = 0) {
    const remainingMs = Math.max(0, this.nextPlayerAttackAt - now);
    const durationMs = this.lastPlayerAttackInterval;
    return { remainingMs, durationMs, progress: durationMs > 0 ? 1 - remainingMs / durationMs : 1, ready: remainingMs <= 0 };
  }
  setTarget(id) { this.targetId = id; }
  destroy() { this.destroyed = true; this.player = null; this.getTargets = null; this.getAttackers = null; this.onPlayerAttack = null; this.onPlayerAbility = null; this.getPlayerAttackModifier = null; this.eventPipeline = null; }
}
