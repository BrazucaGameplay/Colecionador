import MenuButton from '../components/MenuButton.js';
import StatusBars from './StatusBars.js';
import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

export default class PlayerHUD {
  constructor(scene, { onMenu = () => {} } = {}) {
    this.scene = scene;
    this.menuButton = new MenuButton(scene, {
      x: 0, y: 0, width: 76, height: 34, label: 'MENU',
      onClick: onMenu, depth: 3000, shape: 'pill'
    });
    this.statusBars = new StatusBars(scene);
    this.layout();
  }

  setPlayer(player) {
    this.statusBars.setValues(player.health, player.maxHealth, player.energy, player.maxEnergy);
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const size = viewport || getCanvasLogicalSize(this.scene.game);
    this.menuButton?.setPosition(size.width - 48, 28);
    this.statusBars?.layout(size);
  }

  containsScreenPoint(x, y) {
    return this.menuButton?.containsScreenPoint(x, y) ||
      this.statusBars?.containsScreenPoint(x, y) || false;
  }

  destroy() {
    this.menuButton?.destroy();
    this.statusBars?.destroy();
    this.menuButton = null;
    this.statusBars = null;
    this.scene = null;
  }
}
