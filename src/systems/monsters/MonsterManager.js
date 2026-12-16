import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import {
  PLAYER_ATTACK_RANGE_WORLD_UNITS,
  WORLD_UNITS_PER_METER,
  MONSTER_PURSUIT_DISTANCE_WORLD_UNITS,
  MONSTER_DISENGAGE_DISTANCE_WORLD_UNITS,
  MONSTER_ACTIVATION_DISTANCE_WORLD_UNITS
} from '../../core/config/index.js';
import { MONSTER_DEFINITIONS } from '../../data/monsters/index.js';
import { isMonsterInView } from '../../rendering/monsters/MonsterRenderer.js';
import MonsterFactory from './MonsterFactory.js';
import MonsterSpawner from './MonsterSpawner.js';

export const PLAYER_ATTACK_RANGE_SQUARED = PLAYER_ATTACK_RANGE_WORLD_UNITS ** 2;
export const MONSTER_PURSUIT_DISTANCE_SQUARED = MONSTER_PURSUIT_DISTANCE_WORLD_UNITS ** 2;
export const MONSTER_DISENGAGE_DISTANCE_SQUARED = MONSTER_DISENGAGE_DISTANCE_WORLD_UNITS ** 2;
export const MONSTER_ACTIVATION_DISTANCE_SQUARED = MONSTER_ACTIVATION_DISTANCE_WORLD_UNITS ** 2;

export function getMonsterBehaviorMode(player, monster, previousMode = null) {
  if (!player || !monster || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
      !Number.isFinite(monster.x) || !Number.isFinite(monster.y)) return 'visual';
  const dx = monster.x - player.x;
  const dy = monster.y - player.y;
  const distanceSquared = dx * dx + dy * dy;
  const attackRange = Number.isFinite(monster.definition?.attackRangeMeters)
    ? Math.max(0, monster.definition.attackRangeMeters) * WORLD_UNITS_PER_METER
    : PLAYER_ATTACK_RANGE_WORLD_UNITS;
  const attackRangeSquared = attackRange * attackRange;
  if (monster.definition?.behavior?.kind === 'stationary') {
    if (distanceSquared <= attackRangeSquared) return 'combat';
    if (distanceSquared <= MONSTER_ACTIVATION_DISTANCE_SQUARED) return 'visual';
    return 'dormant';
  }
  if (distanceSquared <= attackRangeSquared) return 'combat';
  // Um monstro já engajado só abandona o combate depois de ultrapassar
  // um buffer de uma célula; isso evita alternância na borda do alcance.
  const combatExitRange = attackRange + 24;
  if (previousMode === 'combat' && distanceSquared <= combatExitRange * combatExitRange) return 'combat';
  if (distanceSquared <= MONSTER_PURSUIT_DISTANCE_SQUARED) return 'pursuit';
  if (distanceSquared <= MONSTER_DISENGAGE_DISTANCE_SQUARED) return 'idle';
  if (distanceSquared <= MONSTER_ACTIVATION_DISTANCE_SQUARED) return 'visual';
  return 'dormant';
}

export default class MonsterManager {
  constructor(scene, { navigation, player, depthManager, spawnZones,
    definitions = MONSTER_DEFINITIONS, onKill = () => {}, factoryClass = MonsterFactory,
    random = Math.random } = {}) {
    if (!scene || !navigation || !player || !Array.isArray(spawnZones)) {
      throw new TypeError('MonsterManager exige Scene, navegação, jogador e zonas.');
    }
    this.scene = scene;
    this.navigation = navigation;
    this.player = player;
    this.definitions = definitions;
    this.onKill = onKill;
    this.combatEventPipeline = null;
    this.entries = new Map();
    this.factory = new factoryClass(scene, { depthManager, random });
    this.destroyed = false;
    this.playerScalingSignature = this.getPlayerScalingSignature();

    // Coleções estáveis: consultas de combate não alocam arrays/sets por frame.
    this.activeEntries = new Set();
    this.combatEntries = new Set();
    this.targetEntities = [];
    this.visibilityCheckIntervalMs = 150;
    this.spawnerCheckIntervalMs = 500;
    this.nextSpawnerCheckAt = 0;
    this.nextVisibilityCheckAt = 0;
    this.visibilityPaddingFactor = 0.2;
    this.metrics = {
      totalMs: 0, activationMs: 0, visibilityMs: 0, spawnMs: 0,
      simulationMs: 0, alive: 0, visible: 0, active: 0, pursuing: 0, combat: 0
    };

    this.spawner = new MonsterSpawner({
      navigation, spawnZones, definitions,
      canSpawn: definition => definition?.spawnable !== false,
      createMonster: (definition, point, zone) => this.createMonster(definition, point, zone),
      getAliveCount: zoneId => this.countAliveInZone(zoneId),
      getPlayerPosition: () => this.player,
      isOccupied: (point, radius, zoneId) => this.isOccupied(point, radius, zoneId),
      random
    });
    const initialNow = scene.time?.now || 0;
    this.spawner.update(initialNow);
    this.nextSpawnerCheckAt = initialNow + this.spawnerCheckIntervalMs;
  }

  createMonster(definition, point, zone) {
    const entry = this.factory.create(definition, point, zone, this.player?.level || 1, this.player?.baseStats || this.player?.stats || null);
    this.entries.set(entry.entity.id, entry);
    return entry;
  }

  getPlayerScalingSignature() {
    const stats = this.player?.baseStats || this.player?.stats || {};
    const values = Object.entries(stats).sort(([left], [right]) => left.localeCompare(right));
    return `${this.player?.level || 1}|${values.map(([key, value]) => `${key}:${Number(value) || 0}`).join(',')}`;
  }

  syncPlayerScaling() {
    const signature = this.getPlayerScalingSignature();
    if (signature === this.playerScalingSignature) return false;
    this.playerScalingSignature = signature;
    const playerStats = this.player?.baseStats || this.player?.stats;
    if (!playerStats) return false;
    const playerLevel = this.player?.level || 1;
    for (const entry of this.entries.values()) {
      const entity = entry.entity;
      if (!entity?.alive) continue;
      const healthRatio = entity.maxHealth > 0 ? entity.health / entity.maxHealth : 1;
      const energyRatio = entity.maxEnergy > 0 ? entity.energy / entity.maxEnergy : 1;
      const resolved = this.factory.levelResolver.resolve(entity.definition, entry.zone, playerLevel, playerStats, entity.level);
      entity.level = resolved.level;
      entity.experienceReward = resolved.experience;
      entity.stats = Object.freeze({ ...entity.stats, ...resolved.stats });
      entity.maxHealth = Math.max(1, Number(entity.stats.maxHealth) || 1);
      entity.health = Math.max(1, Math.min(entity.maxHealth, entity.maxHealth * healthRatio));
      entity.maxEnergy = Math.max(0, Number(entity.stats.maxEnergy) || 0);
      entity.energy = Math.max(0, Math.min(entity.maxEnergy, entity.maxEnergy * energyRatio));
      entity.defense = entity.stats.defense;
      entity.speed = Math.max(0, Number(entity.definition.speed) || 0) * entity.stats.movementSpeed;
    }
    return true;
  }

  countAliveInZone(zoneId) {
    let count = 0;
    for (const entry of this.entries.values()) {
      if (entry.entity.alive && entry.entity.spawnZoneId === zoneId) count++;
    }
    return count;
  }

  getAliveEntities() { return this.targetEntities; }
  getCombatEntries() { return this.combatEntries; }

  updateTargetMembership(entry, include) {
    const index = this.targetEntities.indexOf(entry.entity);
    if (include && index === -1) this.targetEntities.push(entry.entity);
    else if (!include && index !== -1) this.targetEntities.splice(index, 1);
  }

  isOccupied(point, radius) {
    for (const entry of this.entries.values()) {
      if (!entry.entity.alive) continue;
      const otherRadius = Number(entry.entity.definition.collision?.radius) || 12;
      const minDistance = radius + otherRadius + 12;
      const dx = point.x - entry.entity.x;
      const dy = point.y - entry.entity.y;
      if (dx * dx + dy * dy < minDistance * minDistance) return true;
    }
    return false;
  }

  isAlive(id) { return Boolean(this.entries.get(id)?.entity.alive); }

  updateVisibility(now) {
    this.metrics ||= {};
    if (now < this.nextVisibilityCheckAt) return;
    this.nextVisibilityCheckAt = now + this.visibilityCheckIntervalMs;
    const view = this.scene?.cameras?.main?.worldView;
    if (!view || !Number.isFinite(view.x) || !Number.isFinite(view.y)) return;
    const padding = Math.max(view.width, view.height) * this.visibilityPaddingFactor;
    let visibleCount = 0;
    for (const entry of this.entries.values()) {
      if (entry.entity.dead) continue;
      const frame = entry.renderer.frameBox || { width: 32, height: 32 };
      const visible = isMonsterInView(entry.entity.x, entry.entity.y, frame.width, frame.height, view, padding);
      entry.renderer.setInView(visible);
      if (visible) visibleCount++;
    }
    this.metrics.visible = visibleCount;
  }

  setEntryMode(entry, mode, now) {
    if (entry.mode === mode) return;
    entry.mode = mode;
    const active = mode === 'pursuit' || mode === 'combat';
    if (active) this.activeEntries.add(entry);
    else this.activeEntries.delete(entry);
    if (mode === 'combat') this.combatEntries.add(entry);
    else this.combatEntries.delete(entry);
    this.updateTargetMembership(entry, active);

    if (mode === 'pursuit') {
      entry.lastMoving = false;
      entry.renderer.setShadowEnabled(true);
      entry.renderer.play('idle', now);
      return;
    }

    if (mode === 'combat') {
      entry.entity.setMoving(false);
      entry.lastMoving = false;
      entry.renderer.setShadowEnabled(true);
      entry.renderer.play(entry.entity.definition?.behavior?.kind === 'stationary' ? 'combat' : 'idle', now);
      return;
    }

    // Idle, visual e dormant permanecem fora da simulação de movimento e combate.
    entry.entity.setMoving(false);
    entry.lastMoving = false;
    entry.renderer.setShadowEnabled(false);
    // Ao sair da simulação, encerra qualquer ação visual temporária: o estado
    // estático não terá update contínuo para concluir um cooldown de animação.
    entry.renderer.currentState = null;
    entry.renderer.actionUntil = 0;
    entry.renderer.play('idle', now);
  }


  setCombatEventPipeline(pipeline) { this.combatEventPipeline = pipeline || null; }

  damage(id, amount = 1, now = this.scene.time.now, penetration = 0, damageType = 'physical') {
    const entry = this.entries.get(id);
    // A atividade da IA controla movimento e seleção de alvos, não a resistência
    // da entidade. Um alvo válido pode receber dano durante a transição para dormant.
    if (!entry || !entry.entity.alive) return { applied: 0, dead: false };
    const apply = (value, defensePenetration) => entry.entity.takeDamage(value, defensePenetration, now);
    const result = this.combatEventPipeline
      ? this.combatEventPipeline.applyDamage({ source: this.player, target: entry.entity, amount, penetration, now, damageType, apply })
      : apply(amount, penetration);
    if (!result.dead) {
      // Dano não deve substituir a animação de locomoção ou um ataque em curso.
      return result;
    }
    // Mantém na coleção ativa até o fim da janela de morte para que a entrada
    // seja destruída no prazo correto; sai imediatamente das coleções de alvo.
    this.activeEntries.add(entry);
    this.combatEntries.delete(entry);
    this.updateTargetMembership(entry, false);
    entry.renderer.setShadowEnabled(false);
    entry.renderer.play('death', now);
    const definition = entry.entity.definition;
    const deathDuration = Number(definition.deathDurationMs) || 600;
    const deathFrameRate = Number(definition.visual?.animations?.death?.frameRate ?? definition.animation?.states?.death?.frameRate);
    entry.removeAt = now + deathDuration / (deathFrameRate > 0 ? ANIMATION_SPEED_MULTIPLIER : 1);
    this.spawner.notifyDeath(entry.entity.spawnZoneId, now);
    this.onKill({
      monster: entry.entity,
      experience: entry.entity.experienceReward,
      drops: entry.entity.definition.drops
    });
    return result;
  }

  update(now, delta) {
    if (this.destroyed) return;
    this.metrics ||= {};
    const started = performance.now();
    let phase = performance.now();

    if (now >= this.nextSpawnerCheckAt) {
      this.syncPlayerScaling();
      this.spawner.update(now);
      this.nextSpawnerCheckAt = now + this.spawnerCheckIntervalMs;
    }
    this.metrics.spawnMs = performance.now() - phase;

    phase = performance.now();
    this.metrics.activationMs = 0;

    phase = performance.now();
    this.updateVisibility(now);
    this.metrics.visibilityMs = performance.now() - phase;

    phase = performance.now();
    for (const entry of this.activeEntries) {
      const entity = entry.entity;
      if (entity.dead) {
        if (now >= entry.removeAt) this.remove(entity.id);
        continue;
      }
      entity.update(delta, now);
    }
    this.metrics.simulationMs = performance.now() - phase;
    this.metrics.totalMs = performance.now() - started;
    this.metrics.alive = this.entries.size;
    this.metrics.active = this.activeEntries.size;
    const combatCount = this.combatEntries?.size ?? 0;
    this.metrics.combat = combatCount;
    this.metrics.pursuing = this.activeEntries.size - combatCount;
  }

  syncActorRenderers(now) {
    for (const entry of this.activeEntries) {
      const entity = entry.entity;
      entry.renderer.setTransform(entity.x, entity.y);
      if (entity.dead) {
        // A morte é terminal: nenhuma sincronização de locomoção pode substituí-la.
        entry.renderer.update(now);
        continue;
      }
      if (entity.moving !== entry.lastMoving) {
        entry.lastMoving = entity.moving;
        entry.renderer.play(entity.moving ? 'walking' : 'idle', now);
      }
      if (entry.renderer.update(now)) entry.renderer.play(entity.moving ? 'walking' : 'idle', now);
    }
  }

  remove(id) {
    const entry = this.entries.get(id);
    if (!entry) return false;
    if (!this.factory?.release(entry)) entry.renderer?.destroy();
    this.activeEntries.delete(entry);
    this.combatEntries.delete(entry);
    this.updateTargetMembership(entry, false);
    this.entries.delete(id);
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const id of [...this.entries.keys()]) this.remove(id);
    this.spawner?.destroy();
    this.factory?.destroy();
    this.entries.clear();
    this.activeEntries.clear();
    this.combatEntries.clear();
    this.targetEntities.length = 0;
    this.scene = null;
    this.navigation = null;
    this.player = null;
    this.playerScalingSignature = null;
    this.definitions = null;
    this.onKill = null;
    this.combatEventPipeline = null;
  }
}
