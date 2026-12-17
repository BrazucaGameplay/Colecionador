import Monster from '../../entities/Monster.js';
import MonsterRenderer from '../../rendering/monsters/MonsterRenderer.js';
import MonsterLevelResolver from './MonsterLevelResolver.js';

const MAX_POOLED_RENDERERS = 50;

export default class MonsterFactory {
  constructor(scene, { depthManager, random = Math.random, levelResolver = null } = {}) {
    this.scene = scene;
    this.depthManager = depthManager;
    this.levelResolver = levelResolver || new MonsterLevelResolver({ random });
    this.sequence = 0;
    this.rendererPool = [];
  }

  create(definition, point, zone, playerLevel = 1, playerStats = null) {
    const id = definition.id + '-' + zone.id + '-' + (++this.sequence);
    const resolved = this.levelResolver.resolve(definition, zone, playerLevel, playerStats);
    const entity = new Monster({
      id, speciesId: definition.id, x: point.x, y: point.y,
      definition, spawnZoneId: zone.id, level: resolved.level,
      stats: resolved.stats, experienceReward: resolved.experience
    });
    const renderer = this.rendererPool.pop()?.reset(entity, definition) ||
      new MonsterRenderer(this.scene, entity, definition, this.depthManager);
    return { entity, renderer, zone, mode: 'dormant', removeAt: null, lastMoving: false };
  }

  release(entry) {
    if (!entry?.renderer) return false;
    const renderer = entry.renderer;
    entry.renderer = null;
    if (this.rendererPool.length < MAX_POOLED_RENDERERS) {
      renderer.release();
      this.rendererPool.push(renderer);
    } else renderer.destroy();
    return true;
  }

  destroy() {
    for (const renderer of this.rendererPool) renderer.destroy();
    this.rendererPool.length = 0;
    this.scene = null;
    this.depthManager = null;
    this.levelResolver = null;
    this.sequence = 0;
  }
}
