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

const goblinXamaSheet = (id, file, frameRate, loop, durationMs = 0) => Object.freeze({
  id, key: 'monster-goblin-xama-' + id, path: 'assets/monsters/globin_xama/' + file,
  frameWidth: 156, frameHeight: 156, frameCount: 8, frameRate, loop, durationMs,
  directionRows: Object.freeze({ south: 0, west: 1, east: 2, north: 3 }), requireAlpha: true
});
const goblinXamaAnimations = Object.freeze({
  idle: goblinXamaSheet('ritual', 'goblin_xama_ritual_156px_transparente.webp', 6, true),
  walking: goblinXamaSheet('running', 'goblin_xama_corrida_156px_transparente.webp', 12, true),
  attack: goblinXamaSheet('battle', 'goblin_xama_batalha_156px_transparente.webp', 10, false, 800),
  death: goblinXamaSheet('death', 'goblin_xama_morte_156px_transparente.webp', 8, false, 1000)
});

const goblinAnimations = Object.freeze({
  idle: goblinStatic('idle', 'idle.png'),
  walking: goblinDirectionalSheet('running', goblinDirections('corrida'), 12, true),
  attack: goblinDirectionalSheet('dagger', goblinDirections('lancar_adaga'), 12, false, 667),
  death: goblinDirectionalSheet('dying', goblinDirections('morte'), 8, false, 1000)
});

// O Lobo Invernal usa 3 estados em tiras horizontais independentes: 11 quadros de 128 × 128 por direção.
const loboInvernalSheet = (id, files, frameRate, loop, durationMs = 0) => Object.freeze({
  id, key: 'monster-lobo-invernal-' + id, path: 'assets/monsters/lobo-de-gelo/',
  frameWidth: 128, frameHeight: 128, frameCount: 11, frameRate, loop, durationMs,
  requireAlpha: true, directionFiles: Object.freeze(files)
});
const loboInvernalDirections = prefix => Object.freeze({
  south: prefix + '_south.webp', west: prefix + '_west.webp',
  east: prefix + '_east.webp', north: prefix + '_north.webp'
});
const loboInvernalAnimations = Object.freeze({
  idle: loboInvernalSheet('idle', loboInvernalDirections('Idle'), 8, true),
  walking: loboInvernalSheet('running', loboInvernalDirections('Running'), 12, true),
  attack: loboInvernalSheet('frost-lunge', loboInvernalDirections('Frost_Lunge'), 11, false, 1000)
});

// As quatro folhas do Gigante de Gelo usam 8 direções × 8 quadros, em células 128 × 128.
const ICE_GOLEM_DIRECTION_ROWS = Object.freeze({
  south: 0, southeast: 1, east: 2, northeast: 3,
  north: 4, northwest: 5, west: 6, southwest: 7
});
const iceGolemSheet = (id, file, frameRate, loop, durationMs = 0) => Object.freeze({
  id, key: 'monster-ice-golem-' + id, path: 'assets/monsters/ice-golem/' + file,
  frameWidth: 128, frameHeight: 128, frameCount: 8, sheetRows: 8, directionCount: 8,
  directionRows: ICE_GOLEM_DIRECTION_ROWS, frameRate, loop, durationMs,
  margin: 0, spacing: 0, requireAlpha: true
});
const iceGolemAnimations = Object.freeze({
  idle: iceGolemSheet('idle', 'parado.webp', 6, true),
  walking: iceGolemSheet('walking', 'correndo.webp', 12, true),
  attack: iceGolemSheet('attack', 'combate.webp', 12, false, 667),
  death: iceGolemSheet('death', 'morte.webp', 12, false, 667)
});

export const MONSTER_DEFINITIONS = Object.freeze({
  slime: Object.freeze({
    id: 'slime', name: 'Slime', rarity: 'Comum', maxHealth: 350, speed: 180, defense: 45,
    stats: Object.freeze({
      attack: 60, defense: 45, penetration: 0, attackSpeed: 1,
      movementSpeed: 1, maxHealth: 350, maxEnergy: 20,
      healthRegen: 0, energyRegen: 0, tenacity: 0
    }),
    experience: 100, drops: getMonsterDropTable('slime'),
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
    maxHealth: 850,
    speed: 180,
    defense: 65,
    stats: Object.freeze({
      attack: 55,
      defense: 65,
      penetration: 0,
      attackSpeed: 0.8,
      movementSpeed: 0.85,
      maxHealth: 700,
      maxEnergy: 20,
      healthRegen: 0.2,
      energyRegen: 0,
      tenacity: 0
    }),
    experience: 250,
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
    maxHealth: 500,
    speed: 65,
    defense: 50,
    stats: Object.freeze({
      attack: 70,
      defense: 50,
      penetration: 0,
      attackSpeed: 0.8,
      movementSpeed: 0.85,
      maxHealth: 500,
      maxEnergy: 20,
      healthRegen: 0.2,
      energyRegen: 0,
      tenacity: 0
    }),
    experience: 200,
    drops: getMonsterDropTable('goblin'),
    bestiary: Object.freeze({
      description: 'Um goblin ágil que percorre o pântano armado com adagas. Ataca aventureiros que invadem seu território.',
      cardAsset: 'assets/cards/monsters/goblin/globin.webp'
    }),
    collision: Object.freeze({ radius: 22 }),
    attackRangeMeters: 2,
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

  'goblin-xama': Object.freeze({
    id: 'goblin-xama', name: 'Goblin Xamã', rarity: 'Comum', category: 'monster', spawnable: true,
    maxHealth: 650, speed: 180, defense: 35,
    stats: Object.freeze({
      attack: 85, defense: 35, penetration: 0, attackSpeed: 1.0,
      movementSpeed: 0.72, maxHealth: 650, maxEnergy: 80,
      healthRegen: 0.25, energyRegen: 0.4, tenacity: 0
    }),
    experience: 350, drops: getMonsterDropTable('goblin-xama'),
    bestiary: Object.freeze({
      description: 'Um goblin conjurador que realiza rituais e ataca à distância com esferas de energia roxa.',
      cardAsset: 'assets/cards/monsters/globin-xama/globin_xama_630x945.webp'
    }),
    collision: Object.freeze({ radius: 22 }), attackRangeMeters: 10, deathDurationMs: 1000,
    visual: Object.freeze({
      enabled: true, scale: 1.75, shadowScale: 1.7, originX: 0.5, originY: 0.92,
      attackDurationMs: 800, animations: goblinXamaAnimations
    })
  }),

  'lobo-invernal': Object.freeze({
    id: 'lobo-invernal', name: 'Lobo Invernal', rarity: 'Comum',
    category: 'monster', spawnable: true,
    maxHealth: 1000, speed: 180, defense: 40,
    stats: Object.freeze({
      attack: 70, defense: 40, penetration: 0, attackSpeed: 1.05,
      movementSpeed: 1.1, maxHealth: 1000, maxEnergy: 20,
      healthRegen: 0.2, energyRegen: 0
    }),
    experience: 500,
    drops: getMonsterDropTable('lobo-invernal'),
    bestiary: Object.freeze({
      name: 'Lobo de Gelo',
      description: 'Um lobo ágil que avança contra o alvo com uma investida.',
      cardAsset: 'assets/cards/monsters/lobo-de-gelo/lobo_gelo.webp'
    }),
    collision: Object.freeze({ radius: 20 }),
    deathDurationMs: 600,
    visual: Object.freeze({
      enabled: true, scale: 3, shadowScale: 1.6,
      originX: 0.5, originY: 0.75, attackDurationMs: 1000,
      animations: loboInvernalAnimations
    })
  }),

  'ice-golem': Object.freeze({
    id: 'ice-golem', name: 'Gigante de Gelo', rarity: 'Comum', category: 'monster', spawnable: true,
    maxHealth: 3000, speed: 180, defense: 65,
    stats: Object.freeze({
      attack: 65, defense: 65, penetration: 0, attackSpeed: 0.65,
      movementSpeed: 0.62, maxHealth: 3000, maxEnergy: 30,
      healthRegen: 0.15, energyRegen: 0.1, tenacity: 5
    }),
    experience: 1000, drops: getMonsterDropTable('ice-golem'),
    bestiary: Object.freeze({
      description: 'Um gigante colossal de gelo que avança lentamente e golpeia com força devastadora.',
      cardAsset: 'assets/cards/monsters/golem_de_gelo/gigante_de_gelo.webp'
    }),
    collision: Object.freeze({ radius: 28 }), deathDurationMs: 667,
    visual: Object.freeze({
      enabled: true, scale: 1.8, shadowScale: 2, originX: 0.5, originY: 0.92,
      attackDurationMs: 667, animations: iceGolemAnimations
    })
  })
});

export function getMonsterDefinition(id) { return MONSTER_DEFINITIONS[id] || null; }
