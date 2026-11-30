import {
  PLAYER_ATTACK_RANGE_WORLD_UNITS,
  MONSTER_PURSUIT_DISTANCE_WORLD_UNITS
} from '../../core/config/index.js';

export default class CombatSystem {
  constructor({ player, movement, getTargets, onAttack = () => {},
    attackRange = PLAYER_ATTACK_RANGE_WORLD_UNITS,
    detectionRange = MONSTER_PURSUIT_DISTANCE_WORLD_UNITS, retargetIntervalMs = 250 } = {}) {
    if (!player || !movement || typeof getTargets !== 'function') {
      throw new TypeError('CombatSystem exige jogador, movimento e consulta de alvos.');
    }
    this.player = player;
    this.movement = movement;
    this.getTargets = getTargets;
    this.onAttack = onAttack;
    this.attackRange = Math.max(0, attackRange);
    this.detectionRange = Math.max(this.attackRange, detectionRange);
    this.retargetIntervalMs = Math.max(50, retargetIntervalMs);
    this.nextAttackAt = 0;
    this.nextRetargetAt = 0;
    this.nextPathAt = 0;
    // A* é síncrono: não recalcular a rota a cada atualização de seleção do alvo.
    this.pathRefreshIntervalMs = 750;
    this.targetPathRefreshDistance = 48;
    this.lastPathTargetX = null;
    this.lastPathTargetY = null;
    this.target = null;
    this.targetId = null;
    this.targets = [];
    this.destroyed = false;
  }
  selectTarget() {
    let selected = null;
    let selectedDistanceSquared = this.detectionRange * this.detectionRange;
    for (const target of this.targets) {
      if (!target?.alive) continue;
      const dx = target.x - this.player.x;
      const dy = target.y - this.player.y;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared <= selectedDistanceSquared) { selected = target; selectedDistanceSquared = distanceSquared; }
    }
    return selected;
  }
  refreshTarget(now) {
    const previousTargetId = this.targetId;
    this.targets = this.getTargets() || [];
    this.target = this.selectTarget();
    this.targetId = this.target?.id ?? null;
    this.nextRetargetAt = now + this.retargetIntervalMs;
    if (this.targetId !== previousTargetId) {
      this.nextPathAt = now;
      this.lastPathTargetX = null;
      this.lastPathTargetY = null;
    }
  }
  update(now) {
    if (this.destroyed || !this.player.alive) {
      this.target = null; this.targetId = null; this.movement.stopAutomaticMovement(); return;
    }
    if (this.movement.hasManualDestination) {
      this.target = null; this.targetId = null; this.movement.stopAutomaticMovement(); return;
    }
    if ((this.target && !this.target.alive) || now >= this.nextRetargetAt) this.refreshTarget(now);
    const target = this.target;
    if (!target) { this.movement.stopAutomaticMovement(); this.player.setMoving(false); return; }
    const dx = target.x - this.player.x, dy = target.y - this.player.y;
    const distanceSquared = dx * dx + dy * dy;
    this.player.setFacing(dx, dy);
    if (distanceSquared > this.attackRange * this.attackRange) {
      const targetMoved = this.lastPathTargetX === null ||
        Math.hypot(target.x - this.lastPathTargetX, target.y - this.lastPathTargetY) >= this.targetPathRefreshDistance;
      const routeMissing = !this.movement.destination;
      if (now >= this.nextPathAt && (routeMissing || targetMoved)) {
        this.movement.setAutomaticDestination(target.x, target.y);
        this.lastPathTargetX = target.x;
        this.lastPathTargetY = target.y;
        this.nextPathAt = now + this.pathRefreshIntervalMs;
      }
      return;
    }
    this.movement.stopAutomaticMovement(); this.player.setMoving(false); this.nextPathAt = now;
    if (now < this.nextAttackAt) return;
    const configuredAps = Number(this.player.stats?.attackSpeed);
    const aps = Math.max(0.1, Number.isFinite(configuredAps) ? configuredAps : 1);
    const attackIntervalMs = 1000 / aps;
    this.nextAttackAt = now + attackIntervalMs;
    this.player.markCombat(now);
    const baseAttack = Number.isFinite(Number(this.player.stats?.attack))
      ? Math.max(1, Math.floor(this.player.stats.attack))
      : this.player.getAttackDamage(target.defense);
    this.onAttack(target, baseAttack, now, this.player.stats.penetration, attackIntervalMs);
  }
  destroy() {
    this.destroyed = true; this.movement?.stopAutomaticMovement();
    this.player = null; this.movement = null; this.getTargets = null; this.onAttack = null;
    this.target = null; this.targets = []; this.targetId = null;
  }
}
