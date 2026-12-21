import { getMonsterDropTable } from '../../data/monsters/drop-tables.js';
import { getMonsterGoldReward } from '../../data/economy/gold-rewards.js';
import { isWaifuQuality } from '../../data/waifus/classification.js';
import { getWaifuDefinition } from '../../data/waifus/catalog.js';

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

/** Avalia drops por espécie; a qualidade só é sorteada quando a carta cai. */
export function rollMonsterDrops(speciesId, { random = Math.random } = {}) {
  if (typeof random !== 'function') throw new TypeError('random precisa ser uma função.');
  const table = getMonsterDropTable(speciesId);
  const results = [];
  for (const entry of table) {
    if (randomUnit(random) >= entry.chance) continue;
    if (entry.kind === 'waifu-card') {
      if (!getWaifuDefinition(entry.waifuId)) throw new Error('Waifu sem cadastro no catálogo: ' + entry.waifuId);
      results.push(Object.freeze({
        kind: entry.kind, dropId: entry.id, waifuId: entry.waifuId,
        name: entry.name, quality: resolveWeightedQuality(entry.qualityWeights, random)
      }));
      continue;
    }
    results.push(Object.freeze({
      kind: entry.kind,
      dropId: entry.id,
      ...(entry.itemId ? { itemId: entry.itemId } : {}),
      ...(entry.name ? { name: entry.name } : {})
    }));
  }
  const gold = getMonsterGoldReward(speciesId);
  if (gold > 0) results.push(Object.freeze({ kind: 'gold', dropId: speciesId + '-gold', amount: gold }));
  return Object.freeze(results);
}
