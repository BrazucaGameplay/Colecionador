/**
 * Definição reutilizável do Boss Ogro.
 * Não contém posição, ilha, estado de encontro nem caminhos de assets.
 */
const freezeStats = Object.freeze({
  attack: 1,
  defense: 1,
  penetration: 1,
  attackSpeed: 1,
  movementSpeed: 1,
  maxHealth: 1,
  maxEnergy: 1,
  healthRegen: 1,
  energyRegen: 1
});

export const OGRE_BOSS = Object.freeze({
  id: 'ogre',
  category: 'boss',
  name: 'Ogro',
  unique: true,
  stats: freezeStats,
  behavior: Object.freeze({
    kind: 'basic-melee',
    attacks: Object.freeze(['basic-attack'])
  }),
  activity: Object.freeze({
    activation: 'within-combat-radius',
    aiEnabledOutsideCombatRadius: false
  }),
  animation: Object.freeze({
    directions: 4,
    directionNames: Object.freeze(['north', 'south', 'east', 'west']),
    states: Object.freeze({
      idle: Object.freeze({ kind: 'static-image', directional: true }),
      run: Object.freeze({ kind: 'spritesheet', directional: true }),
      combat: Object.freeze({ kind: 'spritesheet', directional: true })
    })
  }),
  assets: Object.freeze({
    idle: Object.freeze({ north: null, south: null, east: null, west: null }),
    run: Object.freeze({ north: null, south: null, east: null, west: null }),
    combat: Object.freeze({ north: null, south: null, east: null, west: null }),
    card: null
  })
});
