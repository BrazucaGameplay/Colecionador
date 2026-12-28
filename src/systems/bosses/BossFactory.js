import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import Monster from '../../entities/Monster.js';
import MonsterFactory from '../monsters/MonsterFactory.js';
import BossRenderer from '../../rendering/bosses/BossRenderer.js';
export default class BossFactory extends MonsterFactory {
 constructor(scene, { depthManager, random = Math.random, levelResolver = null } = {}) {
  super(scene, { depthManager, random, levelResolver });
 }
 registerAnimations(definition) {
  for (const state of ['idle','run','combat','death']) {
   const config = definition.animation?.states?.[state];
   if (!config || config.kind !== 'spritesheet') continue;
   for (const asset of Object.values(definition.assets?.[state] || {})) {
    if (!asset?.key || !this.scene.textures.exists(asset.key)) continue;
    const key = asset.key + '-animation';
    if (this.scene.anims.exists(key)) continue;
    this.scene.anims.create({ key, frames: this.scene.anims.generateFrameNumbers(asset.key, { start: 0, end: config.frames - 1 }), frameRate: config.frameRate * ANIMATION_SPEED_MULTIPLIER, repeat: config.repeat ?? (state === 'run' ? -1 : 0) });
   }
  }
  const attackAnimation = definition.basicAttack?.animation;
  if (attackAnimation?.key && Array.isArray(attackAnimation.frames) && attackAnimation.frames.length) {
   const key = attackAnimation.key;
   const frames = attackAnimation.frames.map(frame => ({ key: key + '-' + frame }));
   if (frames.every(frame => this.scene.textures.exists(frame.key)) && !this.scene.anims.exists(key)) {
    this.scene.anims.create({ key, frames, frameRate: (attackAnimation.frameRate || 12) * ANIMATION_SPEED_MULTIPLIER, repeat: attackAnimation.repeat ?? 0 });
   }
  }
 }
 create(definition, point, zone, playerLevel = 1, playerStats = null) {
  this.registerAnimations(definition);
  const id = 'boss-' + definition.id + '-' + zone.id + '-' + (++this.sequence);
  const resolved = this.levelResolver.resolve(definition, zone, playerLevel, playerStats);
  const healthPerPlayerLevel = (definition.passives || []).reduce((total, passive) =>
   total + Math.max(0, Number(passive.maxHealthPerPlayerLevel) || 0), 0);
  const safePlayerLevel = Math.max(1, Math.floor(Number(playerLevel) || 1));
  const stats = healthPerPlayerLevel > 0
   ? Object.freeze({ ...resolved.stats, maxHealth: (Number(resolved.stats?.maxHealth) || 0) + healthPerPlayerLevel * safePlayerLevel })
   : resolved.stats;
  const entity = new Monster({
   id, speciesId: definition.id, x: point.x, y: point.y, definition, spawnZoneId: zone.id,
   level: resolved.level, stats, experienceReward: resolved.experience
  });
  entity.isBoss = true;
  const renderer = this.rendererPool.pop()?.reset(entity, definition) || new BossRenderer(this.scene, entity, definition, this.depthManager);
  return { entity, renderer, zone, mode: 'dormant', removeAt: null, lastMoving: false };
 }
}
