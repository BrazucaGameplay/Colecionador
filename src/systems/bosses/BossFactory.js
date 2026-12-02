import Monster from '../../entities/Monster.js';
import MonsterFactory from '../monsters/MonsterFactory.js';
import BossRenderer from '../../rendering/bosses/BossRenderer.js';
export default class BossFactory extends MonsterFactory {
  constructor(scene, { depthManager } = {}) { super(scene, { depthManager }); this.registerAnimations(); }
  registerAnimations() {
    for (const [state, frames, frameRate, repeat] of [['run', 8, 12, -1], ['combat', 16, 16, 0]]) {
      for (const direction of ['north', 'south', 'east', 'west']) {
        const key = 'boss-ogre-' + state + '-' + direction;
        if (this.scene.anims.exists(key + '-animation')) continue;
        this.scene.anims.create({
          key: key + '-animation',
          frames: (() => {
            const sequence = this.scene.anims.generateFrameNumbers(key, { start: 0, end: frames - 1 });
            return state === 'run' ? sequence.reverse() : sequence;
          })(),
          frameRate, repeat
        });
      }
    }
  }
  create(definition, point, zone) {
    const id = 'boss-' + definition.id + '-' + zone.id + '-' + (++this.sequence);
    const entity = new Monster({ id, speciesId: definition.id, x: point.x, y: point.y, definition, spawnZoneId: zone.id });
    entity.isBoss = true;
    const renderer = this.rendererPool.pop()?.reset(entity, definition) || new BossRenderer(this.scene, entity, definition, this.depthManager);
    return { entity, renderer, zone, mode: 'dormant', removeAt: null, lastMoving: false };
  }
}
