const idle = Object.freeze({ key: 'boss-guardiao-do-pantano-idle', path: 'assets/bosses/guardiao-do-pantano/idle/parado.webp' });
const directionalAssets = (state, files) => Object.freeze(Object.fromEntries(
  Object.entries(files).map(([direction, file]) => [direction, Object.freeze({
    key: 'boss-guardiao-do-pantano-' + state + '-' + direction,
    path: 'assets/bosses/guardiao-do-pantano/' + state + '/' + file
  })])
));
const stats = Object.freeze({
  attack: 180, defense: 85, penetration: 0, attackSpeed: 1,
  movementSpeed: 1, maxHealth: 3000, maxEnergy: 100, healthRegen: 1, energyRegen: 1, tenacity: 70
});
export const GUARDIAO_DO_PANTANO_BOSS = Object.freeze({
  id: 'guardiao-do-pantano', category: 'boss', name: 'Guardião do Pântano', unique: true, speed: 200, attackRangeMeters: 20,
  bestiary: Object.freeze({ name: 'Guardião do Pântano', description: 'Nas águas turvas ao norte da Nova Ilha, o Guardião do Pântano protege um território moldado pela umidade e pela energia ancestral. Ele mantém invasores à distância com projéteis de energia e transforma o terreno ao redor em um campo pantanoso que pune quem insiste em avançar.' , cardAsset: 'assets/cards/bosses/guardião_do_pantano.webp' }),
  stats, experience: 10000, collision: Object.freeze({ radius: 24 }), deathDurationMs: 650,
  behavior: Object.freeze({ kind: 'basic-ranged', attacks: Object.freeze(['green-orb']) }),
  basicAttack: Object.freeze({ id: 'green-orb', kind: 'green-orb', range: 1500, chargeMs: 850, projectileSpeed: 700 }),
  abilities: Object.freeze([Object.freeze({ id: 'swamp-field', name: 'Campo do Pântano', bestiaryDescription: 'Invoca uma área de energia pantanosa que envolve os inimigos e os fere continuamente enquanto permanecerem em seu interior.', radius: 700, range: 1500, damagePerTick: 3, tickIntervalMs: 1000, durationMs: 8000, cooldownMs: 10000,
    animation: Object.freeze({
      key: 'boss-guardiao-do-pantano-field',
      animationKey: 'boss-guardiao-do-pantano-swamp-field',
      path: 'assets/bosses/guardiao-do-pantano/skills/habilidade-01/',
      frames: Object.freeze(["004","005","006","007","008","012","014","015","016","017","020","021","022","023","025","027","028","030","031"]),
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
      key: 'boss-guardiao-do-pantano-combat-south',
      path: 'assets/bosses/guardiao-do-pantano/combat/combate.webp'
    }) }),
    card: null
  })
});
