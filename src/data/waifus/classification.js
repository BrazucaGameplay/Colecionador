/** Qualidade individual sorteada na aquisição; a raridade já está incorporada à arte final da carta. */
export const WAIFU_QUALITIES = Object.freeze({
  D: Object.freeze({ id: 'D', name: 'Plebeia', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_D.webp' }),
  C: Object.freeze({ id: 'C', name: 'Nobre', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_C.webp' }),
  B: Object.freeze({ id: 'B', name: 'Dama', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_B.webp' }),
  A: Object.freeze({ id: 'A', name: 'Princesa', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_A.webp' }),
  S: Object.freeze({ id: 'S', name: 'Rainha', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_S.webp' })
});
export const WAIFU_QUALITY_IDS = Object.freeze(Object.values(WAIFU_QUALITIES).map(({ id }) => id));
export function isWaifuQuality(value) { return WAIFU_QUALITY_IDS.includes(value); }
export function getWaifuQuality(value) { return WAIFU_QUALITIES[value] || null; }
export function getWaifuCardDisplayName(qualityId, speciesName) {
  const species = String(speciesName || '').trim();
  if (!species) return 'Waifu';
  const title = getWaifuQuality(qualityId)?.name || 'Waifu';
  return title + ' ' + species;
}


/** Multiplicador dos valores-base da carta; raridade não participa do cálculo. */
export const WAIFU_QUALITY_MULTIPLIERS = Object.freeze({
  D: 1,
  C: 1.10,
  B: 1.12,
  A: 1.15,
  S: 1.20
});

export function getWaifuQualityMultiplier(qualityId) {
  return WAIFU_QUALITY_MULTIPLIERS[qualityId] ?? WAIFU_QUALITY_MULTIPLIERS.D;
}

export function scaleWaifuBaseValue(value, qualityId) {
  const base = Number(value);
  if (!Number.isFinite(base)) return 0;
  return Number((base * getWaifuQualityMultiplier(qualityId)).toFixed(2));
}
