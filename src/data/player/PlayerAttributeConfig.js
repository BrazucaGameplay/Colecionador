export const PLAYER_ATTRIBUTES = Object.freeze({
  strength: Object.freeze({
    label: 'Força',
    description: 'Aumenta Ataque e Penetração.',
    effects: Object.freeze({ attack: 10, penetration: 2 })
  }),
  vitality: Object.freeze({
    label: 'Vitalidade',
    description: 'Aumenta Defesa, Vida máxima, Recuperação de vida e Energia máxima.',
    effects: Object.freeze({ defense: 5, maxHealth: 50, healthRegen: 2, maxEnergy: 10 })
  }),
  agility: Object.freeze({
    label: 'Agilidade',
    description: 'Aumenta Ataque, Velocidade de ataque, Velocidade de movimento e Energia máxima (+1 por ponto).',
    effects: Object.freeze({ attack: 2, attackSpeed: 0.015, movementSpeed: 0.01, maxEnergy: 1 })
  }),
  innerPower: Object.freeze({
    label: 'Poder Interno',
    description: 'Aumenta Poder da Habilidade em 10%, Recuperação de energia e Energia máxima (+1 por ponto).',
    effects: Object.freeze({ skillPower: 0.1, energyRegen: 1, maxEnergy: 1 })
  })
});

export const ATTRIBUTE_KEYS = Object.freeze(Object.keys(PLAYER_ATTRIBUTES));
export const DEFAULT_PLAYER_ATTRIBUTES = Object.freeze(Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key, 0])));

export const DERIVED_STAT_LABELS = Object.freeze({
  attack: 'Ataque',
  defense: 'Defesa',
  penetration: 'Penetração',
  attackSpeed: 'Velocidade de ataque',
  movementSpeed: 'Velocidade de movimento',
  maxHealth: 'Vida máxima',
  maxEnergy: 'Energia máxima',
  healthRegen: 'Recuperação de vida',
  energyRegen: 'Recuperação de energia',
  tenacity: 'Tenacidade',
  skillPower: 'Poder da Habilidade'
});

export const DEFAULT_SKILL_POWER = 1;
