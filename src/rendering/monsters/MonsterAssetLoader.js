import { MONSTER_DEFINITIONS } from '../../data/monsters/index.js';
const BASE = import.meta.env.BASE_URL;

/** Enfileira imagens estáticas e spritesheets direcionais de cada espécie ativa na ilha. */
export function queueMonsterAssets(loader, definitions = MONSTER_DEFINITIONS) {
  for (const definition of Object.values(definitions)) {
    if (!definition.visual?.enabled) continue;
    for (const pack of Object.values(definition.visual.animations || {})) {
      if (!pack.path) continue;
      if (pack.frameWidth && pack.frameHeight) {
        loader.spritesheet(pack.key, BASE + pack.path, {
          frameWidth: pack.frameWidth,
          frameHeight: pack.frameHeight
        });
      } else {
        loader.image(pack.key, BASE + pack.path);
      }
    }
  }
}

/** Registra uma animação por estado e direção para spritesheets 8x4. */
export function registerMonsterAnimations(scene, definitions = MONSTER_DEFINITIONS) {
  for (const definition of Object.values(definitions)) {
    if (!definition.visual?.enabled) continue;
    for (const pack of Object.values(definition.visual.animations || {})) {
      if (!pack.frameWidth || !pack.frameHeight || !pack.frameCount || !pack.directionRows) continue;
      if (!scene.textures.exists(pack.key)) {
        throw new Error('Spritesheet de monstro não carregado: ' + pack.path);
      }
      for (const [direction, row] of Object.entries(pack.directionRows)) {
        const key = pack.key + '-' + direction;
        if (scene.anims.exists(key)) continue;
        const start = row * pack.frameCount;
        scene.anims.create({
          key,
          frames: scene.anims.generateFrameNumbers(pack.key, {
            start,
            end: start + pack.frameCount - 1
          }),
          frameRate: pack.frameRate || 12,
          repeat: pack.loop ? -1 : 0
        });
      }
    }
  }
}
