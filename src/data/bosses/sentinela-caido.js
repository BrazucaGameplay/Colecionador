const idle = Object.freeze({ key: 'boss-sentinela-caido-idle', path: 'assets/bosses/sentinela-caido/idle/parado.png' });
const directionalAssets = (state, files) => Object.freeze(Object.fromEntries(
  Object.entries(files).map(([direction, file]) => [direction, Object.freeze({
    key: 'boss-sentinela-caido-' + state + '-' + direction,
    path: 'assets/bosses/sentinela-caido/' + state + '/' + file
  })])
));
const freezeStats = Object.freeze({
  attack: 150, defense: 75, penetration: 0, attackSpeed: 1,
  movementSpeed: 1, maxHealth: 5000, maxEnergy: 100, healthRegen: 1, energyRegen: 1, tenacity: 70
});
export const SENTINELA_CAIDO_BOSS = Object.freeze({
  id: 'sentinela-caido', category: 'boss', name: 'Sentinela Caído', unique: true, speed: 200,
  bestiary: Object.freeze({
    name: 'Sentinela Caído',
    description: 'Outrora encarregado de proteger a Caverna de Musgo, na Cordilheira Nefasta, o Sentinela Caído agora enfrenta qualquer intruso que atravesse seu domínio. Seus golpes fazem o solo estremecer, e quanto mais a batalha o enfraquece, mais sua antiga disciplina dá lugar à fúria.',
    cardAsset: 'assets/cards/bosses/sentinela_caido.jpg'
  }),
  stats: freezeStats,
  passives: Object.freeze([Object.freeze({
    id: 'vigor-escalonado', name: 'Vigor Escalonado',
    description: 'Recebe +10 de Vida máxima por nível do jogador, além dos demais atributos calculados.',
    maxHealthPerPlayerLevel: 10
  })]),
  experience: 5000, collision: Object.freeze({ radius: 24 }), deathDurationMs: 650,
  behavior: Object.freeze({ kind: 'basic-melee', attacks: Object.freeze(['basic-attack']) }),
  abilities: Object.freeze([Object.freeze({
    id: 'seismic-stun', kind: 'area-stun', name: 'Impacto Sísmico',
    description: 'O Sentinela Caído permanece imóvel por 2 segundos enquanto sinaliza uma área circular de 3 metros. Ao concluir a preparação, atordoa por 3 segundos os alvos que estiverem dentro da área. Recarga de 8 segundos.',
    bestiaryDescription: 'Concentra energia no solo e provoca uma onda de choque que atinge e atordoa as criaturas próximas.',
    range: 225, radius: 225, castMs: 2000, stunMs: 3000, cooldownMs: 8000
  })]),
  enrage: Object.freeze({
    name: 'Fúria',
    description: 'Quando sua vida fica abaixo de 40%, aumenta sua velocidade de ataque em 50%.',
    bestiaryDescription: 'Quando pressionado em combate, o Sentinela abandona a cautela e passa a atacar com ferocidade ainda maior.',
    healthThreshold: 0.4, attackSpeedMultiplier: 1.5
  }),
  activity: Object.freeze({ activation: 'within-combat-radius', combatRadius: 750, aiEnabledOutsideCombatRadius: false }),
  animation: Object.freeze({
    directions: 4, directionNames: Object.freeze(['north', 'south', 'east', 'west']),
    frameSize: Object.freeze({ width: 68, height: 68 }),
    states: Object.freeze({
      idle: Object.freeze({ kind: 'static-image', directional: false }),
      run: Object.freeze({ kind: 'spritesheet', directional: true, frames: 8, frameRate: 12 }),
      combat: Object.freeze({ kind: 'spritesheet', directional: true, frames: 16, frameRate: 16 })
    })
  }),
  assets: Object.freeze({
    idle: Object.freeze({ north: idle, south: idle, east: idle, west: idle }),
    run: directionalAssets('run', { north: 'correndo_norte.png', south: 'correndo_sul.png', east: 'correndo_leste.png', west: 'correndo_oeste.png' }),
    combat: directionalAssets('combat', { north: 'combate_norte.png', south: 'combate_sul.png', east: 'combate_leste.png', west: 'combate_oeste.png' }),
    card: null
  })
});