import { isIslandAvailable } from '../islands/IslandCatalog.js';

const KEY_ACCESS_ISLAND_IDS = new Set(['island-05', 'island-06']);
const ACCESS_KEY_ITEM_ID = 'key';

export function islandRequiresAccessKey(islandId) {
  return KEY_ACCESS_ISLAND_IDS.has(islandId);
}

export default class WorldTransition {
  constructor(gameScene) {
    if (!gameScene?.scene?.restart || !gameScene?.saveManager) throw new TypeError('WorldTransition precisa da cena Game e de persistência.');
    this.game = gameScene; this.transitioning = false;
  }
  async travelTo(islandId) {
    const game = this.game;
    if (this.transitioning || !isIslandAvailable(islandId)) return false;
    if (islandId === game.activeIslandId) return true;
    if (game.activeIslandId !== 'island-07' && islandId !== 'island-07') return false;
    if (!game.player?.alive) return false;

    const requiresKey = islandRequiresAccessKey(islandId);
    if (requiresKey && (game.itemInventory?.getQuantity(ACCESS_KEY_ITEM_ID) || 0) < 1) return false;

    this.transitioning = true;
    game.movementEngine?.clearManualDestination();
    const previousIslandId = game.activeIslandId;
    const previousIslandPositions = { ...(game.saveManager.data?.islandPositions || {}) };
    const islandPositions = { ...previousIslandPositions };
    if (previousIslandId !== 'island-07' && islandId === 'island-07') delete islandPositions[previousIslandId];

    if (!game.writeProgress?.({ currentIslandId: islandId, islandPositions })) {
      this.transitioning = false;
      return false;
    }
    const cloud = globalThis.colecionadorCloudSync;
    const saved = await cloud?.flushPendingSave?.();
    if (saved !== true) {
      game.writeProgress?.({ currentIslandId: previousIslandId, islandPositions: previousIslandPositions });
      this.transitioning = false;
      return false;
    }

    if (requiresKey) {
      const consumed = await game.executeProgressionCommand?.("inventory.consume", { itemId: ACCESS_KEY_ITEM_ID, quantity: 1 });
      if (!consumed?.changed) {
        game.writeProgress?.({ currentIslandId: previousIslandId, islandPositions: previousIslandPositions });
        await cloud.flushPendingSave?.();
        this.transitioning = false;
        return false;
      }
    }
    game._islandTransitionPending = true;
    game.showLoadingScreen?.('Preparando o próximo destino...');
    game.registry.set('activeIslandId', islandId);
    game.scene.restart();
    return true;
  }
}
