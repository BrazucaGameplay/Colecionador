/**
 * Classificações independentes das cartas de waifus.
 * Raridade é fixa por personagem; qualidade é sorteada uma vez por aquisição.
 */
export const WAIFU_RARITIES = Object.freeze({
  COMMON: Object.freeze({ id: 'common', name: 'Comum', code: 'N', symbol: 'circle', symbolAsset: null }),
  RARE: Object.freeze({ id: 'rare', name: 'Rara', code: 'R', symbol: 'diamond', symbolAsset: null }),
  EPIC: Object.freeze({ id: 'epic', name: 'Épica', code: 'É', symbol: 'star', symbolAsset: null }),
  LEGENDARY: Object.freeze({ id: 'legendary', name: 'Lendária', code: 'L', symbol: 'crown', symbolAsset: null }),
  MYTHICAL: Object.freeze({ id: 'mythical', name: 'Mítica', code: 'M', symbol: 'celestial-star', symbolAsset: null })
});

export const WAIFU_QUALITIES = Object.freeze({
  D: Object.freeze({ id: 'D', name: 'Plebeia', frameAsset: 'assets/cards/waifus/frames/moldura_pebleia.webp', symbolAsset: 'assets/cards/waifus/frames/simbolo_raridade_D.webp' }),
  C: Object.freeze({ id: 'C', name: 'Nobre', frameAsset: 'assets/cards/waifus/frames/moldura_nobre.webp', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_C.webp' }),
  B: Object.freeze({ id: 'B', name: 'Dama', frameAsset: 'assets/cards/waifus/frames/moldura_dama.webp', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_B.webp' }),
  A: Object.freeze({ id: 'A', name: 'Princesa', frameAsset: 'assets/cards/waifus/frames/moldura_princesa.webp', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_A.webp' }),
  S: Object.freeze({ id: 'S', name: 'Rainha', frameAsset: 'assets/cards/waifus/frames/moldura_rainha.webp', symbolAsset: 'assets/cards/waifus/frames/simbolo_qualidade_S.webp' })
});

export const WAIFU_RARITY_IDS = Object.freeze(Object.values(WAIFU_RARITIES).map(({ id }) => id));
export const WAIFU_QUALITY_IDS = Object.freeze(Object.values(WAIFU_QUALITIES).map(({ id }) => id));

export function isWaifuRarity(value) { return WAIFU_RARITY_IDS.includes(value); }
export function isWaifuQuality(value) { return WAIFU_QUALITY_IDS.includes(value); }
export function getWaifuRarity(value) { return Object.values(WAIFU_RARITIES).find(item => item.id === value) || null; }
export function getWaifuQuality(value) { return WAIFU_QUALITIES[value] || null; }
