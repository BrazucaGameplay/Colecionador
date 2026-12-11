/** Catálogo de itens utilizáveis. IDs são persistidos no inventário. */
export const ITEM_CATALOG = Object.freeze({
  rose: Object.freeze({
    id: 'rose',
    name: 'Rosa',
    description: 'Dê de presente a uma waifu e ganhe 1 EXP de intimidade.',
    giftExperience: 1,
    iconAsset: 'assets/items/rose.webp',
    stackable: true
  })
});

export function getItemDefinition(itemId) {
  return ITEM_CATALOG[itemId] || null;
}
