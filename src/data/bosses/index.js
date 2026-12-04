import { SENTINELA_CAIDO_BOSS } from './sentinela-caido.js';
import { GUARDIAO_DA_FLORESTA_BOSS } from './guardiao-da-floresta.js';

/**
 * Catálogo de definições reutilizáveis de Boss.
 * Locais e aparições pertencem a src/world/boss-encounters.
 */
export const BOSS_DEFINITIONS = Object.freeze({
  [SENTINELA_CAIDO_BOSS.id]: SENTINELA_CAIDO_BOSS,
  [GUARDIAO_DA_FLORESTA_BOSS.id]: GUARDIAO_DA_FLORESTA_BOSS
});

export function getBossDefinition(id) {
  return BOSS_DEFINITIONS[id] || null;
}