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
  id: 'guardiao-da-floresta', category: 'boss', name: 'Guardião do Pântano', unique: true, speed: 200, attackRangeMeters: 20,
  bestiary: Object.freeze({ name: 'Guardião do Pântano', description: 'Um antigo protetor dos pântanos que vigia as terras alagadas e repele invasores com orbes de energia e forças naturais.' , cardAsset: 'assets/cards/bosses/guardião_do_pantano.webp' }),
  stats, experience: 10000, collision: Object.freeze({ radius: 24 }), deathDurationMs: 650,
  behavior: Object.freeze({ kind: 'basic-ranged', attacks: Object.freeze(['green-orb']) }),
  basicAttack: Object.freeze({ id: 'green-orb', kind: 'green-orb', range: 1500, chargeMs: 850, projectileSpeed: 700 }),
  abilities: Object.freeze([Object.freeze({ id: 'swamp-field', name: 'Campo do Pântano', bestiaryDescription: 'Invoca uma área de energia pantanosa que envolve os inimigos e os fere continuamente enquanto permanecerem em seu interior.', radius: 700, range: 1500, damagePerTick: 3, tickIntervalMs: 1000, durationMs: 8000, cooldownMs: 10000 })]),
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
