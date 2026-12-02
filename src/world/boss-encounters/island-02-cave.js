/**
 * Primeiro ponto planejado para o Ogro.
 * O encontro referencia o Boss por ID; não replica sua definição ou assets.
 *
 * Permanece desabilitado até que o ponto exato de spawn e os assets finais
 * sejam aprovados. A localização usa o ID estável da caverna no layout da ilha.
 */
export const ISLAND_02_CAVE_OGRE_ENCOUNTER = Object.freeze({
  id: 'island-02-cave-ogre',
  bossId: 'ogre',
  islandId: 'island-02',
  locationId: 'swamp-moss-cave',
  enabled: false,
  spawnPoint: null
});
