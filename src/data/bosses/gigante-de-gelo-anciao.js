const asset = (state, direction, file) => Object.freeze({ key: 'boss-gigante-de-gelo-anciao-' + state + '-' + direction, path: 'assets/bosses/gigante-de-gelo-anciao/' + file });
const directional = (state, files) => Object.freeze(Object.fromEntries(Object.entries(files).map(([direction, file]) => [direction, asset(state, direction, file)])));
const runSouth = asset('run', 'south', 'corrida_frente.png');
const stats = Object.freeze({ attack: 175, defense: 95, penetration: 0, attackSpeed: 1.5, movementSpeed: 0.8, maxHealth: 4000, maxEnergy: 100, healthRegen: 2, energyRegen: 1, tenacity: 80 });
export const GIGANTE_DE_GELO_ANCIAO_BOSS = Object.freeze({
  id: 'gigante-de-gelo-anciao', category: 'boss', name: 'Gigante de Gelo Ancião', unique: true, speed: 200, attackRangeMeters: 8, visualScaleMultiplier: 2,
  bestiary: Object.freeze({ name: 'Gigante de Gelo Ancião', description: 'Uma criatura colossal e ancestral que domina as terras congeladas da Ilha Glacial. Seu porte imponente e seus ataques corpo a corpo fazem dele uma presença temida por qualquer aventureiro que ouse atravessar seu território.', cardAsset: 'assets/cards/bosses/gigante_de_gelo_anciao.webp' }),
  stats, experience: 20000, collision: Object.freeze({ radius: 48 }), deathDurationMs: 667,
  behavior: Object.freeze({ kind: 'basic-melee', attacks: Object.freeze(['basic-attack']) }),
  basicAttack: Object.freeze({ id: 'basic-attack', kind: 'melee', name: 'Golpe do Colosso', bestiaryDescription: 'O Gigante de Gelo Ancião ergue seus braços enormes e desfere um golpe corpo a corpo devastador, usando sua força colossal para esmagar quem se aproxima.', animation: Object.freeze({
    key: 'boss-gigante-de-gelo-anciao-basic-attack',
    path: 'assets/bosses/gigante-de-gelo-anciao/skills/ataque-basico/',
    frames: Object.freeze(['003', '004', '005', '006', '007', '008', '009', '010', '011', '012', '013', '014', '015', '016']),
    frameSize: Object.freeze({ width: 256, height: 256 }), frameRate: 12, repeat: 0
  }) }),
  activity: Object.freeze({ activation: 'within-combat-radius', combatRadius: 900, aiEnabledOutsideCombatRadius: false }),
  animation: Object.freeze({
    directions: 4, directionNames: Object.freeze(['north', 'south', 'east', 'west']),
    frameSize: Object.freeze({ width: 256, height: 256 }),
    states: Object.freeze({
      idle: Object.freeze({ kind: 'spritesheet-frame', directional: false, frame: 0 }),
      run: Object.freeze({ kind: 'spritesheet', directional: true, frames: 8, frameRate: 12, repeat: -1 }),
      combat: Object.freeze({ kind: 'spritesheet', directional: true, frames: 8, frameRate: 16, repeat: 0 }),
      death: Object.freeze({ kind: 'spritesheet', directional: false, frames: 8, frameRate: 12, repeat: 0 })
    })
  }),
  assets: Object.freeze({
    idle: Object.freeze({ south: runSouth }),
    run: directional('run', { north: 'corrida_costas.png', south: 'corrida_frente.png', east: 'corrida_direita.png', west: 'corrida_esquerda.png' }),
    combat: directional('combat', { north: 'combate_costas.png', south: 'combate_frente.png', east: 'combate_direita.png', west: 'combate_esquerda.png' }),
    death: Object.freeze({ south: asset('death', 'south', 'morte_frente.png') }), card: null
  })
});
