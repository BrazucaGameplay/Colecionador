import ProgressionSystem from '../../systems/progression/ProgressionSystem.js';
import PerformanceMonitor from '../../ui/PerformanceMonitor.js';
import TouchInputController from '../../systems/input/TouchInputController.js';
import NavigationService from '../../systems/movement/NavigationService.js';
import MovementEngine from '../../systems/movement/MovementEngine.js';
import MovementIntentResolver from '../../systems/gameplay/MovementIntentResolver.js';
import GameplayCommandQueue from '../../systems/gameplay/GameplayCommandQueue.js';
import GameplaySimulation from '../../systems/gameplay/GameplaySimulation.js';
import CombatDirector from '../../systems/combat/CombatDirector.js';
import CombatResolver from '../../systems/combat/CombatResolver.js';
import CombatEventPipeline from '../../systems/combat/CombatEventPipeline.js';
import DamageNumberSystem from '../../systems/combat/DamageNumberSystem.js';
import EffectScheduler from '../../systems/abilities/EffectScheduler.js';
import EffectRuntime from '../../systems/abilities/EffectRuntime.js';
import DamagePipeline from '../../systems/abilities/DamagePipeline.js';
import StatusSystem from '../../systems/abilities/StatusSystem.js';
import TargetingResolver from '../../systems/abilities/TargetingResolver.js';
import EffectRegistry from '../../systems/abilities/EffectRegistry.js';
import AbilityRuntime from '../../systems/abilities/AbilityRuntime.js';
import SceneAbilityVfxAdapter from '../../systems/abilities/SceneAbilityVfxAdapter.js';
import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import MonsterAIController from '../../systems/monsters/MonsterAIController.js';
import BossAbilitySystem from '../../systems/bosses/BossAbilitySystem.js';
import ActorRendererSync from '../../systems/gameplay/ActorRendererSync.js';
import GlobinaXamaVfx from '../../systems/abilities/GlobinaXamaVfx.js';
import { WORLD_UNITS_PER_METER } from '../config/index.js';

/** Monta e encerra a simulação de gameplay e seus adaptadores de cena. */
export default class GameSystemsBootstrap {
  constructor(scene) {
    if (!scene) throw new TypeError('GameSystemsBootstrap precisa de uma cena.');
    this.scene = scene;
    this.initialized = false;
  }

  initialize({
    player, characterRenderer, camera, cameraController, monsterManager, bossManager = null,
    northernGothicWarChieftainEncounter = null, showLevelUpNotice = () => {}, waifuEquipment = null,
    getIntimacyLevel = () => 1
  } = {}) {
    const scene = this.scene;
    if (!scene || this.initialized) throw new Error('GameSystemsBootstrap já foi inicializado ou foi encerrado.');
    if (!player || !characterRenderer || !camera || !cameraController || !monsterManager) {
      throw new TypeError('GameSystemsBootstrap exige jogador, renderer, câmera e monstros.');
    }

    scene.progression = new ProgressionSystem({
      statPointsPerLevel: 3,
      onLevelUp: ({ level }) => showLevelUpNotice(level)
    });
    scene.destinationMarker = scene.add.circle(0, 0, 12, 0xfacc15, 0.18)
      .setStrokeStyle(2, 0xfacc15, 0.95).setDepth(900).setVisible(false);

    scene.navigationService = new NavigationService(scene.navigation);
    scene.movementIntents = new MovementIntentResolver();
    scene.gameplayCommands = new GameplayCommandQueue();
    scene.movementEngine = new MovementEngine({
      navigation: scene.navigationService, intents: scene.movementIntents
    });
    scene.movementEngine.registerActor(player, { id: 'player', radius: 10 });
    const targetBuffer = [], attackerBuffer = [];
    const collectTargets = () => { targetBuffer.length = 0; for (const target of monsterManager.getAliveEntities()) targetBuffer.push(target); for (const target of bossManager?.getAliveEntities?.() || []) targetBuffer.push(target); const specialBoss = northernGothicWarChieftainEncounter?.runtime?.entity; if (specialBoss?.alive) targetBuffer.push(specialBoss); return targetBuffer; };
    const collectAttackers = () => { attackerBuffer.length = 0; for (const entry of monsterManager.getCombatEntries()) attackerBuffer.push(entry); for (const entry of bossManager?.getCombatEntries?.() || []) attackerBuffer.push(entry); return attackerBuffer; };
    scene.combatEventPipeline = new CombatEventPipeline();
    scene.effectScheduler = new EffectScheduler();
    scene.effectRuntime = new EffectRuntime({ pipeline: scene.combatEventPipeline, scheduler: scene.effectScheduler });
    const applyMovementSlow = (entity, status) => {
      const multiplier = Number(status.metadata?.speedMultiplier);
      if (!Number.isFinite(multiplier) || multiplier <= 0) return;
      if (typeof entity.addMovementSpeedModifier === 'function') {
        status.movementSpeedModifierId = `status:${status.storageId}`;
        entity.addMovementSpeedModifier(status.movementSpeedModifierId, multiplier);
      } else if (Number.isFinite(entity.speed)) {
        status.originalSpeed = entity.speed;
        entity.speed = status.originalSpeed * multiplier;
      }
    };
    const removeMovementSlow = (entity, status) => {
      if (status.movementSpeedModifierId) {
        entity.removeMovementSpeedModifier?.(status.movementSpeedModifierId);
        status.movementSpeedModifierId = null;
      } else if (Number.isFinite(status.originalSpeed)) {
        entity.speed = status.originalSpeed;
        status.originalSpeed = null;
      }
    };
    scene.statusSystem = new StatusSystem({
      scheduler: scene.effectScheduler,
      definitions: {
        'yuki-frost-slow': { control: true, onApply: applyMovementSlow, onExpire: removeMovementSlow, onRemove: removeMovementSlow },
        'root-vines-slow': { control: true },
        rooted: { control: true }
      }
    });
    scene.damagePipeline = new DamagePipeline({ status: scene.statusSystem });
    scene.effectRegistry = new EffectRegistry();
    scene.abilityVfx = new SceneAbilityVfxAdapter(scene);
    scene.abilityRuntime = waifuEquipment ? new AbilityRuntime({
      equipment: waifuEquipment,
      getDefinition: getWaifuDefinition,
      getIntimacyLevel,
      registry: scene.effectRegistry,
      targeting: new TargetingResolver({ collectEntities: output => { output.push(...collectTargets()); } }),
      services: {
        caster: player,
        bus: scene.combatEventPipeline,
        damagePipeline: scene.damagePipeline,
        damage: {
          register: (sourceId, modifier, modifierIndex) => scene.damagePipeline.register(sourceId, modifier, modifierIndex),
          unregister: sourceId => scene.damagePipeline.unregister(sourceId),
          apply: (target, amount, context) => {
            if (!target?.id) return false;
            if (target === northernGothicWarChieftainEncounter?.runtime?.entity) {
              const result = scene.combatEventPipeline.applyDamage({ source: context.caster || player, target, amount, penetration: context.caster?.stats?.penetration || 0, now: context.now, damageType: context.damageType, apply: value => ({ applied: target.applyDamage(value), dead: !target.alive }) });
              return result.applied > 0;
            }
            const manager = target.isBoss ? bossManager : monsterManager;
            if (!manager) return false;
            return manager.damage(target.id, amount, context.now, context.caster?.stats?.penetration, context.damageType) !== false;
          }
        },
        executeEffects: (context, effects) => scene.effectRegistry.executeAll(context, effects),
        status: scene.statusSystem,
        scheduler: scene.effectScheduler,
        periodic: { apply: options => scene.effectRuntime.applyPeriodic(options) },
        entities: { getAlive: () => collectTargets() },
        clock: { now: () => scene.time?.now || 0 },
        vfx: { playAt: options => scene.abilityVfx?.playAt(options) || null },
        health: { restore: (target, amount) => target?.restoreHealth?.(amount) !== false },
        projectiles: {
          launch: ({ caster, target, speed, onHit, hitCount = 1, getTargets = collectTargets }) => {
            if (!scene.add || !caster?.alive || !target?.alive) return false;
            const totalHits = Math.max(1, Math.floor(Number(hitCount) || 1));
            if (totalHits === 1) {
              if (!scene.tweens) return false;
              const projectile = scene.add.circle(caster.x, caster.y - 18, 14, 0x63d9ed, 1)
                .setStrokeStyle(2, 0xe7fbff, 1).setDepth(1200);
              const travelMs = Math.max(120, Math.hypot(target.x - caster.x, target.y - caster.y) / Math.max(1, Number(speed) || 1) * 1000);
              scene.tweens.add({ targets: projectile, x: target.x, y: target.y, duration: travelMs, ease: 'Linear',
                onComplete: () => { projectile.destroy(); if (target.alive) onHit?.(target); } });
              return true;
            }
            if (!scene.events?.on || typeof getTargets !== 'function') return false;
            const trail = scene.add.graphics().setDepth(1199);
            const projectile = scene.add.image(caster.x, caster.y - 18, 'sylvaria-homing-arrow')
              .setOrigin(0.88, 0.5).setDisplaySize(150, 38).setDepth(1200);
            const trailHistory = Array.from({ length: 18 }, () => ({ x: caster.x, y: caster.y - 18 }));
            const velocity = Math.max(1, Number(speed) || 620);
            const acquisitionRadius = 1200;
            const acquisitionRadiusSquared = acquisitionRadius * acquisitionRadius;
            const turnRate = 5.5;
            const maxFlightMs = 8000;
            const visited = new Set();
            const initialDirection = Math.atan2(target.y - (caster.y - 18), target.x - caster.x);
            const state = { x: caster.x, y: caster.y - 18, target, hits: 0, destroyed: false, direction: initialDirection, elapsedMs: 0 };
            const impact = (x, y) => {
              const burst = scene.add.circle(x, y, 15, 0x9cff78, 0.86).setStrokeStyle(3, 0xe0ffd0, 1).setDepth(1201);
              if (scene.tweens?.add) scene.tweens.add({ targets: burst, scale: 2.1, alpha: 0, duration: 180,
                ease: 'Cubic.easeOut', onComplete: () => burst.destroy() });
              else burst.destroy();
            };
            let update;
            const cleanup = () => {
              if (state.destroyed) return;
              state.destroyed = true;
              scene.events.off('update', update);
              scene.events.off('shutdown', cleanup);
              trail.destroy();
              projectile.destroy();
            };
            const chooseNextTarget = () => {
              let nearestUnvisited = null, nearestAny = null;
              let nearestUnvisitedDistance = acquisitionRadiusSquared, nearestAnyDistance = acquisitionRadiusSquared;
              const candidates = getTargets();
              if (!Array.isArray(candidates)) return null;
              for (let index = 0; index < candidates.length; index++) {
                const entity = candidates[index];
                if (!entity?.alive || entity === caster) continue;
                const dx = entity.x - state.x, dy = entity.y - state.y;
                const distanceSquared = dx * dx + dy * dy;
                if (distanceSquared > acquisitionRadiusSquared) continue;
                if (distanceSquared < nearestAnyDistance) {
                  nearestAny = entity;
                  nearestAnyDistance = distanceSquared;
                }
                if (!visited.has(entity) && distanceSquared < nearestUnvisitedDistance) {
                  nearestUnvisited = entity;
                  nearestUnvisitedDistance = distanceSquared;
                }
              }
              return nearestUnvisited || nearestAny;
            };
            update = (_time, delta) => {
              if (state.destroyed) return;
              const deltaMs = Math.min(100, Math.max(0, Number(delta) || 0));
              const seconds = deltaMs / 1000;
              if (!seconds) return;
              state.elapsedMs += deltaMs;
              if (!caster.alive || state.elapsedMs >= maxFlightMs || state.hits >= totalHits) { cleanup(); return; }

              if (!state.target?.alive ||
                  (state.target.x - state.x) ** 2 + (state.target.y - state.y) ** 2 > acquisitionRadiusSquared) {
                state.target = chooseNextTarget();
                if (!state.target) { cleanup(); return; }
              }

              const desiredAngle = Math.atan2(state.target.y - state.y, state.target.x - state.x);
              let angleDelta = (desiredAngle - state.direction + Math.PI * 3) % (Math.PI * 2) - Math.PI;
              const maxTurn = turnRate * seconds;
              angleDelta = Math.max(-maxTurn, Math.min(maxTurn, angleDelta));
              state.direction += angleDelta;

              const directionX = Math.cos(state.direction), directionY = Math.sin(state.direction);
              const travel = velocity * seconds;
              const previousX = state.x, previousY = state.y;
              state.x += directionX * travel;
              state.y += directionY * travel;

              const dx = state.target.x - previousX, dy = state.target.y - previousY;
              const projection = Math.max(0, Math.min(1, (dx * directionX + dy * directionY) / Math.max(1, travel)));
              const closestX = previousX + directionX * travel * projection;
              const closestY = previousY + directionY * travel * projection;
              if (Math.hypot(state.target.x - closestX, state.target.y - closestY) <= 28 + travel * 0.08) {
                const hitTarget = state.target;
                impact(hitTarget.x, hitTarget.y);
                visited.add(hitTarget);
                state.hits += 1;
                onHit?.(hitTarget);
                state.x = hitTarget.x + directionX * 30;
                state.y = hitTarget.y + directionY * 30;
                if (state.hits >= totalHits) { cleanup(); return; }
                state.target = chooseNextTarget();
                if (!state.target) { cleanup(); return; }
              }

              projectile.setPosition(state.x, state.y).setRotation(state.direction);
              trailHistory.push({ x: state.x, y: state.y });
              if (trailHistory.length > 18) trailHistory.shift();
              trail.clear();
              const drawTrailLayer = (width, color, alpha) => {
                if (trailHistory.length < 2) return;
                trail.lineStyle(width, color, alpha);
                trail.beginPath();
                trail.moveTo(trailHistory[0].x, trailHistory[0].y);
                for (let index = 1; index < trailHistory.length; index++) {
                  const point = trailHistory[index];
                  trail.lineTo(point.x, point.y);
                }
                trail.strokePath();
              };
              drawTrailLayer(28, 0x55d943, 0.2);
              drawTrailLayer(15, 0x91f36a, 0.42);
              drawTrailLayer(6, 0xd4ff9a, 0.68);
              if (scene.depthManager?.apply) {
                scene.depthManager.apply(trail, state.y, 'foreground');
                scene.depthManager.apply(projectile, state.y, 'foreground');
              }
            };
            scene.events.on('update', update);
            scene.events.once?.('shutdown', cleanup);
            return true;
          }
        },
        energy: {
          current: () => player.energy,
          spend: amount => player.spendEnergy(amount),
          restore: amount => player.restoreEnergy(amount)
        },
        stats: { set: modifiers => player.setWaifuPassiveModifiers?.(modifiers) },
      }
    }) : null;
    scene.globinaXamaVfx = new GlobinaXamaVfx(scene, player, characterRenderer);
    scene.damageNumberSystem = new DamageNumberSystem(scene, {
      pipeline: scene.combatEventPipeline, player, monsterManager, bossManager
    });
    monsterManager.setCombatEventPipeline?.(scene.combatEventPipeline);
    bossManager?.setCombatEventPipeline?.(scene.combatEventPipeline);
    scene.combatDirector = new CombatDirector({
      player, movement: scene.movementEngine, intents: scene.movementIntents,
      getTargets: () => collectTargets(),
      getPlayerAttackModifier: now => scene.abilityRuntime?.getPlayerAttackModifier?.(now) || null
    });
    scene.combatResolver = new CombatResolver({
      player,
      getTargets: () => collectTargets(),
      getAttackers: () => collectAttackers(),
      eventPipeline: scene.combatEventPipeline,
      getPlayerAttackModifier: now => scene.abilityRuntime?.getPlayerAttackModifier?.(now) || null,
      onPlayerAbility: (target, now) => {
        const result = scene.abilityRuntime?.activateNextReadyAbility?.(target, now);
        if (!result?.changed) return false;
        characterRenderer.playAction('combat', { durationMs: 450 });
        return true;
      },
      onPlayerAttack: (target, damage, now, penetration, interval, attackModifier) => {
        characterRenderer.playAction('combat', { durationMs: interval });
        scene.audioManager?.playEffect('combat.sword');
        const applyBasicDamage = (victim, amount) => {
          if (victim === northernGothicWarChieftainEncounter?.runtime?.entity) {
            scene.combatEventPipeline.applyDamage({
              source: player, target: victim, amount, penetration, now, damageType: 'physical',
              apply: value => ({ applied: victim.applyDamage(value), dead: !victim.alive })
            });
            return;
          }
          const manager = victim.isBoss ? bossManager : monsterManager;
          manager?.damage(victim.id, amount, now, penetration);
        };
        if (attackModifier?.areaRadiusMeters && attackModifier?.damageRatio) {
          scene.globinaXamaVfx?.playWave(target, attackModifier.areaRadiusMeters);
        }
        applyBasicDamage(target, damage);
        if (!attackModifier?.areaRadiusMeters || !attackModifier?.damageRatio) return;
        const radius = attackModifier.areaRadiusMeters * WORLD_UNITS_PER_METER;
        const radiusSquared = radius * radius;
        const waveDamage = Math.max(1, damage * attackModifier.damageRatio);
        for (const victim of collectTargets()) {
          if (!victim?.alive) continue;
          const dx = victim.x - target.x, dy = victim.y - target.y;
          if (dx * dx + dy * dy > radiusSquared) continue;
          applyBasicDamage(victim, waveDamage);
        }
      }
    });
    scene.monsterAI = new MonsterAIController({
      player, manager: monsterManager, movement: scene.movementEngine, intents: scene.movementIntents
    });
    scene.bossAI = bossManager ? new MonsterAIController({ player, manager: bossManager, movement: scene.movementEngine, intents: scene.movementIntents }) : null;
    scene.bossAbilities = bossManager ? new BossAbilitySystem(scene, { manager: bossManager, player, movement: scene.movementEngine, effectRuntime: scene.effectRuntime }) : null;
    scene.actorRendererSync = new ActorRendererSync({ player, playerRenderer: characterRenderer, monsterManager, bossManager });
    scene.gameplaySimulation = new GameplaySimulation({
      commands: scene.gameplayCommands,
      movement: scene.movementEngine,
      combatDirector: scene.combatDirector,
      combatResolver: scene.combatResolver,
      monsterAI: scene.monsterAI,
      bossAI: scene.bossAI,
      bossAbilities: scene.bossAbilities,
      effectScheduler: scene.effectScheduler,
      bossManager,
      player,
      monsterManager,
      rendererSync: scene.actorRendererSync,
      commandHandlers: {
        'move-player': ({ x, y }) => {
          const accepted = scene.movementEngine.setManualDestination(x, y);
          if (accepted) {
            const destination = scene.movementEngine.destination;
            scene.destinationMarker.setPosition(destination.x, destination.y).setVisible(true);
            cameraController.followPlayer({ smoothReturn: true });
          } else scene.destinationMarker.setVisible(false);
        }
      }
    });

    scene.performanceMonitor = new PerformanceMonitor(scene);
    cameraController.createHudCamera(scene.performanceMonitor.layer);
    scene.touchInput = new TouchInputController(scene, {
      camera: cameraController.getInputCamera(),
      getMinZoom: () => cameraController.getMinimumZoom(),
      maxZoom: cameraController.getMaximumZoom(),
      clampCamera: () => cameraController.clampToWorld(),
      gestureOverride: scene.layoutEditor || null,
      isUiPointer: (x, y) => scene.layoutEditor?.isUiPointer(x, y) || scene.uiScene?.isUiPointer(x, y) ||
        scene.performanceMonitor?.containsScreenPoint(x, y) || false,
      onPan: () => cameraController.handleManualPan(),
      onTap: (screenX, screenY) => {
        if (scene.layoutEditor?.enabled) return;
        const point = cameraController.getWorldPoint(screenX, screenY);
        if (scene.tryInteractWithIslandHub?.(point.x, point.y)) return;
        if (scene.tryInteractWithQuestNpc?.(point.x, point.y)) return;
        if (scene.tryInteractWithStatueExchange?.(point.x, point.y)) return;
        if (scene.tryInteractWithDemonAltar?.(point.x, point.y)) return;
        if (scene.tryInteractWithHouse?.(point.x, point.y)) return;
        if (scene.tryInteractWithCage?.(point.x, point.y)) return;
        if (scene.tryInteractWithBestiary?.(point.x, point.y)) return;
        if (scene.tryInteractWithShop?.(point.x, point.y)) return;
        if (scene.tryInteractWithInventoryChest?.(point.x, point.y)) return;
        scene.gameplayCommands.enqueue({ type: 'move-player', x: point.x, y: point.y });
      }
    });

    this.initialized = true;
    return {
      progression: scene.progression, movementEngine: scene.movementEngine, combatDirector: scene.combatDirector,
      combatResolver: scene.combatResolver, combatEventPipeline: scene.combatEventPipeline,
      effectRuntime: scene.effectRuntime, effectScheduler: scene.effectScheduler, abilityRuntime: scene.abilityRuntime, monsterAI: scene.monsterAI,
      gameplaySimulation: scene.gameplaySimulation, touchInput: scene.touchInput,
      performanceMonitor: scene.performanceMonitor, destinationMarker: scene.destinationMarker
    };
  }

  destroy() {
    const scene = this.scene;
    if (!scene) return;
    scene.performanceMonitor?.destroy(); scene.performanceMonitor = null;
    scene.touchInput?.destroy(); scene.touchInput = null;
    scene.gameplaySimulation?.destroy(); scene.gameplaySimulation = null;
    scene.monsterManager?.setCombatEventPipeline?.(null);
    scene.bossManager?.setCombatEventPipeline?.(null);
    scene.globinaXamaVfx?.destroy(); scene.globinaXamaVfx = null;
    scene.damageNumberSystem?.destroy(); scene.damageNumberSystem = null;
    scene.abilityRuntime?.destroy(); scene.abilityRuntime = null;
    scene.abilityVfx?.destroy(); scene.abilityVfx = null;
    scene.statusSystem?.destroy(); scene.statusSystem = null;
    scene.damagePipeline?.destroy(); scene.damagePipeline = null;
    scene.effectRegistry?.destroy(); scene.effectRegistry = null;
    scene.effectRuntime?.destroy(); scene.effectRuntime = null;
    scene.effectScheduler?.destroy(); scene.effectScheduler = null;
    scene.combatEventPipeline?.destroy(); scene.combatEventPipeline = null;
    scene.combatResolver = null; scene.combatDirector = null;
    scene.monsterAI = null; scene.bossAI = null; scene.bossAbilities = null; scene.actorRendererSync = null;
    scene.movementEngine = null; scene.movementIntents = null; scene.gameplayCommands = null;
    scene.navigationService?.destroy(); scene.navigationService = null;
    scene.destinationMarker?.destroy(); scene.destinationMarker = null;
    scene.progression = null;
    this.initialized = false; this.scene = null;
  }
}
