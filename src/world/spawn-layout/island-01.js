/**
 * População da Floresta dos Novatos:
 * - até 100 slimes;
 * - até 20 orcs da clava (população adicional, independente dos slimes).
 * O spawner valida cada ponto na máscara caminhável real do terreno.
 */
export const ISLAND_01_MONSTER_SPAWNS = Object.freeze([
  Object.freeze({
    id: 'slime-island',
    speciesId: 'slime',
    minLevel: 1,
    maxLevel: 5,
    x: 2048,
    y: 2048,
    radius: 2010,
    maxAlive: 100,
    minPlayerDistance: 0,
    collisionRadius: 18,
    respawnMs: 1000,
    retryMs: 1000,
    spawnIntervalMs: 1000,
    enabled: true
  }),
  Object.freeze({
    id: 'orc-island',
    speciesId: 'orc',
    minLevel: 1,
    maxLevel: 5,
    x: 2048,
    y: 2048,
    radius: 2010,
    maxAlive: 20,
    minPlayerDistance: 0,
    collisionRadius: 22,
    respawnMs: 1000,
    retryMs: 1000,
    spawnIntervalMs: 1000,
    enabled: true
  })
]);
