/** Catálogo de itens utilizáveis. IDs são persistidos no inventário. */
export const ITEM_CATALOG = Object.freeze({
  rose: Object.freeze({ id: 'rose', name: 'Rosa', description: 'Dê de presente a uma waifu e ganhe 1 EXP de intimidade.', giftExperience: 1, iconAsset: 'assets/items/rose.webp', stackable: true }),
  'diamond-necklace': Object.freeze({ id: 'diamond-necklace', name: 'Colar de Diamantes', description: 'Um presente raro dos Bosses. Dê a uma waifu e ganhe 10 EXP de intimidade.', giftExperience: 10, iconAsset: 'assets/items/diamond-necklace.webp', stackable: true }),
  'health-potion': Object.freeze({ id: 'health-potion', name: 'Poção de Vida', description: 'Restaura 250 pontos de vida.', healthRestore: 250, shopPrice: 50, iconAsset: 'assets/items/pocao-vida.webp', stackable: true }),
  'energy-potion': Object.freeze({ id: 'energy-potion', name: 'Poção de Energia', description: 'Restaura 25 pontos de energia.', energyRestore: 25, shopPrice: 35, iconAsset: 'assets/items/pocao-energia.webp', stackable: true }),
  'ice-heart': Object.freeze({ id: 'ice-heart', name: 'Coração de Gelo', description: 'Item sem efeito ativo ou passivo.', iconAsset: 'assets/items/coracao-congelado.webp', stackable: true }),
  'swamp-watcher-eye': Object.freeze({ id: 'swamp-watcher-eye', name: 'Olho', description: 'Item sem efeito ativo ou passivo.', iconAsset: 'assets/items/olho-vigia-do-pantano.webp', stackable: true }),
  key: Object.freeze({ id: 'key', name: 'Chave', description: 'Item disponível na loja.', shopPrice: 1000, iconAsset: 'assets/items/chave.webp', stackable: true }),
  'boss-trophy': Object.freeze({ id: 'boss-trophy', name: 'Troféu Boss', description: 'Item sem efeito ativo ou passivo.', iconAsset: 'assets/items/trofeu-boss.webp', stackable: true }),
  'demon-coin': Object.freeze({ id: 'demon-coin', name: 'Moeda Demoníaca', description: 'Moeda obtida ao sacrificar cartas no altar.', iconAsset: 'assets/items/moeda-demoniaca.webp', stackable: true })
});
export function getItemDefinition(itemId) { return ITEM_CATALOG[itemId] || null; }
