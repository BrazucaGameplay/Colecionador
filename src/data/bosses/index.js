import { OGRE_BOSS } from './ogre.js';

/**
 * Catálogo de definições reutilizáveis de Boss.
 * Locais e aparições pertencem a src/world/boss-encounters.
 */
export const BOSS_DEFINITIONS = Object.freeze({
  [OGRE_BOSS.id]: OGRE_BOSS
});

export function getBossDefinition(id) {
  return BOSS_DEFINITIONS[id] || null;
}
