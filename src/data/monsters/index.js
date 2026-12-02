import { getMonsterDropTable } from './drop-tables.js';

const animation = (id, file, loop) => Object.freeze({ id, key: 'monster-slime-' + id, path: 'assets/monsters/slime/' + file, loop });
const slimeAnimations = Object.freeze({
  idle: animation('idle', 'parado_01.webp', true),
  walking: animation('walking', 'slime_movimento_frame_02_webp.webp', true),
  attack: animation('attack', 'slime_ataque_frame_02.webp', false),
  death: animation('death', 'slime_morte_frame_02.webp', false)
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

  // Valores provisórios de balanceamento. O spawn permanece bloqueado até
  // os spritesheets 8x4 serem adicionados e integrados ao renderer.
  orc: Object.freeze({
    id: 'orc',
    name: 'Orc da Clava',
    category: 'monster',
    spawnable: false,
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
    deathDurationMs: 850,
    visual: Object.freeze({
      enabled: false,
      scale: 0.72,
      shadowScale: 1.7,
      originX: 0.5,
      originY: 0.92,
      animations: Object.freeze({})
    })
  })
});

export function getMonsterDefinition(id) { return MONSTER_DEFINITIONS[id] || null; }
