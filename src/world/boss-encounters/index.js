import { BOSS_DEFINITIONS, getBossDefinition } from '../../data/bosses/index.js';
import { ISLAND_02_CAVE_SENTINELA_CAIDO_ENCOUNTER } from './island-02-cave-sentinela-caido.js';
import { ISLAND_03_FOREST_GUARDIAN_ENCOUNTER } from './island-03-forest-guardian.js';

export const BOSS_ENCOUNTERS = Object.freeze([
  ISLAND_02_CAVE_SENTINELA_CAIDO_ENCOUNTER,
  ISLAND_03_FOREST_GUARDIAN_ENCOUNTER
]);

/**
 * Valida um conjunto de aparições. Um mesmo bossId pode ser usado por
 * vários encounterIds, inclusive em ilhas diferentes.
 */
export function createBossEncounterCatalog(
  encounters = BOSS_ENCOUNTERS,
  bossDefinitions = BOSS_DEFINITIONS
) {
  if (!Array.isArray(encounters)) {
    throw new TypeError('O catálogo de encontros Boss precisa ser um array.');
  }

  const ids = new Set();
  return Object.freeze(encounters.map(encounter => {
    if (!encounter || typeof encounter !== 'object' ||
        typeof encounter.id !== 'string' || !encounter.id ||
        typeof encounter.bossId !== 'string' || !encounter.bossId ||
        typeof encounter.islandId !== 'string' || !encounter.islandId ||
        typeof encounter.locationId !== 'string' || !encounter.locationId) {
      throw new TypeError('Encontro Boss com identidade ou localização inválida.');
    }
    if (ids.has(encounter.id)) {
      throw new Error(`ID de encontro Boss duplicado: ${encounter.id}`);
    }
    if (!bossDefinitions[encounter.bossId]) {
      throw new Error(`Boss não registrado: ${encounter.bossId}`);
    }
    if (encounter.spawnPoint !== null && encounter.spawnPoint !== undefined &&
        (!Number.isFinite(encounter.spawnPoint.x) || !Number.isFinite(encounter.spawnPoint.y))) {
      throw new TypeError(`Ponto de spawn inválido no encontro: ${encounter.id}`);
    }
    ids.add(encounter.id);
    return Object.freeze({ ...encounter });
  }));
}

const encounterCatalog = createBossEncounterCatalog();

export function getBossEncountersForIsland(islandId, { enabledOnly = false } = {}) {
  return Object.freeze(encounterCatalog.filter(encounter =>
    encounter.islandId === islandId && (!enabledOnly || encounter.enabled)
  ));
}

export function getBossEncounter(encounterId) {
  const encounter = encounterCatalog.find(entry => entry.id === encounterId);
  if (!encounter) return null;
  return Object.freeze({
    encounter,
    boss: getBossDefinition(encounter.bossId)
  });
}
