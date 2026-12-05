import { getMonsterDropTable } from './drop-tables.js';

const animation = (id, file, loop) => Object.freeze({ id, key: 'monster-slime-' + id, path: 'assets/monsters/slime/' + file, loop });
const slimeAnimations = Object.freeze({
  idle: animation('idle', 'parado_01.webp', true),
  walking: animation('walking', 'slime_movimento_frame_02_webp.webp', true),
  attack: animation('attack', 'slime_ataque_frame_02.webp', false),
  death: animation('death', 'slime_morte_frame_02.webp', false)
});

// Os quatro spritesheets do Orc usam 8 quadros por direção e 4 linhas.
// Ordem visual das linhas: frente/sul, perfil oeste, perfil leste, costas/norte.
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
  directionRows: Object.freeze({ south: 0, west: 1, east: 2, north: 3 })
});
const orcAnimations = Object.freeze({
  idle: orcSheet('alert', 'alert_sheet.png', 6, true),
  walking: orcSheet('running', 'running_sheet.png', 12, true),
  attack: orcSheet('sword-slash', 'sword_slash_sheet.png', 12, false, 667),
  death: orcSheet('dying', 'dying_sheet.png', 8, false, 1000)
});

const goblinStatic = (id, file) => Object.freeze({
  id, key: 'monster-goblin-' + id, path: 'assets/monsters/globin/' + file
});
const goblinDirectionalSheet = (id, files, frameRate, loop, durationMs = 0) => Object.freeze({
  id,
  key: 'monster-goblin-' + id,
  path: 'assets/monsters/globin/',
  frameWidth: 256,
  frameHeight: 256,
  frameCount: 8,
  frameRate,
  loop,
  durationMs,
  directionFiles: Object.freeze(files)
});
const goblinDirections = prefix => Object.freeze({
  south: prefix + '_frente.png',
  west: prefix + '_esquerda.png',
  east: prefix + '_direita.png',
  north: prefix + '_costas.png'
});
const goblinAnimations = Object.freeze({
  idle: goblinStatic('idle', 'idle.png'),
  walking: goblinDirectionalSheet('running', goblinDirections('corrida'), 12, true),
  attack: goblinDirectionalSheet('dagger', goblinDirections('lancar_adaga'), 12, false, 667),
  death: goblinDirectionalSheet('dying', goblinDirections('morte'), 8, false, 1000)
});

export const MONSTER_DEFINITIONS = Object.freeze({
  slime: Object.freeze({
    id: 'slime', name: 'Slime', rarity: 'Comum', maxHealth: 1, speed: 60, defense: 1,
    stats: Object.freeze({
      attack: 1, defense: 1, penetration: 1, attackSpeed: 1,
      movementSpeed: 1, maxHealth: 1, maxEnergy: 1,
      healthRegen: 1, energyRegen: 1
    }),
    experience: 25, drops: getMonsterDropTable('slime'),
    bestiary: Object.freeze({ description: 'Uma pequena criatura gelatinosa que percorre o mundo em busca de alimento. Seu corpo instável permite que se mova e ataque de maneiras imprevisíveis.', cardAsset: 'assets/cards/monsters/slime/slime.webp' }),
    collision: Object.freeze({ radius: 18 }), deathDurationMs: 600,
    visual: Object.freeze({
      enabled: true, scale: 0.72, shadowScale: 1.5, originX: 0.5, originY: 0.92,
      animations: slimeAnimations
    })
  }),

  // Valores provisórios de balanceamento; podem ser ajustados após validação no Android.
  orc: Object.freeze({
    id: 'orc',
    name: 'Orc',
    rarity: 'Comum',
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
      energyRegen: 0,
      tenacity: 0
    }),
    experience: 45,
    drops: getMonsterDropTable('orc'),
    bestiary: Object.freeze({
      description: 'Um guerreiro orc das regiões selvagens que empunha uma clava pesada. Sua força física representa uma ameaça para aventureiros que se aproximam demais.',
      cardAsset: 'assets/cards/monsters/orc/orc.webp'
    }),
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
  }),

  goblin: Object.freeze({
    id: 'goblin',
    name: 'Goblin',
    rarity: 'Comum',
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
      energyRegen: 0,
      tenacity: 0
    }),
    experience: 45,
    drops: getMonsterDropTable('goblin'),
    bestiary: Object.freeze({
      description: 'Um goblin ágil que percorre o pântano armado com adagas. Ataca aventureiros que invadem seu território.',
      cardAsset: 'assets/cards/monsters/goblin/globin.webp'
    }),
    collision: Object.freeze({ radius: 22 }),
    attackRangeMeters: 10,
    deathDurationMs: 1000,
    visual: Object.freeze({
      enabled: true,
      scale: 1.08,
      shadowScale: 1.7,
      originX: 0.5,
      originY: 0.92,
      attackDurationMs: 667,
      animations: goblinAnimations
    })
  }),

  'ice-golem': Object.freeze({
    id: 'ice-golem',
    name: 'Golem de Gelo',
    rarity: 'Comum',
    category: 'monster',
    spawnable: true,
    maxHealth: 600,
    speed: 42,
    defense: 5,
    stats: Object.freeze({
      attack: 12, defense: 5, penetration: 1, attackSpeed: 0.65,
      movementSpeed: 0.62, maxHealth: 600, maxEnergy: 30,
      healthRegen: 0.15, energyRegen: 0.1, tenacity: 5
    }),
    experience: 0,
    drops: getMonsterDropTable('ice-golem'),
    bestiary: Object.freeze({
      description: 'Um guardião colossal de gelo que avança lentamente e golpeia com força devastadora.',
      cardAsset: 'assets/cards/monsters/golem_de_gelo/golen_de_gelo.webp'
    }),
    collision: Object.freeze({ radius: 28 }),
    deathDurationMs: 667,
    visual: Object.freeze({
      enabled: true, scale: 0.9, shadowScale: 2, originX: 0.5, originY: 0.92,
      attackDurationMs: 667,
      animations: Object.freeze({
        idle: Object.freeze({
          id: 'idle',
          key: 'monster-ice-golem-walking',
          staticFrame: true,
          frameCount: 8,
          directionRows: Object.freeze({ north: 4, west: 6, east: 2, south: 0 })
        }),
        walking: Object.freeze({
          id: 'walking', key: 'monster-ice-golem-walking',
          path: 'assets/monsters/ice-golem/correndo.webp',
          frameWidth: 256, frameHeight: 256, frameCount: 8, sheetRows: 8,
          frameRate: 12, loop: true,
          directionRows: Object.freeze({ north: 4, west: 6, east: 2, south: 0 })
        }),
        death: Object.freeze({
          id: 'death', key: 'monster-ice-golem-death',
          path: 'assets/monsters/ice-golem/morte.webp',
          frameWidth: 256, frameHeight: 256, frameCount: 8, sheetRows: 8,
          frameRate: 12, loop: false, durationMs: 667,
          directionRows: Object.freeze({ north: 4, west: 6, east: 2, south: 0 })
        }),
        attack: Object.freeze({
          id: 'attack', key: 'monster-ice-golem-attack',
          path: 'assets/monsters/ice-golem/combate.webp',
          frameWidth: 256, frameHeight: 256, frameCount: 8, sheetRows: 8,
          frameRate: 12, loop: false, durationMs: 667,
          directionRows: Object.freeze({ north: 4, west: 6, east: 2, south: 0 })
        })
      })
    })
  })
});

export function getMonsterDefinition(id) { return MONSTER_DEFINITIONS[id] || null; }
