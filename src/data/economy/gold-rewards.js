/** Recompensas fixas de Gold por inimigo derrotado. Valores inteiros e centralizados para balanceamento. */
export const MONSTER_GOLD_REWARDS = Object.freeze({
  slime: 25,
  goblin: 50,
  orc: 75,
  'lobo-invernal': 125,
  'ice-golem': 200
});

export const BOSS_GOLD_REWARDS = Object.freeze({
  'sentinela-caido': 1500,
  'guardiao-do-pantano': 2400,
  'guardiao-da-floresta': 3000,
  'gigante-de-gelo-anciao': 6000,
  'northern-gothic-war-chieftain': 9000
});

export function getMonsterGoldReward(speciesId) {
  return MONSTER_GOLD_REWARDS[speciesId] || 0;
}

export function getBossGoldReward(bossId) {
  return BOSS_GOLD_REWARDS[bossId] || 0;
}
