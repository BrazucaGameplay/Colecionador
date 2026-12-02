import { getMonsterDropTable } from './drop-tables.js';

const animation = (id, file, loop) => Object.freeze({ id, key: 'monster-slime-' + id, path: 'assets/monsters/slime/' + file, loop });
const slimeAnimations = Object.freeze({
  idle: animation('idle', 'parado_01.webp', true),
  walking: animation('walking', 'slime_movimento_frame_02_webp.webp', true),
  attack: animation('attack', 'slime_ataque_frame_02.webp', false),
  death: animation('death', 'slime_morte_frame_02.webp', false)
});

// Os quatro spritesheets do Orc usam 8 quadros por direção e 4 linhas.
// Ordem visual das linhas: costas/norte, perfil leste, perfil oeste, frente/sul.
const orcSheet = (id, file, frameRate, loop, durationMs = 0) => Object.freeze({
  id,
  key: 'monster-orc-' + id,
  path: 'assets/monsters/orc/' + file,
  frameWidth: 384,
  frameHeight: 384,
  frameCount: 8,
  frameRate,
  loop,
  durationMs,
  directionRows: Object.freeze({ north: 0, east: 1, west: 2, south: 3 })
});
const orcAnimations = Object.freeze({
  idle: orcSheet('alert', 'alert_sheet.png', 6, true),
  walking: orcSheet('running', 'running_sheet.png', 12, true),
  attack: orcSheet('sword-slash', 'sword_slash_sheet.png', 12, false, 667),
  death: orcSheet('dying', 'dying_sheet.png', 8, false, 1000)
});

export const MONSTER_DEFINITIONS = Object.freeze({
  slime: Object.freeze({
    id: 'slime', name: 'Slime', maxHealth: 1, speed: 60, defense: 1,
    stats: Object.freeze({
      attack: 1, defense: 1, penetration: 1, attackSpeed: 1,
      movementSpeed: 1, maxHealth: 1, maxEnergy: 1,
      healthRegen: 1, energyRegen: 1
    }),
    experience: 25, drops: getMonsterDropTable('slime'),
    bestiary: Object.freeze({ cardAsset: 'assets/cards/monsters/slime/card.jpg' }),
    collision: Object.freeze({ radius: 18 }), deathDurationMs: 600,
    visual: Object.freeze({
      enabled: true, scale: 0.72, shadowScale: 1.5, originX: 0.5, originY: 0.92,
      animations: slimeAnimations
    })
  }),

  // Entrada exclusiva do Bestiário; não participa do spawn nem altera o gameplay.
  ogre: Object.freeze({
    id: 'ogre',
    name: 'Ogro da Clava',
    category: 'monster',
    spawnable: false,
    bestiary: Object.freeze({
      description: 'Um brutamontes das regiões selvagens que empunha uma clava pesada. Sua força física representa uma ameaça para aventureiros que se aproximam demais.',
      cardAsset: 'assets/cards/monsters/ogre/card.jpg',
      profileAsset: 'assets/cards/monsters/ogre/ogro_clava.webp'
    })
  }),

  // Valores provisórios de balanceamento; podem ser ajustados após validação no Android.
  orc: Object.freeze({
    id: 'orc',
    name: 'Orc da Clava',
    category: 'monster',
    spawnable: true,
    maxHealth: 35,
    speed: 65,
    defense: 1,
    stats: Object.freeze({
      attack: 8,
      defense: 1,
      penetration: 0,
      attackSpeed: 0.8,
      movementSpeed: 0.85,
      maxHealth: 35,
      maxEnergy: 20,
      healthRegen: 0.2,
      energyRegen: 0
    }),
    experience: 45,
    drops: getMonsterDropTable('orc'),
    collision: Object.freeze({ radius: 22 }),
    deathDurationMs: 1000,
    visual: Object.freeze({
      enabled: true,
      scale: 0.72,
      shadowScale: 1.7,
      originX: 0.5,
      originY: 0.92,
      attackDurationMs: 667,
      animations: orcAnimations
    })
  })
});

export function getMonsterDefinition(id) { return MONSTER_DEFINITIONS[id] || null; }
