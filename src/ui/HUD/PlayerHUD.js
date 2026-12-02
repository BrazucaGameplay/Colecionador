import MenuButton from '../components/MenuButton.js';
import StatusBars from './StatusBars.js';
import { getCanvasLogicalSize, getCanvasPixelRatio } from '../../core/rendering/CanvasResolutionController.js';

export default class PlayerHUD {
  constructor(scene, { onMenu = () => {} } = {}) {
    this.scene = scene;
    this.menuButton = new MenuButton(scene, {
      x: 78, y: 30, width: 132, height: 33, label: 'MENU',
      onClick: onMenu, depth: 3000, texture: 'ui-button-menu'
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
    const menuX = Math.max(78, Math.min(88, size.width * 0.14));
    this.menuButton?.setPosition(menuX, 34);
    this.statusBars?.layout(size);
  }

  containsScreenPoint(x, y) {
    const ratio = getCanvasPixelRatio(this.scene?.game);
    const logicalX = x / ratio;
    const logicalY = y / ratio;
    return this.menuButton?.containsScreenPoint(logicalX, logicalY) ||
      this.statusBars?.containsScreenPoint(logicalX, logicalY) || false;
  }

  destroy() {
    this.menuButton?.destroy();
    this.statusBars?.destroy();
    this.menuButton = null;
    this.statusBars = null;
    this.scene = null;
  }
}
