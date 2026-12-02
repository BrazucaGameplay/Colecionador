export default class BossAbilitySystem {
  constructor(scene, { manager, player, movement, effectRuntime = null } = {}) {
    if (!scene || !manager || !player || !movement) throw new TypeError('BossAbilitySystem exige cena, BossManager, jogador e movimento.');
    this.scene = scene; this.manager = manager; this.player = player; this.movement = movement; this.effectRuntime = effectRuntime;
    this.states = new Map(); this.destroyed = false;
  }
  update(now) {
    if (this.destroyed || !this.player?.alive) return;
    for (const entry of this.manager.entries.values()) {
      const boss = entry.entity, ability = boss.definition.abilities?.find(item => item.id === 'seismic-stun');
      if (!boss.alive || !ability) continue;
      let state = this.states.get(boss.id);
      if (!state) { state = { cooldownUntil: 0, castUntil: 0, castX: 0, castY: 0, telegraph: null }; this.states.set(boss.id, state); }
      if (boss.isStunned?.(now)) {
        state.telegraph?.destroy();
        state.telegraph = null;
        state.castUntil = 0;
        boss.isCasting = false;
        this.movement.unregisterActor(boss.id);
        continue;
      }
      if (state.castUntil > 0) {
        boss.setPosition(state.castX, state.castY); boss.setMoving(false);
        state.telegraph?.setPosition(state.castX, state.castY);
        if (now < state.castUntil) continue;
        state.castUntil = 0; boss.isCasting = false;
        state.telegraph?.destroy(); state.telegraph = null;
        const dx = this.player.x - state.castX, dy = this.player.y - state.castY;
        if (this.player.alive && dx * dx + dy * dy <= ability.radius * ability.radius) {
          this.effectRuntime?.applyStatus(this.player, {
            id: 'stun', durationMs: ability.stunMs, now,
            metadata: { sourceAbilityId: ability.id, sourceBossId: boss.id }
          });
        }
        continue;
      }
      if (now < state.cooldownUntil) continue;
      const dx = this.player.x - boss.x, dy = this.player.y - boss.y;
      if (dx * dx + dy * dy > ability.range * ability.range) continue;
      state.castX = boss.x; state.castY = boss.y; state.castUntil = now + ability.castMs;
      state.cooldownUntil = now + ability.cooldownMs; boss.isCasting = true; boss.setMoving(false);
      this.movement.unregisterActor(boss.id);
      state.telegraph = this.scene.add.circle(state.castX, state.castY, ability.radius, 0xef4444, 0.2)
        .setStrokeStyle(4, 0xdc2626, 0.98).setDepth(1190);
    }
    for (const [id, state] of this.states) {
      const boss = this.manager.entries.get(id)?.entity;
      if (!boss) { state.telegraph?.destroy(); this.states.delete(id); }
      else if (!boss.alive) { state.telegraph?.destroy(); state.telegraph = null; state.castUntil = 0; boss.isCasting = false; }
    }
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const state of this.states.values()) state.telegraph?.destroy();
    this.states.clear(); this.scene = null; this.manager = null; this.player = null; this.movement = null; this.effectRuntime = null;
  }
}
