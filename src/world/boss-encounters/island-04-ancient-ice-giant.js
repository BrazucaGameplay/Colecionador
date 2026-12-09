/** Um Boss por vez, com nascimento sorteado em pontos caminháveis da Ilha Glacial. */
export const ISLAND_04_ANCIENT_ICE_GIANT_ENCOUNTER = Object.freeze({
  id: 'island-04-gigante-de-gelo-anciao', bossId: 'gigante-de-gelo-anciao', islandId: 'island-04',
  locationId: 'glacial-island-open-terrain', enabled: true,
  baseLevel: 40, minLevel: 40,
  spawnPoint: Object.freeze({ x: 3000, y: 5400 }), spawnRadius: 2200, respawnMs: 10000, maxAlive: 1
});
