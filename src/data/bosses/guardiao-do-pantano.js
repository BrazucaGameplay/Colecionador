// O ID legado é preservado para manter descoberta, encontro e respawn dos saves existentes.
const idle = Object.freeze({
  key: 'boss-guardiao-do-pantano-idle',
  path: 'assets/bosses/guardiao-do-pantano/vigia_parado.webp'
});
const combat = Object.freeze({
  key: 'boss-guardiao-do-pantano-combat-south',
  path: 'assets/bosses/guardiao-do-pantano/vigia_combate.webp'
});
const stats = Object.freeze({
  attack: 180, defense: 85, penetration: 0, attackSpeed: 1,
  movementSpeed: 0, maxHealth: 3000, maxEnergy: 100, healthRegen: 1, energyRegen: 1, tenacity: 70
});
export const VIGIA_DO_PANTANO_BOSS = Object.freeze({
  id: 'guardiao-do-pantano', category: 'boss', name: 'Vigia do Pântano', unique: true, speed: 0, attackRangeMeters: 20,
  bestiary: Object.freeze({
    name: 'Vigia do Pântano',
    description: 'Boss estacionário que dispara um raio laser roxo pelo olho a cada 1,5 segundo.',
    cardAsset: 'assets/cards/bosses/vigia_do_pântano.webp'
  }),
  stats, experience: 10000, collision: Object.freeze({ radius: 24 }), deathDurationMs: 650,
  behavior: Object.freeze({ kind: 'stationary' }),
  basicAttack: null,
  laserAttack: Object.freeze({
    id: 'eye-laser', name: 'Feixe de Energia',
    description: 'O feixe roxo ignora 100% da Defesa do alvo e causa dano verdadeiro diretamente à Vida.',
    bestiaryDescription: 'O feixe de energia roxo ignora 100% da Defesa do alvo e causa dano verdadeiro diretamente à Vida.',
    cooldownMs: 1500, range: 1500, projectileSpeed: 2800, maxFlightMs: 1800,
    eyeAnchor: Object.freeze({ x: 0, y: 0.78 })
  }),
  abilities: Object.freeze([]),
  activity: Object.freeze({ activation: 'within-combat-radius', combatRadius: 1500, aiEnabledOutsideCombatRadius: false }),
  animation: Object.freeze({
    directions: 1, directionNames: Object.freeze(['south']),
    frameSize: Object.freeze({ width: 128, height: 128 }),
    states: Object.freeze({
      idle: Object.freeze({ kind: 'spritesheet', directional: false, frames: 8, frameRate: 2, repeat: -1 }),
      combat: Object.freeze({ kind: 'static-image', directional: false, frames: 1 })
    })
  }),
  assets: Object.freeze({
    idle: Object.freeze({ south: idle }),
    combat: Object.freeze({ south: combat }),
    card: null
  })
});
