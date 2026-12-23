import { isIslandAvailable } from '../islands/IslandCatalog.js';

const KEY_ACCESS_ISLAND_IDS = new Set(['island-05', 'island-06']);
const ACCESS_KEY_ITEM_ID = 'key';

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

    const requiresKey = KEY_ACCESS_ISLAND_IDS.has(islandId);
    if (requiresKey && (game.itemInventory?.getQuantity(ACCESS_KEY_ITEM_ID) || 0) < 1) return false;

    this.transitioning = true;
    game.movementEngine?.clearManualDestination();
    if (requiresKey) {
      const consumed = game.itemInventory.consume(ACCESS_KEY_ITEM_ID, 1);
      if (!consumed.changed) {
        this.transitioning = false;
        return false;
      }
    }

    game.flushProgress?.();
    const islandPositions = { ...(game.saveManager.data?.islandPositions || {}) };
    if (game.activeIslandId !== 'island-07' && islandId === 'island-07') {
      delete islandPositions[game.activeIslandId];
    }
    if (!game.writeProgress?.({ currentIslandId: islandId, islandPositions })) {
      if (requiresKey) {
        game.itemInventory.add(ACCESS_KEY_ITEM_ID, 1);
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
