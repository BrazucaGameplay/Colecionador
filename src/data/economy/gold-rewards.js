/** Recompensas fixas de Gold por inimigo derrotado. Valores inteiros e centralizados para balanceamento. */
export const MONSTER_GOLD_REWARDS = Object.freeze({
  slime: 5,
  goblin: 10,
  orc: 15,
  'lobo-invernal': 25,
  'ice-golem': 40
});

export const BOSS_GOLD_REWARDS = Object.freeze({
  'sentinela-caido': 250,
  'guardiao-do-pantano': 400,
  'guardiao-da-floresta': 500,
  'gigante-de-gelo-anciao': 1000,
  'northern-gothic-war-chieftain': 1500
});

export function getMonsterGoldReward(speciesId) {
  return MONSTER_GOLD_REWARDS[speciesId] || 0;
}

export function getBossGoldReward(bossId) {
  return BOSS_GOLD_REWARDS[bossId] || 0;
}
