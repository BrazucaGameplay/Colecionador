import {
  PLAYER_ATTACK_RANGE_WORLD_UNITS,
  PLAYER_COMBAT_DETECTION_DISTANCE_WORLD_UNITS,
  WORLD_UNITS_PER_METER
} from '../../core/config/index.js';

export default class CombatDirector {
  constructor({
    player, movement, intents, getTargets,
    getPlayerAttackModifier = () => null,
    attackRange = PLAYER_ATTACK_RANGE_WORLD_UNITS,
    detectionRange = PLAYER_COMBAT_DETECTION_DISTANCE_WORLD_UNITS
  } = {}) {
    if (!player || !movement || !intents || typeof getTargets !== 'function') {
      throw new TypeError('CombatDirector exige jogador, movimento, intenções e alvos.');
    }
    this.player = player;
    this.movement = movement;
    this.intents = intents;
    this.getTargets = getTargets;
    this.getPlayerAttackModifier = getPlayerAttackModifier;
    this.attackRange = attackRange;
    this.detectionRange = detectionRange;
    this.target = null;
    this.targetId = null;
    this.nextSelectionAt = 0;
    this.selectionInterval = 250;
    this.unreachable = new Map();
  }

  getEffectiveAttackRange(now) {
    const modifier = this.getPlayerAttackModifier?.(now) || null;
    const bonusMeters = Math.max(0, Number(modifier?.rangeBonusMeters) || 0);
    return this.attackRange + bonusMeters * WORLD_UNITS_PER_METER;
  }

  selectTarget(now) {
    let chosen = null, best = this.detectionRange * this.detectionRange;
    for (const target of this.getTargets() || []) {
      if (!target?.alive) continue;
      const blockedUntil = this.unreachable.get(target.id) || 0;
      if (blockedUntil > now) continue;
      if (blockedUntil) this.unreachable.delete(target.id);
      const dx = target.x - this.player.x, dy = target.y - this.player.y, distance = dx * dx + dy * dy;
      if (distance <= best) { chosen = target; best = distance; }
    }
    return chosen;
  }

  update(now) {
    if (!this.player.alive || this.movement.hasManualDestination) {
      this.target = null;
      this.targetId = null;
      if (!this.movement.hasManualDestination) this.intents.clear('player');
      return;
    }
    if (!this.target?.alive || now >= this.nextSelectionAt) {
      const previousId = this.targetId;
      this.target = this.selectTarget(now);
      this.targetId = this.target?.id ?? null;
      this.nextSelectionAt = now + this.selectionInterval;
      if (this.targetId !== previousId) this.movement.resetIntent('player');
    }
    if (!this.target) { this.intents.clear('player'); return; }

    const dx = this.target.x - this.player.x, dy = this.target.y - this.player.y;
    const distance = Math.hypot(dx, dy);
    this.player.setFacing(dx, dy);

    // O movimento usa exatamente o mesmo alcance efetivo consultado pelo CombatResolver.
    if (distance <= this.getEffectiveAttackRange(now)) {
      this.movement.resetIntent('player');
      return;
    }
    if (this.movement.hasFailedIntent?.('player')) {
      this.markUnreachable(this.target.id, now);
      this.target = null;
      this.targetId = null;
      this.movement.resetIntent('player');
      this.nextSelectionAt = now;
      return;
    }
    this.intents.submit('player', {
      kind: 'pursuit', x: this.target.x, y: this.target.y, priority: 50, maxNodes: 12000
    });
  }

  markUnreachable(targetId, now, duration = 5000) {
    this.unreachable.set(targetId, now + duration);
  }

  destroy() {
    this.target = null;
    this.targetId = null;
    this.unreachable.clear();
    this.player = null;
    this.movement = null;
    this.intents = null;
    this.getTargets = null;
    this.getPlayerAttackModifier = null;
  }
}
