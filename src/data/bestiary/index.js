import { MONSTER_DEFINITIONS } from '../monsters/index.js';
import { BOSS_DEFINITIONS } from '../bosses/index.js';
import { NORTHERN_GOTHIC_WAR_CHIEFTAIN } from '../../systems/bosses/northern-gothic-war-chieftain/definition.js';

function toEntry(definition, category) {
  return Object.freeze({
    id: definition.id,
    category,
    name: definition.bestiary?.name ?? definition.name,
    description: definition.bestiary?.description ?? null,
    rarity: category === 'monster' ? (definition.rarity || 'Comum') : null,
    cardAsset: definition.bestiary?.cardAsset ?? null,
    definition
  });
}

/**
 * Projeta os catálogos estáticos em duas coleções.
 * Descoberta, encontros e derrotas pertencem ao estado salvo do jogador.
 */
export function getBestiaryCatalog() {
  return Object.freeze({
    monsters: Object.freeze(Object.values(MONSTER_DEFINITIONS).filter(item => item.bestiary?.cardAsset).map(item => toEntry(item, 'monster'))),
    bosses: Object.freeze([...Object.values(BOSS_DEFINITIONS), NORTHERN_GOTHIC_WAR_CHIEFTAIN].filter(item => item.bestiary?.cardAsset).map(item => toEntry(item, 'boss')))
  });
}

export function getBestiaryEntries(category) {
  const catalog = getBestiaryCatalog();
  if (category === 'monsters' || category === 'monster') return catalog.monsters;
  if (category === 'bosses' || category === 'boss') return catalog.bosses;
  if (category == null || category === 'all') return Object.freeze([...catalog.monsters, ...catalog.bosses]);
  return Object.freeze([]);
}
