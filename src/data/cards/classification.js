/** Classificação única das cartas: raridade visual e qualidade individual são dimensões independentes. */
export const CARD_RARITIES = Object.freeze({
  comum: Object.freeze({ id: 'comum', name: 'Comum', frame: 'bronze', frameColor: '#CD7F32' }),
  incomum: Object.freeze({ id: 'incomum', name: 'Incomum', frame: 'prata', frameColor: '#C0C0C0' }),
  raro: Object.freeze({ id: 'raro', name: 'Raro', frame: 'ouro', frameColor: '#D4AF37' }),
  epico: Object.freeze({ id: 'epico', name: 'Épico', frame: 'esmeralda', frameColor: '#50C878' }),
  lendario: Object.freeze({ id: 'lendario', name: 'Lendário', frame: 'diamante', frameColor: '#B9D7F5' })
});
export const CARD_RARITY_LIST = Object.freeze(Object.values(CARD_RARITIES));
export function getCardRarity(value) {
  const normalized = String(value || 'Comum').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return CARD_RARITIES[normalized] || CARD_RARITIES.comum;
}
