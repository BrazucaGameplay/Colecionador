import { getMonsterBehaviorMode } from './MonsterManager.js';
export default class MonsterAIController {
  constructor({ player, manager, movement, intents } = {}) {
    this.player = player; this.manager = manager; this.movement = movement; this.intents = intents;
    this.nextDecisionAt = 0; this.decisionIntervalMs = 100; this.registered = new Set();
  }
  update(now) {
    if (!this.player?.alive) {
      for (const entry of this.manager.entries.values()) {
        this.intents.clear(entry.entity.id);
        this.movement.unregisterActor(entry.entity.id);
        entry.entity.setMoving(false);
      }
      return;
    }
    if (now < this.nextDecisionAt) return;
    this.nextDecisionAt = now + this.decisionIntervalMs;
    for (const id of this.registered) {
      if (!this.manager.entries.has(id)) { this.movement.unregisterActor(id); this.registered.delete(id); }
    }
    for (const entry of this.manager.entries.values()) {
      const monster = entry.entity;
      if (!monster?.alive) { this.intents.clear(monster?.id); this.movement.unregisterActor(monster?.id); this.registered.delete(monster?.id); continue; }
      const mode = getMonsterBehaviorMode(this.player, monster);
      if (mode !== entry.mode) this.manager.setEntryMode(entry, mode, now);
      if (mode === 'pursuit') {
        if (!this.movement.actors.has(monster.id)) this.movement.registerActor(monster, { id: monster.id, radius: monster.definition.collision?.radius || 12, zone: entry.zone });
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
    this.player = null; this.manager = null; this.movement = null; this.intents = null;
  }
}
