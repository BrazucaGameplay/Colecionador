export const STATUE_REQUIRED_CARDS = 20;

export function normalizeStatueOffering(offering = {}) {
  const rawCount = Math.max(0, Math.floor(Number(offering?.offeredCount) || 0));
  return { offeredCount: rawCount % STATUE_REQUIRED_CARDS };
}

export function advanceStatueOffering(offering, addedCards) {
  const { offeredCount } = normalizeStatueOffering(offering);
  const remainingCards = STATUE_REQUIRED_CARDS - offeredCount;
  if (!Number.isInteger(addedCards) || addedCards < 1 || addedCards > remainingCards) {
    throw new RangeError('Quantidade de cartas inválida para a oferenda atual.');
  }
  const nextCount = offeredCount + addedCards;
  return nextCount === STATUE_REQUIRED_CARDS
    ? { offeredCount: 0, rewarded: true }
    : { offeredCount: nextCount, rewarded: false };
}

const DEMON_RARITY = Object.freeze({ Comum: 0, Incomum: 1, Raro: 2, Épico: 3, Lendário: 4 });
const DEMON_QUALITY = Object.freeze({ D: 0, C: 1, B: 2, A: 3, S: 4, Plebeia: 0, Nobre: 1, Dama: 2, Princesa: 3, Rainha: 4 });
export function getDemonCoinValue({ rarity, quality } = {}) {
  const r = DEMON_RARITY[rarity], q = DEMON_QUALITY[quality];
  return 1 + (r === undefined ? 0 : r) + (q === undefined ? 0 : q);
}
