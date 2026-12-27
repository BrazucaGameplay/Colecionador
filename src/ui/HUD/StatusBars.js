import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

/** Compacta barras de vida e energia no topo, sem moldura ornamental. */
export default class StatusBars {
  constructor(scene) {
    this.scene = scene;
    this.healthRatio = 1;
    this.energyRatio = 1;
    this.create();
    this.layout();
  }

  create() {
    this.hpTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.energyTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.hpFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.energyFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.hpLabel = this.scene.add.text(0, 0, 'HP', {
      fontFamily: 'Arial, sans-serif', fontSize: '10px', fontStyle: 'bold',
      color: '#fff0e8', stroke: '#171923', strokeThickness: 2
    }).setScrollFactor(0).setDepth(3002);
    this.energyLabel = this.scene.add.text(0, 0, 'EN', {
      fontFamily: 'Arial, sans-serif', fontSize: '8px', fontStyle: 'bold',
      color: '#e5f2ff', stroke: '#171923', strokeThickness: 2
    }).setScrollFactor(0).setDepth(3002);
  }

  drawBar(track, fill, x, y, width, height, ratio, color) {
    track.clear();
    track.fillStyle(0x10141d, 0.82);
    track.fillRoundedRect(x, y, width, height, height / 2);
    track.lineStyle(1, 0xd5c5a2, 0.72);
    track.strokeRoundedRect(x, y, width, height, height / 2);
    fill.clear();
    if (ratio > 0) {
      fill.fillStyle(color, 1);
      fill.fillRoundedRect(x + 1, y + 1, Math.max(0, (width - 2) * ratio), height - 2, (height - 2) / 2);
    }
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 84;
    this.displayWidth = Math.min(164, Math.max(112, width - this.left - 190));
    this.hpY = 15;
    this.energyY = 36;
    this.barHeight = 11;
    this.labelX = this.left + 3;
    this.barX = this.left + 19;
    this.barWidth = Math.max(70, this.displayWidth - 19);
    this.hpLabel.setPosition(this.left, this.hpY - 1);
    this.energyLabel.setPosition(this.left, this.energyY - 1);
    this.setValues(this.healthRatio, 1, this.energyRatio, 1);
  }

  setValues(health, maxHealth, energy, maxEnergy) {
    this.healthRatio = maxHealth > 0 ? Math.max(0, Math.min(1, health / maxHealth)) : 0;
    this.energyRatio = maxEnergy > 0 ? Math.max(0, Math.min(1, energy / maxEnergy)) : 0;
    if (!this.hpTrack || !Number.isFinite(this.barWidth)) return;
    this.drawBar(this.hpTrack, this.hpFill, this.barX, this.hpY, this.barWidth, this.barHeight, this.healthRatio, 0xe54855);
    this.drawBar(this.energyTrack, this.energyFill, this.barX, this.energyY, this.barWidth, this.barHeight, this.energyRatio, 0x3998ed);
  }

  containsScreenPoint(x, y) {
    return Boolean(this.scene) && x >= this.left && x <= this.left + this.displayWidth &&
      y >= this.hpY - 3 && y <= this.energyY + this.barHeight + 3;
  }

  destroy() {
    this.hpTrack?.destroy();
    this.energyTrack?.destroy();
    this.hpFill?.destroy();
    this.energyFill?.destroy();
    this.hpLabel?.destroy();
    this.energyLabel?.destroy();
    this.hpTrack = null;
    this.energyTrack = null;
    this.hpFill = null;
    this.energyFill = null;
    this.hpLabel = null;
    this.energyLabel = null;
    this.scene = null;
  }
}
