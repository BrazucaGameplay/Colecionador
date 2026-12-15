import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
export default class BossAbilitySystem {
  constructor(scene, { manager, player, movement, effectRuntime = null } = {}) {
    if (!scene || !manager || !player || !movement) throw new TypeError('BossAbilitySystem exige cena, BossManager, jogador e movimento.');
    this.scene = scene; this.manager = manager; this.player = player; this.movement = movement; this.effectRuntime = effectRuntime;
    this.states = new Map(); this.destroyed = false;
  }
  update(now) {
    if (this.destroyed) return;
    for (const entry of this.manager.entries.values()) {
      const boss = entry.entity;
      if (!boss.alive) continue;
      const basicAttack = boss.definition.basicAttack;
      if (basicAttack?.kind === 'green-orb' && this.player?.alive) this.updateGreenOrb(entry, basicAttack, now);
      const swampAbility = boss.definition.abilities?.find(item => item.id === 'swamp-field');
      if (swampAbility && this.player?.alive) this.updateSwampField(boss, swampAbility, now);
      const ability = boss.definition.abilities?.find(item => item.id === 'seismic-stun');
      if (!ability || !this.player?.alive) continue;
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
      if (!boss) { state.telegraph?.destroy(); state.telegraph = null; if (!state.areaActive) this.states.delete(id); }
      else if (!boss.alive) { state.telegraph?.destroy(); state.telegraph = null; state.orb?.destroy(); state.orb = null; state.castUntil = 0; boss.isCasting = false; }
    }
  }
  updateGreenOrb(entry, ability, now) {
    const boss = entry.entity;
    let state = this.states.get(boss.id);
    if (!state) {
      state = { cooldownUntil: 0, castUntil: 0, castX: 0, castY: 0, telegraph: null, swampCooldownUntil: 0, areaSprite: null, areaTimer: null };
      this.states.set(boss.id, state);
    }
    if (boss.isStunned?.(now)) {
      state.orb?.destroy(); state.orb = null;
      state.castUntil = 0; boss.isCasting = false;
      return;
    }
    if (state.castUntil > 0) {
      boss.setMoving(false);
      if (now < state.castUntil) return;
      state.castUntil = 0; boss.isCasting = false;
      state.orb?.destroy(); state.orb = null;
      if (!this.player?.alive) return;
      const startX = state.orbX ?? boss.x, startY = state.orbY ?? boss.y - 500;
      const targetX = this.player.x, targetY = this.player.y;
      const playerLifeToken = this.player.lifeToken;
      const projectile = this.scene.add.circle(startX, startY, 13, 0x55e85b, 1)
        .setStrokeStyle(3, 0xcaff9c, 1).setDepth(1205);
      const travelMs = Math.max(120, Math.hypot(targetX - startX, targetY - startY) / Math.max(1, ability.projectileSpeed) * 1000);
      this.scene.tweens.add({
        targets: projectile, x: targetX, y: targetY, duration: travelMs, ease: 'Linear',
        onComplete: () => {
          projectile.destroy();
          if (!this.player?.alive || this.player.lifeToken !== playerLifeToken) return;
          this.effectRuntime?.applyDamage({
            source: boss, target: this.player, amount: Math.max(1, Number(boss.stats?.attack) || 1),
            penetration: boss.stats?.penetration || 0, now: this.scene?.time?.now ?? now,
            damageType: 'basic-attack',
            apply: (amount, penetration) => this.player.takeDamage(amount, this.scene?.time?.now ?? now, penetration)
          });
        }
      });
      return;
    }
    if (now < state.cooldownUntil) return;
    const dx = this.player.x - boss.x, dy = this.player.y - boss.y;
    if (dx * dx + dy * dy > ability.range * ability.range) return;
    const interval = 1000 / Math.max(0.1, Number(boss.effectiveAttackSpeed ?? boss.stats?.attackSpeed) || 1);
    state.cooldownUntil = now + interval;
    state.castUntil = now + ability.chargeMs;
    boss.setFacing?.(dx, dy); boss.isCasting = true; boss.setMoving(false);
    this.movement.unregisterActor(boss.id);
    entry.renderer?.play?.('attack', now, this.player);
    const sprite = entry.renderer?.sprite;
    const spriteHeight = Number(sprite?.displayHeight) || 0;
    state.orbX = boss.x;
    state.orbY = boss.y - Math.max(500, spriteHeight * 0.92 + 110);
    const cloud = this.scene.add.container(state.orbX, state.orbY).setDepth(1205);
    const puffs = [
      [-42, -8, 48, 34, 0x1b642b, 0.72], [-25, -29, 44, 36, 0x36a943, 0.78],
      [8, -34, 46, 38, 0x70e85d, 0.72], [38, -19, 42, 34, 0x248c3c, 0.76],
      [48, 9, 48, 35, 0x43c64d, 0.68], [24, 30, 50, 36, 0x176d39, 0.76],
      [-12, 34, 46, 35, 0x56d94f, 0.72], [-43, 22, 42, 32, 0x278b3d, 0.72],
      [-5, -4, 58, 44, 0x42c94d, 0.78], [12, 1, 38, 30, 0xa5ff83, 0.72]
    ];
    for (const [x, y, width, height, color, alpha] of puffs) {
      cloud.add(this.scene.add.ellipse(x, y, width, height, color, alpha));
    }
    const wisps = [
      [-66, -22, 13, 10], [63, -34, 11, 8], [66, 26, 14, 9],
      [-58, 43, 12, 9], [2, -61, 10, 15], [28, 56, 9, 13]
    ];
    for (const [x, y, width, height] of wisps) {
      const wisp = this.scene.add.ellipse(x, y, width, height, 0xbaff91, 0.88);
      cloud.add(wisp);
      this.scene.tweens.add({
        targets: wisp, x: x * 1.28, y: y * 1.28, alpha: 0.18,
        duration: 420 + Math.abs(x + y) * 3, yoyo: true, repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    state.orb = cloud;
    this.scene.tweens.add({
      targets: cloud, angle: 360, duration: 1150, ease: 'Linear', repeat: -1
    });
    this.scene.tweens.add({
      targets: cloud, scaleX: 1.22, scaleY: 0.88,
      duration: 360, ease: 'Sine.easeInOut', yoyo: true, repeat: -1
    });
    this.scene.tweens.add({
      targets: cloud, alpha: 0.82, duration: 240,
      ease: 'Sine.easeInOut', yoyo: true, repeat: -1
    });
  }
  updateSwampField(boss, ability, now) {
    let state = this.states.get(boss.id);
    if (!state) {
      state = { cooldownUntil: 0, castUntil: 0, castX: 0, castY: 0, telegraph: null, swampCooldownUntil: 0, areaSprite: null, areaTimer: null };
      this.states.set(boss.id, state);
    }
    state.slowModifierId ||= 'boss-root-vines:' + boss.id;
    if (now < state.swampCooldownUntil) return;
    const dx = this.player.x - boss.x, dy = this.player.y - boss.y;
    if (dx * dx + dy * dy > ability.range * ability.range) return;
    state.swampCooldownUntil = now + ability.cooldownMs;
    // Captura a posição do jogador no instante da ativação; a área permanece fixa no mundo.
    const centerX = this.player.x, centerY = this.player.y;
    const animation = ability.animation;
    if (!animation?.key || !animation.animationKey || !Array.isArray(animation.frames) || !animation.frames.length) return;
    const animationKey = animation.animationKey;
    const firstFrameKey = animation.key + '-' + animation.frames[0];
    if (!this.scene.textures.exists(firstFrameKey)) return;
    if (!this.scene.anims.exists(animationKey)) {
      const frames = animation.frames.map(frame => ({ key: animation.key + '-' + frame }));
      this.scene.anims.create({
        key: animationKey, frames,
        frameRate: (animation.frameRate || 12) * ANIMATION_SPEED_MULTIPLIER,
        repeat: -1
      });
    }
    state.areaSprite?.destroy();
    state.areaTimer?.remove?.(false);
    state.areaSprite = this.scene.add.sprite(centerX, centerY, firstFrameKey)
      .setOrigin(0.5, 0.5).setDisplaySize(ability.radius * 2, ability.radius * 2).setDepth(1190).play(animationKey);
    state.areaActive = true;
    state.swampAbility = ability;
    state.areaCenterX = centerX;
    state.areaCenterY = centerY;
    state.areaEndsAt = now + ability.durationMs;
    this.updateRootVinesSlow(state, ability, now);
    state.areaTimer = this.scene.time.delayedCall(ability.durationMs, () => {
      state.areaSprite?.destroy(); state.areaSprite = null; state.areaTimer = null;
      state.areaActive = false;
      this.clearRootVinesSlow(state);
    });
    this.effectRuntime?.applyPeriodic({
      target: this.player, id: ability.id, durationMs: ability.durationMs,
      intervalMs: ability.tickIntervalMs, now,
      metadata: { sourceAbilityId: ability.id, sourceBossId: boss.id, radius: ability.radius },
      onTick: (target, _elapsedTicks, tickNow) => {
        const x = target.x - centerX, y = target.y - centerY;
        if (target.alive && x * x + y * y <= ability.radius * ability.radius) {
          this.effectRuntime?.applyDamage({
            source: boss, target, amount: Math.max(1, Number(ability.damagePerTick) || 1), penetration: boss.stats?.penetration || 0,
            now: tickNow, damageType: 'skill',
            apply: (amount, penetration) => target.takeDamage(amount, tickNow, penetration)
          });
        }
      }
    });
  }
  updateActiveAreaStatuses(now) {
    if (this.destroyed) return;
    for (const [id, state] of this.states) {
      if (state.areaActive && state.swampAbility) {
        this.updateRootVinesSlow(state, state.swampAbility, now);
      } else if (!this.manager?.entries.has(id)) {
        this.states.delete(id);
      }
    }
  }
  updateRootVinesSlow(state, ability, now) {
    if (!ability.slowMultiplier || !state.areaActive || !this.player) return;
    const statusId = 'root-vines-slow';
    const dx = this.player.x - state.areaCenterX;
    const dy = this.player.y - state.areaCenterY;
    const slowRadius = Math.max(0, Number(ability.slowRadius) || ability.radius);
    const inside = this.player.alive && dx * dx + dy * dy <= slowRadius * slowRadius;
    const statuses = this.scene.statusSystem;
    if (!inside) {
      this.clearRootVinesSlow(state);
      return;
    }
    if (!state.slowStatusActive) {
      this.player.addMovementSpeedModifier(state.slowModifierId, Number(ability.slowMultiplier));
      state.slowStatusActive = true;
    }
    if (statuses && !statuses.has(this.player, statusId)) {
      statuses.apply(this.player, statusId, {
        now,
        durationMs: Math.max(1, state.areaEndsAt - now),
        sourceId: 'boss-root-vines:' + state.slowModifierId,
        control: true,
        metadata: { speedMultiplier: Number(ability.slowMultiplier) }
      });
    }
  }
  clearRootVinesSlow(state) {
    if (!state) return;
    this.player?.removeMovementSpeedModifier?.(state.slowModifierId);
    this.scene?.statusSystem?.remove(this.player, 'root-vines-slow');
    state.slowStatusActive = false;
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const state of this.states.values()) {
      state.telegraph?.destroy(); state.orb?.destroy(); state.areaSprite?.destroy(); state.areaTimer?.remove?.(false);
      this.clearRootVinesSlow(state);
    }
    this.states.clear(); this.scene = null; this.manager = null; this.player = null; this.movement = null; this.effectRuntime = null;
  }
}
