import { getWaifuDefinition } from "../waifus/catalog.js";

const RARITY_VALUE = Object.freeze({ Comum: 0, Incomum: 1, Raro: 2, Épico: 3, Lendário: 4 });
const QUALITY_VALUE = Object.freeze({ D: 0, C: 1, B: 2, A: 3, S: 4, Plebeia: 0, Nobre: 1, Dama: 2, Princesa: 3, Rainha: 4 });

export function getDemonAltarReward(card) {
  const definition = getWaifuDefinition(card?.waifuId);
  if (!definition?.cardAsset) return 0;
  if (card.quality === "S" || card.quality === "Rainha") return 50;
  return 1 + (RARITY_VALUE[definition.rarity] ?? 0) + (QUALITY_VALUE[card.quality || "D"] ?? 0);
}
