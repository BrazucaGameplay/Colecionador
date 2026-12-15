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
            const projectile = scene.add.container(caster.x, caster.y - 18).setDepth(1200).setScale(3);
            const shaftGlow = scene.add.rectangle(-5, 0, 48, 10, 0x65e52d, 0.3);
            const shaft = scene.add.rectangle(-6, 0, 43, 4, 0xe3ffad, 1);
            const arrowHeadGlow = scene.add.triangle(18, 0, -10, -15, -10, 15, 17, 0, 0x55df2c, 0.55);
            const arrowHead = scene.add.triangle(20, 0, -10, -11, -10, 11, 14, 0, 0xd9ff8a, 1);
            const upperFletching = scene.add.triangle(-25, -3, -2, 0, -13, -10, -10, 2, 0x74df36, 1);
            const lowerFletching = scene.add.triangle(-25, 3, -2, 0, -13, 10, -10, -2, 0x4bbd2b, 1);
            const leafDetail = scene.add.triangle(-7, -1, -2, 0, -8, -6, -13, 0, 0xf1ffd0, 0.95);
            projectile.add([shaftGlow, shaft, arrowHeadGlow, arrowHead, upperFletching, lowerFletching, leafDetail]);
            const velocity = Math.max(1, Number(speed) || 620);
            const visited = new Set();
            const state = { x: caster.x, y: caster.y - 18, target, hits: 0, destroyed: false };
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
              projectile.destroy();
            };
            const chooseNextTarget = () => {
              const alive = Array.from(getTargets() || []).filter(entity => entity?.alive && entity !== caster);
              if (!alive.length) return null;
              let next = alive.find(entity => !visited.has(entity));
              if (!next) { visited.clear(); next = alive.find(entity => entity !== state.target) || alive[0]; }
              return next;
            };
            update = (_time, delta) => {
              if (state.destroyed) return;
              if (!caster.alive || !state.target?.alive) {
                state.target = chooseNextTarget();
                if (!state.target) { cleanup(); return; }
              }
              const seconds = Math.min(100, Math.max(0, Number(delta) || 0)) / 1000;
              if (!seconds) return;
              const dx = state.target.x - state.x, dy = state.target.y - state.y;
              const distance = Math.hypot(dx, dy), travel = velocity * seconds;
              if (distance <= 20 + travel) {
                state.x = state.target.x; state.y = state.target.y;
                projectile.setPosition(state.x, state.y); impact(state.x, state.y);
                const hitTarget = state.target;
                visited.add(hitTarget); state.hits += 1; onHit?.(hitTarget);
                if (state.hits >= totalHits) { cleanup(); return; }
                state.target = chooseNextTarget();
                if (!state.target) { cleanup(); return; }
              } else if (distance > 0.0001) {
                state.x += dx / distance * travel; state.y += dy / distance * travel;
                projectile.setPosition(state.x, state.y);
              }
              const aimX = state.target.x - state.x;
              const aimY = state.target.y - state.y;
              if (Math.hypot(aimX, aimY) > 0.001) projectile.setRotation(Math.atan2(aimY, aimX));
              if (scene.depthManager?.apply) scene.depthManager.apply(projectile, state.y, 'foreground');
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
    scene.damageNumberSystem = new DamageNumberSystem(scene, {
      pipeline: scene.combatEventPipeline, player, monsterManager, bossManager
    });
    monsterManager.setCombatEventPipeline?.(scene.combatEventPipeline);
    bossManager?.setCombatEventPipeline?.(scene.combatEventPipeline);
    scene.combatDirector = new CombatDirector({
      player, movement: scene.movementEngine, intents: scene.movementIntents,
      getTargets: () => collectTargets()
    });
    scene.combatResolver = new CombatResolver({
      player,
      getTargets: () => collectTargets(),
      getAttackers: () => collectAttackers(),
      eventPipeline: scene.combatEventPipeline,
      onPlayerAbility: (target, now) => {
        const result = scene.abilityRuntime?.activateNextReadyAbility?.(target, now);
        if (!result?.changed) return false;
        characterRenderer.playAction('combat', { durationMs: 450 });
        return true;
      },
      onPlayerAttack: (target, damage, now, penetration, interval) => {
        characterRenderer.playAction('combat', { durationMs: interval });
        scene.audioManager?.playEffect('combat.sword');
        if (target === northernGothicWarChieftainEncounter?.runtime?.entity) {
          scene.combatEventPipeline.applyDamage({ source: player, target, amount: damage, penetration, now, damageType: 'physical', apply: value => ({ applied: target.applyDamage(value), dead: !target.alive }) });
          return;
        }
        const manager = target.isBoss ? bossManager : monsterManager;
        manager?.damage(target.id, damage, now, penetration);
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
        if (scene.tryInteractWithStatueExchange?.(point.x, point.y)) return;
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
