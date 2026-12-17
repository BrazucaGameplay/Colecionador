import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import { MONSTER_DEFINITIONS } from '../../data/monsters/index.js';
const BASE = import.meta.env.BASE_URL;

/** Enfileira imagens estáticas e spritesheets direcionais das espécies ativas na ilha. */
export function queueMonsterAssets(loader, definitions = MONSTER_DEFINITIONS) {
  for (const definition of Object.values(definitions)) {
    if (!definition.visual?.enabled) continue;
    for (const pack of Object.values(definition.visual.animations || {})) {
      if (pack.directionFiles) {
        for (const [direction, file] of Object.entries(pack.directionFiles)) {
          loader.spritesheet(pack.key + '-' + direction, BASE + pack.path + file, {
            frameWidth: pack.frameWidth,
            frameHeight: pack.frameHeight,
            margin: pack.margin ?? 0,
            spacing: pack.spacing ?? 0          });
        }
      } else if (pack.path) {
        if (pack.frameWidth && pack.frameHeight) {
          loader.spritesheet(pack.key, BASE + pack.path, {
            frameWidth: pack.frameWidth,
            frameHeight: pack.frameHeight,
            margin: pack.margin ?? 0,
            spacing: pack.spacing ?? 0          });
        } else {
          loader.image(pack.key, BASE + pack.path);
        }
      }
    }
  }
}

/** Registra animações direcionais em folhas separadas ou atlas 4-way. */
export function registerMonsterAnimations(scene, definitions = MONSTER_DEFINITIONS) {
  for (const definition of Object.values(definitions)) {
    if (!definition.visual?.enabled) continue;
    for (const pack of Object.values(definition.visual.animations || {})) {
      if (pack.directionFiles) {
        for (const direction of Object.keys(pack.directionFiles)) {
          const key = pack.key + '-' + direction;
          if (!scene.textures.exists(key)) {
            throw new Error('Spritesheet de monstro não carregado: ' + pack.path + pack.directionFiles[direction]);
          }
          if (scene.anims.exists(key)) continue;
          scene.anims.create({
            key,
            frames: scene.anims.generateFrameNumbers(key, { start: 0, end: pack.frameCount - 1 }),
            frameRate: (pack.frameRate || 12) * ANIMATION_SPEED_MULTIPLIER,
            repeat: pack.loop ? -1 : 0
          });
        }
        continue;
      }
      if (!pack.frameWidth || !pack.frameHeight || !pack.frameCount || !pack.directionRows) continue;
      if (!scene.textures.exists(pack.key)) throw new Error('Spritesheet de monstro não carregado: ' + pack.path);
      for (const [direction, row] of Object.entries(pack.directionRows)) {
        const key = pack.key + '-' + direction;
        if (scene.anims.exists(key)) continue;
        const start = row * pack.frameCount;
        scene.anims.create({
          key,
          frames: scene.anims.generateFrameNumbers(pack.key, { start, end: start + pack.frameCount - 1 }),
          frameRate: (pack.frameRate || 12) * ANIMATION_SPEED_MULTIPLIER,
          repeat: pack.loop ? -1 : 0
        });
      }
    }
  }
}
