import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

const PROJECTILE_RADIUS = 16;
const PROJECTILE_SCALE = 1.6;
const PLAYER_COLLISION_RADIUS = 10;
const PROJECTILE_DEPTH = 1205;

export default class BossAbilitySystem {
  constructor(scene, { manager, player, movement, effectRuntime = null } = {}) {
    if (!scene || !manager || !player || !movement) throw new TypeError('BossAbilitySystem exige cena, BossManager, jogador e movimento.');
    this.scene = scene; this.manager = manager; this.player = player; this.movement = movement; this.effectRuntime = effectRuntime;
    this.states = new Map(); this.destroyed = false;
  }
  update(now, delta = 1000 / 60) {
    if (this.destroyed) return;
    if (!this.player?.alive) { this.cancelProjectiles(); return; }
    for (const entry of this.manager.entries.values()) {
      const boss = entry.entity;
      if (!boss.alive) continue;
      const basicAttack = boss.definition.basicAttack;
      if (basicAttack?.kind === 'green-orb' && this.player?.alive) this.updateGreenOrb(entry, basicAttack, now);
      if (basicAttack?.kind === 'eye-laser' && this.player?.alive) this.updateEyeLaser(entry, basicAttack, now);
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
      if (!boss) {
        state.telegraph?.destroy(); state.telegraph = null;
        this.destroyProjectile(state);
        this.destroyChargingOrb(state);
        this.destroyBeam(state);
        if (!state.areaActive) this.states.delete(id);
      } else if (!boss.alive) {
        state.telegraph?.destroy(); state.telegraph = null;
        this.destroyProjectile(state);
        this.destroyChargingOrb(state);
        this.destroyBeam(state);
        state.castUntil = 0; boss.isCasting = false;
      }
    }
    this.updateProjectiles(now, delta);
  }
  updateEyeLaser(entry, ability, now) {
    const boss = entry.entity;
    let state = this.states.get(boss.id);
    if (!state) { state = { eyeLaserCooldownUntil: 0, beam: null }; this.states.set(boss.id, state); }
    if (boss.isStunned?.(now) || now < state.eyeLaserCooldownUntil) return;
    const dx = this.player.x - boss.x, dy = this.player.y - boss.y;
    const range = Number.isFinite(ability.range) ? Math.max(0, ability.range)
      : Math.max(0, Number(boss.definition.attackRangeMeters) || 0) * WORLD_UNITS_PER_METER;
    if (dx * dx + dy * dy > range * range) return;
    state.eyeLaserCooldownUntil = now + Math.max(1, Number(ability.cooldownMs) || 3000);

    const spriteHeight = Number(entry.renderer?.sprite?.displayHeight) || 128;
    const startX = boss.x, startY = boss.y - Math.max(48, spriteHeight * 0.55);
    const beam = this.scene.add.graphics();
    for (const [width, color, alpha] of [[72, 0x7e22ce, 0.38], [32, 0xa855f7, 0.96], [10, 0xf3e8ff, 1]]) {
      beam.lineStyle(width, color, alpha).beginPath().moveTo(startX, startY).lineTo(this.player.x, this.player.y).strokePath();
    }
    if (this.scene.depthManager?.apply) this.scene.depthManager.apply(beam, Math.max(startY, this.player.y), 'foreground');
    else beam.setDepth(PROJECTILE_DEPTH);
    this.destroyBeam(state);
    state.beam = beam;
    const removeBeam = () => { if (state.beam === beam) state.beam = null; beam.destroy(); };
    if (this.scene.tweens?.add) {
      this.scene.tweens.add({ targets: beam, alpha: 0, duration: 360, ease: 'Cubic.easeOut', onComplete: removeBeam });
    } else if (this.scene.time?.delayedCall) {
      state.beamTimer = this.scene.time.delayedCall(360, removeBeam);
    } else removeBeam();

    boss.setFacing?.(dx, dy);
    this.effectRuntime?.applyDamage({
      source: boss, target: this.player, amount: Math.max(1, Number(boss.stats?.attack) || 1),
      penetration: boss.stats?.penetration || 0, now, damageType: 'basic-attack',
      apply: (amount, penetration) => this.player.takeDamage(amount, now, penetration)
    });
    this.player.markCombat?.(now);
  }

  updateGreenOrb(entry, ability, now) {
    const boss = entry.entity;
    let state = this.states.get(boss.id);
    if (!state) {
      state = { cooldownUntil: 0, castUntil: 0, castX: 0, castY: 0, telegraph: null, swampCooldownUntil: 0, areaSprite: null, areaTimer: null };
      this.states.set(boss.id, state);
    }
    if (boss.isStunned?.(now)) {
      this.destroyChargingOrb(state);
      state.castUntil = 0; boss.isCasting = false;
      return;
    }
    if (state.castUntil > 0) {
      boss.setMoving(false);
      this.animateChargingOrb(state, now);
      if (now < state.castUntil) return;
      state.castUntil = 0; boss.isCasting = false;
      if (!this.player?.alive || !state.orb) {
        this.destroyChargingOrb(state);
        return;
      }
      const speed = Math.max(1, Number(ability.projectileSpeed) || 700);
      const maxFlightMs = Math.max(3000, (Math.max(1, Number(ability.range) || 1500) / speed) * 2500);
      state.orb.setScale(PROJECTILE_SCALE);
      state.projectile = {
        sprite: state.orb,
        scale: PROJECTILE_SCALE,
        x: state.orbX,
        y: state.orbY,
        startedAt: now,
        maxFlightMs,
        speed,
        source: boss,
        playerLifeToken: this.player.lifeToken
      };
      state.orb = null;
      return;
    }
    if (state.projectile || now < state.cooldownUntil) return;
    const dx = this.player.x - boss.x, dy = this.player.y - boss.y;
    if (dx * dx + dy * dy > ability.range * ability.range) return;
    const interval = 1000 / Math.max(0.1, Number(boss.effectiveAttackSpeed ?? boss.stats?.attackSpeed) || 1);
    state.cooldownUntil = now + interval;
    state.castUntil = now + Math.max(0, Number(ability.chargeMs) || 850);
    boss.setFacing?.(dx, dy); boss.isCasting = true; boss.setMoving(false);
    this.movement.unregisterActor(boss.id);
    entry.renderer?.play?.('attack', now, this.player);
    const spriteHeight = Number(entry.renderer?.sprite?.displayHeight) || 0;
    state.orbX = boss.x;
    state.orbY = boss.y - Math.max(180, spriteHeight * 0.78);
    state.orb = this.createEnergyOrb(state.orbX, state.orbY);
    if (this.scene.depthManager?.apply) {
      this.scene.depthManager.apply(state.orb, boss.y, 'foreground');
    } else {
      state.orb.setDepth((Number(entry.renderer?.sprite?.depth) || 0) + 1);
    }
  }
  createEnergyOrb(x, y) {
    const orb = this.scene.add.container(x, y).setDepth(PROJECTILE_DEPTH);
    const outer = this.scene.add.circle(0, 0, 27, 0x1c7b35, 0.48).setStrokeStyle(5, 0x8cff74, 0.95);
    const middle = this.scene.add.circle(0, 0, 19, 0x42dc55, 0.9).setStrokeStyle(3, 0xc8ff9c, 1);
    const core = this.scene.add.circle(0, 0, 10, 0xe2ffd0, 1);
    orb.add([outer, middle, core]);
    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI * 2 * i) / 6;
      const particle = this.scene.add.circle(Math.cos(angle) * 34, Math.sin(angle) * 34, i % 2 ? 4 : 5, 0xbaff91, 0.95);
      orb.add(particle);
    }
    return orb;
  }
  animateChargingOrb(state, now) {
    if (!state.orb?.active) return;
    state.orb.setRotation(now * 0.0025);
    const pulse = 1 + Math.sin(now * 0.014) * 0.1;
    state.orb.setScale(PROJECTILE_SCALE * pulse);
    state.orb.setAlpha(0.88 + Math.sin(now * 0.02) * 0.12);
  }
  updateProjectiles(now, delta) {
    const seconds = Math.min(100, Math.max(0, Number(delta) || 0)) / 1000;
    if (!seconds || !this.player?.alive) return;
    for (const state of this.states.values()) {
      const projectile = state.projectile;
      if (!projectile) continue;
      if (now - projectile.startedAt >= projectile.maxFlightMs ||
          this.player.lifeToken !== projectile.playerLifeToken ||
          !projectile.source?.alive) {
        this.destroyProjectile(state);
        continue;
      }
      const dx = this.player.x - projectile.x;
      const dy = this.player.y - projectile.y;
      const distance = Math.hypot(dx, dy);
      const hitRadius = PROJECTILE_RADIUS * PROJECTILE_SCALE + PLAYER_COLLISION_RADIUS;
      if (distance <= hitRadius + projectile.speed * seconds) {
        projectile.x = this.player.x;
        projectile.y = this.player.y;
        projectile.sprite?.setPosition(projectile.x, projectile.y);
        this.impactEnergyOrb(projectile.x, projectile.y);
        this.effectRuntime?.applyDamage({
          source: projectile.source,
          target: this.player,
          amount: Math.max(1, Number(projectile.source.stats?.attack) || 1),
          penetration: projectile.source.stats?.penetration || 0,
          now,
          damageType: 'basic-attack',
          apply: (amount, penetration) => this.player.takeDamage(amount, now, penetration)
        });
        this.destroyProjectile(state);
        continue;
      }
      if (distance > 0.0001) {
        const travel = Math.min(distance, projectile.speed * seconds);
        projectile.x += (dx / distance) * travel;
        projectile.y += (dy / distance) * travel;
      }
      projectile.sprite?.setPosition(projectile.x, projectile.y);
      if (this.scene.depthManager?.apply) {
        this.scene.depthManager.apply(projectile.sprite, projectile.y, 'foreground');
      }
      projectile.sprite?.setRotation(now * 0.004);
      const pulse = 1 + Math.sin(now * 0.016) * 0.12;
      projectile.sprite?.setScale(projectile.scale * pulse);
    }
  }
  impactEnergyOrb(x, y) {
    const impact = this.scene?.add?.circle(x, y, 18, 0x9cff78, 0.85);
    if (!impact) return;
    impact.setStrokeStyle(4, 0xe0ffd0, 1).setDepth(PROJECTILE_DEPTH + 1);
    if (this.scene?.tweens?.add) {
      this.scene.tweens.add({
        targets: impact, scale: 2.2, alpha: 0, duration: 180, ease: 'Cubic.easeOut',
        onComplete: () => impact.destroy()
      });
    } else impact.destroy();
  }
  cancelProjectiles() {
    for (const state of this.states.values()) {
      this.destroyChargingOrb(state);
      this.destroyProjectile(state);
      this.destroyBeam(state);
      state.castUntil = 0;
    }
  }
  destroyBeam(state) {
    state?.beamTimer?.remove?.(false);
    if (state) state.beamTimer = null;
    state?.beam?.destroy();
    if (state) state.beam = null;
  }
  destroyChargingOrb(state) {
    if (!state?.orb) return;
    state.orb.destroy();
    state.orb = null;
  }
  destroyProjectile(state) {
    if (!state?.projectile) return;
    state.projectile.sprite?.destroy();
    state.projectile = null;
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
      state.telegraph?.destroy();
      this.destroyChargingOrb(state);
      this.destroyProjectile(state);
      this.destroyBeam(state);
      state.areaSprite?.destroy(); state.areaTimer?.remove?.(false);
      this.clearRootVinesSlow(state);
    }
    this.states.clear(); this.scene = null; this.manager = null; this.player = null; this.movement = null; this.effectRuntime = null;
  }
}
