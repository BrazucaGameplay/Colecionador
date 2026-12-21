import { getWaifuDropTable } from '../../data/waifus/drop-tables.js';
import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { isWaifuQuality } from '../../data/waifus/classification.js';
import { getBossGoldReward } from '../../data/economy/gold-rewards.js';

function randomUnit(random) {
  const value = Number(random());
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError('A função aleatória deve retornar um número no intervalo [0, 1).');
  }
  return value;
}

function resolveWeightedQuality(weights, random) {
  const total = weights.reduce((sum, entry) => sum + entry.weight, 0);
  if (total !== 100 || weights.some(entry => !isWaifuQuality(entry.quality) || !Number.isFinite(entry.weight) || entry.weight < 0)) {
    throw new Error('Pesos de qualidade inválidos: a soma deve ser exatamente 100.');
  }
  const ticket = randomUnit(random) * total;
  let cumulative = 0;
  for (const entry of weights) {
    cumulative += entry.weight;
    if (ticket < cumulative) return entry.quality;
  }
  return weights.at(-1).quality;
}

/** Avalia exclusivamente a tabela de drops de waifu do Boss indicado. */
export function rollBossDrops(bossId, { random = Math.random } = {}) {
  if (typeof random !== 'function') throw new TypeError('random precisa ser uma função.');
  if (typeof bossId !== 'string' || !bossId) return Object.freeze([]);
  const table = getWaifuDropTable('boss:' + bossId);
  const results = [];
  for (const entry of table) {
    if (randomUnit(random) >= entry.chance) continue;
    if (entry.kind !== 'waifu-card' || !getWaifuDefinition(entry.waifuId)) {
      throw new Error('Drop de Boss referencia uma waifu sem cadastro: ' + entry.waifuId);
    }
    results.push(Object.freeze({
      kind: 'waifu-card',
      dropId: entry.id,
      waifuId: entry.waifuId,
      name: entry.name,
      quality: resolveWeightedQuality(entry.qualityWeights, random)
    }));
  }
  // Todo Boss derrotado concede um Colar de Diamantes, um Troféu Boss e sua recompensa fixa de Gold.
  results.push(Object.freeze({ kind: 'item', dropId: bossId + '-diamond-necklace', itemId: 'diamond-necklace', name: 'Colar de Diamantes' }));
  results.push(Object.freeze({ kind: 'item', dropId: bossId + '-boss-trophy', itemId: 'boss-trophy', name: 'Troféu Boss' }));
  if (bossId === 'northern-gothic-war-chieftain') {
    results.push(Object.freeze({ kind: 'item', dropId: bossId + '-ice-heart', itemId: 'ice-heart', name: 'Coração de Gelo' }));
  }
  if (bossId === 'guardiao-do-pantano') {
    results.push(Object.freeze({ kind: 'item', dropId: bossId + '-swamp-watcher-eye', itemId: 'swamp-watcher-eye', name: 'Olho' }));
  }
  const gold = getBossGoldReward(bossId);
  if (gold > 0) results.push(Object.freeze({ kind: 'gold', dropId: bossId + '-gold', amount: gold }));
  return Object.freeze(results);
}
