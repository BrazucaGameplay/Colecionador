import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';

const PROJECTILE_RADIUS = 16;
const PROJECTILE_SCALE = 1.6;
const PLAYER_COLLISION_RADIUS = 10;
const PROJECTILE_DEPTH = 1205;

export default class BossAbilitySystem {
  constructor(scene, { manager, player, movement, effectRuntime = null } = {}) {
    if (!scene || !manager || !player || !movement) throw new TypeError('BossAbilitySystem exige cena, BossManager, jogador e movimento.');
    this.scene = scene; this.manager = manager; this.player = player; this.movement = movement; this.effectRuntime = effectRuntime;
    this.states = new Map(); this.laserStates = new Map(); this.laserLayer = null; this.destroyed = false;
  }
  update(now, delta = 1000 / 60) {
    if (this.destroyed) return;
    if (!this.player?.alive) { this.cancelProjectiles(); return; }
    for (const entry of this.manager.entries.values()) {
      const boss = entry.entity;
      if (!boss.alive) continue;
      const laserAttack = boss.definition.laserAttack;
      if (laserAttack && this.player?.alive) this.updateVigiaLaser(entry, laserAttack, now, delta);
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
      if (!boss) {
        state.telegraph?.destroy(); state.telegraph = null;
        this.destroyProjectile(state);
        this.destroyChargingOrb(state);
        if (!state.areaActive) this.states.delete(id);
      } else if (!boss.alive) {
        state.telegraph?.destroy(); state.telegraph = null;
        this.destroyProjectile(state);
        this.destroyChargingOrb(state);
        state.castUntil = 0; boss.isCasting = false;
      }
    }
    for (const [id, state] of this.laserStates) {
      const boss = this.manager.entries.get(id)?.entity;
      if (!boss?.alive) {
        this.destroyVigiaLaserBeam(state);
        if (!boss) this.laserStates.delete(id);
      }
    }
    this.updateProjectiles(now, delta);
  }
  updateVigiaLaser(entry, config, now, delta) {
    const boss = entry.entity;
    let state = this.laserStates.get(boss.id);
    if (!state) {
      state = { nextShotAt: 0, beam: null };
      this.laserStates.set(boss.id, state);
    }
    if (boss.isStunned?.(now)) {
      this.destroyVigiaLaserBeam(state);
      return;
    }
    if (state.beam) {
      this.updateVigiaLaserBeam(state, now, delta);
      return;
    }
    if (now < state.nextShotAt) return;
    const dx = this.player.x - boss.x, dy = this.player.y - boss.y;
    const range = Math.max(1, Number(config.range) || 1500);
    if (dx * dx + dy * dy > range * range) return;

    state.nextShotAt = now + Math.max(300, Number(config.cooldownMs) || 3000);
    boss.setFacing?.(dx, dy);
    entry.renderer?.play?.('attack', now, this.player);

    const sprite = entry.renderer?.sprite;
    const anchor = config.eyeAnchor || {};
    const originX = boss.x + (Number(anchor.x) || 0) * (Number(sprite?.displayWidth) || 0);
    const originY = boss.y - (Number(anchor.y) || 0.78) * (Number(sprite?.displayHeight) || 0);
    state.beam = {
      element: this.createHtmlLaserElement(),
      source: boss,
      originX,
      originY,
      startedAt: now,
      travelled: 0,
      speed: Math.max(1, Number(config.projectileSpeed) || 2800),
      maxFlightMs: Math.max(500, Number(config.maxFlightMs) || 1800),
      playerLifeToken: this.player.lifeToken
    };
  }

  createHtmlLaserElement() {
    if (typeof document === 'undefined') return null;
    const canvas = this.scene?.game?.canvas;
    const parent = canvas?.parentElement || document.getElementById('game');
    if (!parent) return null;
    if (!this.laserLayer?.isConnected) {
      const layer = document.createElement('div');
      layer.className = 'boss-html-vfx-layer';
      layer.setAttribute('aria-hidden', 'true');
      Object.assign(layer.style, {
        position: 'absolute', inset: '0', zIndex: '2', overflow: 'hidden',
        pointerEvents: 'none', contain: 'layout paint', mixBlendMode: 'screen'
      });
      const style = document.createElement('style');
      style.textContent = `
        @keyframes boss-laser-flicker {
          from { opacity: .86; filter: brightness(1); }
          to { opacity: 1; filter: brightness(1.45); }
        }
        @keyframes boss-laser-glow {
          from { opacity: .58; }
          to { opacity: .95; }
        }
        @keyframes boss-laser-impact {
          from { opacity: 1; filter: brightness(1.7); }
          to { opacity: 0; filter: brightness(2.4); }
        }
      `;
      layer.append(style);
      parent.append(layer);
      this.laserLayer = layer;
    }
    const beam = document.createElement('div');
    beam.className = 'boss-html-laser';
    Object.assign(beam.style, {
      position: 'absolute', left: '0', top: '0', width: '0', height: '30px',
      transformOrigin: '0 50%', pointerEvents: 'none', willChange: 'width,transform,left,top,opacity'
    });
    const glow = document.createElement('span');
    Object.assign(glow.style, {
      position: 'absolute', left: '0', top: '50%', width: '100%', height: '28px',
      transform: 'translateY(-50%)', borderRadius: '999px',
      background: 'linear-gradient(90deg,rgba(126,34,206,.2),rgba(147,51,234,.75),rgba(216,180,254,.96))',
      filter: 'blur(8px)', boxShadow: '0 0 18px 5px rgba(168,85,247,.82)',
      animation: 'boss-laser-glow 90ms ease-in-out infinite alternate'
    });
    const core = document.createElement('span');
    Object.assign(core.style, {
      position: 'absolute', left: '0', top: '50%', width: '100%', height: '7px',
      transform: 'translateY(-50%)', borderRadius: '999px',
      background: 'linear-gradient(90deg,#7e22ce 0%,#c084fc 65%,#f3e8ff 100%)',
      boxShadow: '0 0 5px 2px #f3e8ff,0 0 12px 4px #c084fc,0 0 24px 7px #9333ea',
      animation: 'boss-laser-flicker 55ms steps(2,end) infinite alternate'
    });
    const highlight = document.createElement('span');
    Object.assign(highlight.style, {
      position: 'absolute', left: '0', top: '50%', width: '100%', height: '2px',
      transform: 'translateY(-50%)', borderRadius: '999px',
      background: '#fff', boxShadow: '0 0 8px 2px #fff'
    });
    beam.append(glow, core, highlight);
    this.laserLayer.append(beam);
    return beam;
  }

  updateVigiaLaserBeam(state, now, delta) {
    const beam = state.beam;
    if (!beam) return;
    if (!this.player?.alive || this.player.lifeToken !== beam.playerLifeToken ||
        !beam.source?.alive || now - beam.startedAt >= beam.maxFlightMs) {
      this.destroyVigiaLaserBeam(state);
      return;
    }
    const elapsed = Math.min(100, Math.max(0, Number(delta) || 0));
    beam.travelled += beam.speed * elapsed / 1000;
    const dx = this.player.x - beam.originX, dy = this.player.y - beam.originY;
    const distance = Math.hypot(dx, dy);
    this.renderHtmlLaserBeam(beam, distance);
    if (distance <= beam.travelled + PLAYER_COLLISION_RADIUS + 8) {
      beam.travelled = distance;
      this.renderHtmlLaserBeam(beam, distance);
      this.applyVigiaLaserDamage(beam, now);
      state.beam = null;
      if (beam.element) {
        beam.element.style.animation = 'boss-laser-impact 90ms ease-out forwards';
        beam.element.addEventListener('animationend', () => beam.element?.remove(), { once: true });
      }
    }
  }

  renderHtmlLaserBeam(beam, distance) {
    const element = beam.element;
    const canvas = this.scene?.game?.canvas;
    const camera = this.scene?.cameras?.main;
    const layer = this.laserLayer;
    if (!element || !canvas || !camera || !layer || !camera.worldView ||
        !(camera.width > 0) || !(camera.height > 0)) return;
    const canvasRect = canvas.getBoundingClientRect();
    const layerRect = layer.getBoundingClientRect();
    if (!(canvasRect.width > 0) || !(canvasRect.height > 0)) return;
    const scaleX = canvasRect.width / camera.width;
    const scaleY = canvasRect.height / camera.height;
    const project = (x, y) => ({
      x: canvasRect.left - layerRect.left + (camera.x + (x - camera.worldView.x) * camera.zoom) * scaleX,
      y: canvasRect.top - layerRect.top + (camera.y + (y - camera.worldView.y) * camera.zoom) * scaleY
    });
    const origin = project(beam.originX, beam.originY);
    const dx = this.player.x - beam.originX, dy = this.player.y - beam.originY;
    const length = Math.min(beam.travelled, distance);
    const ratio = distance > 0.0001 ? length / distance : 0;
    const end = project(beam.originX + dx * ratio, beam.originY + dy * ratio);
    const screenDx = end.x - origin.x, screenDy = end.y - origin.y;
    element.style.left = origin.x + 'px';
    element.style.top = (origin.y - 15) + 'px';
    element.style.width = Math.hypot(screenDx, screenDy) + 'px';
    element.style.transform = 'rotate(' + Math.atan2(screenDy, screenDx) + 'rad)';
  }

  applyVigiaLaserDamage(beam, now) {
    const amount = Math.max(1, Number(beam.source?.stats?.attack) || 1);
    const penetration = Math.max(0, Number(this.player.stats?.defense) || 0);
    const apply = value => this.player.takeDamage(
      value, now, Math.max(penetration, Number(this.player.stats?.defense) || 0)
    );
    if (this.effectRuntime) {
      this.effectRuntime.applyDamage({
        source: beam.source, target: this.player, amount, penetration, now,
        damageType: 'true-damage', apply
      });
    } else {
      apply(amount, penetration);
    }
  }

  destroyVigiaLaserBeam(state) {
    if (!state?.beam) return;
    state.beam.element?.remove();
    state.beam = null;
  }

  cancelVigiaLasers() {
    for (const state of this.laserStates.values()) this.destroyVigiaLaserBeam(state);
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
    this.cancelVigiaLasers();
    for (const [id, state] of this.states) {
      this.destroyChargingOrb(state);
      this.destroyProjectile(state);
      state.telegraph?.destroy();
      state.telegraph = null;
      state.castUntil = 0;
      const boss = this.manager.entries.get(id)?.entity;
      if (boss) boss.isCasting = false;
    }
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
      state.areaSprite?.destroy(); state.areaTimer?.remove?.(false);
      this.clearRootVinesSlow(state);
    }
    this.states.clear(); this.laserStates.clear(); this.laserLayer?.remove(); this.laserLayer = null;
    this.scene = null; this.manager = null; this.player = null; this.movement = null; this.effectRuntime = null;
  }
}
