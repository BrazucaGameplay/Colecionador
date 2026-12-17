const idle = Object.freeze({ key: 'boss-guardiao-da-floresta-idle', path: 'assets/bosses/guardiao-da-floresta/idle/parado.webp' });
const directionalAssets = (state, files) => Object.freeze(Object.fromEntries(
  Object.entries(files).map(([direction, file]) => [direction, Object.freeze({
    key: 'boss-guardiao-da-floresta-' + state + '-' + direction,
    path: 'assets/bosses/guardiao-da-floresta/' + state + '/' + file
  })])
));
const stats = Object.freeze({
  attack: 180, defense: 85, penetration: 0, attackSpeed: 1,
  movementSpeed: 1, maxHealth: 3000, maxEnergy: 100, healthRegen: 1, energyRegen: 1, tenacity: 70
});
export const GUARDIAO_DA_FLORESTA_BOSS = Object.freeze({
  id: 'guardiao-da-floresta', category: 'boss', name: 'Guardião da Floresta', unique: true, speed: 200, attackRangeMeters: 20,
  bestiary: Object.freeze({ name: 'Guardião da Floresta', description: 'Na clareira nordeste da Ilha do Bosque, o Guardião da Floresta defende a vegetação que jurou proteger. Além de disparar orbes de energia contra quem se aproxima, convoca raízes e vinhas que irrompem sob os invasores e tornam perigoso permanecer no mesmo lugar.' , cardAsset: 'assets/cards/bosses/guardião_floresta.webp' }),
  stats, experience: 10000, collision: Object.freeze({ radius: 24 }), deathDurationMs: 650,
  behavior: Object.freeze({ kind: 'basic-ranged', attacks: Object.freeze(['green-orb']) }),
  basicAttack: Object.freeze({ id: 'green-orb', kind: 'green-orb', range: 1500, chargeMs: 850, projectileSpeed: 700 }),
  abilities: Object.freeze([Object.freeze({ id: 'swamp-field', name: 'Emboscada de Raízes', bestiaryDescription: 'Faz raízes e vinhas irromperem sob os pés do jogador, permanecendo fixas no local da ativação e causando dano periódico enquanto ele estiver dentro da área.', radius: 700, slowRadius: 700 * (5 / 6), range: 1500, damagePerTick: 3, tickIntervalMs: 1000, slowMultiplier: 0.5, durationMs: 8000, cooldownMs: 10000,
    animation: Object.freeze({
      key: 'boss-guardiao-da-floresta-field',
      animationKey: 'boss-guardiao-da-floresta-swamp-field',
      path: 'assets/bosses/guardiao-da-floresta/skills/habilidade-02/',
      frames: Object.freeze(["001","002","003","004","005","006","007","008","009","010","011","012"]),
      frameRate: 12
    })
  })]),
  activity: Object.freeze({ activation: 'within-combat-radius', combatRadius: 1500, aiEnabledOutsideCombatRadius: false }),
  animation: Object.freeze({
    directions: 4, directionNames: Object.freeze(['north', 'south', 'east', 'west']),
    frameSize: Object.freeze({ width: 128, height: 128 }),
    states: Object.freeze({
      idle: Object.freeze({ kind: 'static-image', directional: false }),
      run: Object.freeze({ kind: 'spritesheet', directional: true, frames: 8, frameRate: 12, repeat: -1 }),
      combat: Object.freeze({ kind: 'spritesheet', directional: false, frames: 8, frameRate: 16, repeat: 0 })
    })
  }),
  assets: Object.freeze({
    idle: Object.freeze({ south: idle }),
    run: directionalAssets('run', {
      north: 'cavaleiro_norte_8frames_128_alpha.webp',
      south: 'cavaleiro_sul_andando_8frames_128_alpha.webp',
      east: 'cavaleiro_leste_8frames_128_alpha.webp',
      west: 'cavaleiro_oeste_8frames_128_alpha.webp'
    }),
    combat: Object.freeze({ south: Object.freeze({
      key: 'boss-guardiao-da-floresta-combat-south',
      path: 'assets/bosses/guardiao-da-floresta/combat/combate.webp'
    }) }),
    card: null
  })
});
