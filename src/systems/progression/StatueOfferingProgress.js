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

