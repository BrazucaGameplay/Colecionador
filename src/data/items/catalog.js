/** Catálogo de itens utilizáveis. IDs são persistidos no inventário. */
export const ITEM_CATALOG = Object.freeze({
  rose: Object.freeze({ id: 'rose', name: 'Rosa', description: 'Dê de presente a uma waifu e ganhe 1 EXP de intimidade.', giftExperience: 1, iconAsset: 'assets/items/rose.webp', stackable: true }),
  'diamond-necklace': Object.freeze({ id: 'diamond-necklace', name: 'Colar de Diamantes', description: 'Um presente raro dos Bosses. Dê a uma waifu e ganhe 10 EXP de intimidade.', giftExperience: 10, iconAsset: 'assets/items/diamond-necklace.webp', stackable: true }),
  'health-potion': Object.freeze({ id: 'health-potion', name: 'Poção de Vida Inferior', description: 'Recupera 250 pontos de vida imediatamente.', healthRestore: 250, effects: Object.freeze([{ type: 'restore-resource', resource: 'health', amount: 250 }]), shopPrice: 50, iconAsset: 'assets/items/pocao-inferior.webp', stackable: true }),
  'health-potion-medium': Object.freeze({ id: 'health-potion-medium', name: 'Poção de Vida Média', description: 'Recupera 500 pontos de vida imediatamente.', healthRestore: 500, effects: Object.freeze([{ type: 'restore-resource', resource: 'health', amount: 500 }]), shopPrice: 500, iconAsset: 'assets/items/pocao.webp', stackable: true }),
  'health-potion-superior': Object.freeze({ id: 'health-potion-superior', name: 'Poção de Vida Superior', description: 'Recupera 1.000 pontos de vida imediatamente.', healthRestore: 1000, effects: Object.freeze([{ type: 'restore-resource', resource: 'health', amount: 1000 }]), shopPrice: 1000, iconAsset: 'assets/items/pocao-superior.webp', stackable: true }),
  'maximum-quality-potion': Object.freeze({ id: 'maximum-quality-potion', name: 'Poção de Qualidade Máxima', description: 'A próxima carta adquirida nos próximos 60 segundos terá qualidade máxima.', effects: Object.freeze([{ type: 'guarantee-next-card-quality', quality: 'S', durationMs: 60000 }]), shopPrice: 1000000, iconAsset: 'assets/items/pocao-qualidade-maxima.webp', stackable: true }),
  'energy-potion': Object.freeze({ id: 'energy-potion', name: 'Poção de Energia', description: 'Restaura 25 pontos de energia.', energyRestore: 25, effects: Object.freeze([{ type: 'restore-resource', resource: 'energy', amount: 25 }]), shopPrice: 35, iconAsset: 'assets/items/pocao-energia.webp', stackable: true }),
  'ice-heart': Object.freeze({ id: 'ice-heart', name: 'Coração de Gelo', description: 'Item sem efeito ativo ou passivo.', iconAsset: 'assets/items/coracao-congelado.webp', stackable: true }),
  'swamp-watcher-eye': Object.freeze({ id: 'swamp-watcher-eye', name: 'Olho', description: 'Item sem efeito ativo ou passivo.', iconAsset: 'assets/items/olho-vigia-do-pantano.webp', stackable: true }),
  key: Object.freeze({ id: 'key', name: 'Chave', description: 'Item disponível na loja.', shopPrice: 1000, iconAsset: 'assets/items/chave.webp', stackable: true }),
  'boss-trophy': Object.freeze({ id: 'boss-trophy', name: 'Troféu Boss', description: 'Item sem efeito ativo ou passivo.', iconAsset: 'assets/items/trofeu-boss.webp', stackable: true }),
  'demon-coin': Object.freeze({ id: 'demon-coin', name: 'Moeda Demoníaca', description: 'Moeda obtida ao sacrificar cartas no altar.', iconAsset: 'assets/items/moeda-demoniaca.webp', stackable: true })
});
export function getItemDefinition(itemId) { return ITEM_CATALOG[itemId] || null; }

export function getItemEffects(item) {
  if (!item) return [];
  if (Array.isArray(item.effects)) return item.effects;
  const effects = [];
  if (Number.isFinite(item.healthRestore) && item.healthRestore > 0) effects.push({ type: 'restore-resource', resource: 'health', amount: item.healthRestore });
  if (Number.isFinite(item.energyRestore) && item.energyRestore > 0) effects.push({ type: 'restore-resource', resource: 'energy', amount: item.energyRestore });
  return effects;
}

export function isUsableItem(item) {
  return getItemEffects(item).some(effect =>
    effect?.type === 'restore-resource' ||
    (effect?.type === 'modify-stat' && Number.isFinite(effect.durationMs) && effect.durationMs > 0) ||
    (effect?.type === 'guarantee-next-card-quality' && effect.quality === 'S' && Number.isFinite(effect.durationMs) && effect.durationMs > 0)
  );
}

export function getItemEffectSummary(item) {
  return getItemEffects(item).map(effect => {
    if (effect.type === 'restore-resource') {
      const resource = effect.resource === 'health' ? 'VIDA' : effect.resource === 'energy' ? 'ENERGIA' : '';
      return resource ? '+' + effect.amount + ' ' + resource : '';
    }
    if (effect.type === 'guarantee-next-card-quality') {
      const seconds = Math.max(1, Math.round(effect.durationMs / 1000));
      return 'PRÓXIMA CARTA · QUALIDADE MÁXIMA · ' + seconds + ' S';
    }
    if (effect.type === 'modify-stat') {
      const amount = (effect.value > 0 ? '+' : '') + effect.value + (effect.mode === 'percent' ? '%' : '');
      const duration = Math.max(1, Math.round(effect.durationMs / 60000));
      return amount + ' ' + String(effect.stat || '').toUpperCase() + ' · ' + duration + ' MIN';
    }
    return '';
  }).filter(Boolean).join(' · ');
}
