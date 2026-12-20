import { isIslandAvailable } from '../islands/IslandCatalog.js';

export default class WorldTransition {
  constructor(gameScene) {
    if (!gameScene?.scene?.restart || !gameScene?.saveManager) throw new TypeError('WorldTransition precisa da cena Game e de persistência.');
    this.game = gameScene; this.transitioning = false;
  }
  travelTo(islandId) {
    const game = this.game;
    if (this.transitioning || !isIslandAvailable(islandId)) return false;
    if (islandId === game.activeIslandId) return true;
    // A Ilha-Base é o único ponto de conexão entre planetas.
    // De qualquer outro planeta, somente é permitido regressar à base.
    if (game.activeIslandId !== 'island-07' && islandId !== 'island-07') return false;
    if (!game.player?.alive) return false;
    this.transitioning = true;
    game.movementEngine?.clearManualDestination();
    game.flushProgress?.();
    if (!game.writeProgress?.() || !game.saveManager.save({ currentIslandId: islandId })) {
      this.transitioning = false; return false;
    }
    game._islandTransitionPending = true;
    game.showLoadingScreen?.('Preparando a próxima ilha...');
    game.registry.set('activeIslandId', islandId);
    game.scene.restart();
    return true;
  }
}
