import { isIslandAvailable } from '../islands/IslandCatalog.js';

const GLACIAL_DUNGEON_ISLAND_ID = 'island-05';
const GLACIAL_DUNGEON_KEY_ID = 'key';

export default class WorldTransition {
  constructor(gameScene) {
    if (!gameScene?.scene?.restart || !gameScene?.saveManager) throw new TypeError('WorldTransition precisa da cena Game e de persistência.');
    this.game = gameScene; this.transitioning = false;
  }
  travelTo(islandId) {
    const game = this.game;
    if (this.transitioning || !isIslandAvailable(islandId)) return false;
    if (islandId === game.activeIslandId) return true;
    // A Base é o único ponto de conexão entre planetas.
    // De qualquer outro planeta, somente é permitido regressar à base.
    if (game.activeIslandId !== 'island-07' && islandId !== 'island-07') return false;
    if (!game.player?.alive) return false;

    const requiresGlacialKey = islandId === GLACIAL_DUNGEON_ISLAND_ID;
    if (requiresGlacialKey && (game.itemInventory?.getQuantity(GLACIAL_DUNGEON_KEY_ID) || 0) < 1) return false;

    this.transitioning = true;
    game.movementEngine?.clearManualDestination();
    if (requiresGlacialKey) {
      const consumed = game.itemInventory.consume(GLACIAL_DUNGEON_KEY_ID, 1);
      if (!consumed.changed) {
        this.transitioning = false;
        return false;
      }
    }

    game.flushProgress?.();
    if (!game.writeProgress?.({ currentIslandId: islandId })) {
      if (requiresGlacialKey) {
        game.itemInventory.add(GLACIAL_DUNGEON_KEY_ID, 1);
        game.flushProgress?.();
      }
      this.transitioning = false;
      return false;
    }
    game._islandTransitionPending = true;
    game.showLoadingScreen?.('Preparando o próximo destino...');
    game.registry.set('activeIslandId', islandId);
    game.scene.restart();
    return true;
  }
}
