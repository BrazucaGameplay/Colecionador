export const PLAYER_ATTRIBUTES = Object.freeze({
  strength: Object.freeze({ label: 'Força', description: 'Ataque e penetração', effects: Object.freeze({ attack: 0, penetration: 0 }) }),
  vitality: Object.freeze({ label: 'Vitalidade', description: 'Defesa, vida, recuperação de vida e energia máxima', effects: Object.freeze({ defense: 0, maxHealth: 0, healthRegen: 0, maxEnergy: 0 }) }),
  agility: Object.freeze({ label: 'Agilidade', description: 'Ataque, velocidade de ataque e movimento', effects: Object.freeze({ attack: 0, attackSpeed: 0, movementSpeed: 0 }) }),
  innerPower: Object.freeze({ label: 'Poder Interno', description: 'Poder da habilidade e recuperação de energia', effects: Object.freeze({ skillPower: 0, energyRegen: 0 }) })
});

export const ATTRIBUTE_KEYS = Object.freeze(Object.keys(PLAYER_ATTRIBUTES));
export const DEFAULT_PLAYER_ATTRIBUTES = Object.freeze(Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key, 0])));

// Valores de conversão intencionalmente neutros até a etapa de balanceamento.
export const ATTRIBUTE_SCALING = PLAYER_ATTRIBUTES;
export const DEFAULT_SKILL_POWER = 1;
