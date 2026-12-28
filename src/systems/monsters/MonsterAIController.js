import { getMonsterBehaviorMode } from './MonsterManager.js';
import { MONSTER_ACTIVATION_DISTANCE_WORLD_UNITS } from '../../core/config/index.js';

const MONSTER_AI_DISTANCE_SQUARED = MONSTER_ACTIVATION_DISTANCE_WORLD_UNITS ** 2;

export default class MonsterAIController {
  constructor({ player, manager, movement, intents, getBehaviorMode = getMonsterBehaviorMode } = {}) {
    this.player = player; this.manager = manager; this.movement = movement; this.intents = intents; this.getBehaviorMode = getBehaviorMode;
    this.nextDecisionAt = 0; this.decisionIntervalMs = 300; this.registered = new Set();
  }
  update(now) {
    if (now < this.nextDecisionAt) return;
    this.nextDecisionAt = now + this.decisionIntervalMs;
    if (!this.player?.alive) {
      for (const id of this.registered) {
        this.intents.clear(id);
        this.movement.unregisterActor(id);
      }
      this.registered.clear();
      for (const entry of this.manager.entries.values()) {
        const monster = entry.entity;
        this.intents.clear(monster.id);
        this.movement.unregisterActor(monster.id);
        if (monster.alive && (entry.mode === 'pursuit' || entry.mode === 'combat')) {
          this.manager.setEntryMode(entry, 'idle', now);
        }
        monster.setMoving(false);
      }
      return;
    }
    for (const id of this.registered) {
      if (!this.manager.entries.has(id)) { this.movement.unregisterActor(id); this.registered.delete(id); }
    }
    for (const entry of this.manager.entries.values()) {
      const monster = entry.entity;
      if (!monster?.alive) { this.intents.clear(monster?.id); this.movement.unregisterActor(monster?.id); this.registered.delete(monster?.id); continue; }

      const dx = monster.x - this.player.x;
      const dy = monster.y - this.player.y;
      if (dx * dx + dy * dy > MONSTER_AI_DISTANCE_SQUARED) {
        if (entry.mode !== 'dormant') this.manager.setEntryMode(entry, 'dormant', now);
        this.intents.clear(monster.id);
        this.movement.unregisterActor(monster.id);
        this.registered.delete(monster.id);
        continue;
      }

      if (monster.isStunned?.(now)) {
        this.intents.clear(monster.id);
        this.movement.unregisterActor(monster.id);
        this.registered.delete(monster.id);
        monster.setMoving(false);
        continue;
      }
      if (monster.isCasting) { this.intents.clear(monster.id); this.movement.unregisterActor(monster.id); this.registered.delete(monster.id); monster.setMoving(false); continue; }
      const mode = this.getBehaviorMode(this.player, monster, entry.mode);
      if (mode !== entry.mode) this.manager.setEntryMode(entry, mode, now);
      if (mode === 'pursuit') {
        if (!this.movement.actors.has(monster.id)) this.movement.registerActor(monster, {
          id: monster.id,
          radius: monster.definition.collision?.radius || 12,
          // A zona define somente onde a espécie nasce; a distância de IA controla a perseguição.
          zone: null,
          separationGroup: 'monsters',
          separationPadding: 12
        });
        this.registered.add(monster.id);
        this.intents.submit(monster.id, { kind: 'ai', x: this.player.x, y: this.player.y, priority: 30, maxNodes: 6000 });
      } else {
        this.intents.clear(monster.id);
        this.movement.unregisterActor(monster.id);
        this.registered.delete(monster.id);
      }
    }
  }
  destroy() {
    for (const id of this.registered) this.movement?.unregisterActor(id);
    this.registered.clear();
    this.player = null; this.manager = null; this.movement = null; this.intents = null; this.getBehaviorMode = null;
  }
}
