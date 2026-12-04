export const PLAYER_ATTRIBUTES = Object.freeze({
  strength: Object.freeze({
    label: 'Força',
    description: 'Aumenta Ataque e Penetração.',
    effects: Object.freeze({ attack: 2, penetration: 1 })
  }),
  vitality: Object.freeze({
    label: 'Vitalidade',
    description: 'Aumenta Defesa, Vida máxima, Recuperação de vida e Energia máxima.',
    effects: Object.freeze({ defense: 1, maxHealth: 10, healthRegen: 0.5, maxEnergy: 5 })
  }),
  agility: Object.freeze({
    label: 'Agilidade',
    description: 'Aumenta Ataque, Velocidade de ataque e Velocidade de movimento.',
    effects: Object.freeze({ attack: 1, attackSpeed: 0.05, movementSpeed: 0.03 })
  }),
  innerPower: Object.freeze({
    label: 'Poder Interno',
    description: 'Aumenta Poder da Habilidade e Recuperação de energia.',
    effects: Object.freeze({ skillPower: 0.1, energyRegen: 0.5 })
  }),
  determination: Object.freeze({
    label: 'Determinação',
    description: 'Aumenta Tenacidade e reduz a duração dos efeitos de controle recebidos.',
    effects: Object.freeze({ tenacity: 1 })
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
