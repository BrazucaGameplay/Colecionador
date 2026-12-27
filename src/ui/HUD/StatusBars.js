import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

/** Barras compactas de recursos, integradas ao retrato do personagem. */
export default class StatusBars {
  constructor(scene) {
    this.scene = scene;
    this.healthRatio = 1;
    this.energyRatio = 1;
    this.healthValue = 0;
    this.maxHealthValue = 0;
    this.energyCurrent = 0;
    this.maxEnergyValue = 0;
    this.create();
    this.layout();
  }

  create() {
    this.panel = this.scene.add.graphics().setScrollFactor(0).setDepth(2997);
    this.hpTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.energyTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.hpFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.energyFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    const labelStyle = {
      fontFamily: 'Arial, sans-serif', fontSize: '9px', fontStyle: 'bold',
      color: '#dce8f4', stroke: '#07111d', strokeThickness: 2
    };
    const valueStyle = {
      fontFamily: 'Arial, sans-serif', fontSize: '9px', fontStyle: 'bold',
      color: '#fff4df', stroke: '#07111d', strokeThickness: 2,
      align: 'right'
    };
    this.hpLabel = this.scene.add.text(0, 0, 'HP', labelStyle).setScrollFactor(0).setDepth(3002);
    this.energyLabel = this.scene.add.text(0, 0, 'EN', labelStyle).setScrollFactor(0).setDepth(3002);
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle).setOrigin(1, 0).setScrollFactor(0).setDepth(3002);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle).setOrigin(1, 0).setScrollFactor(0).setDepth(3002);
  }

  drawBar(track, fill, x, y, width, height, ratio, color) {
    track.clear();
    track.fillStyle(0x07111d, 0.92);
    track.fillRoundedRect(x, y, width, height, height / 2);
    track.lineStyle(1, 0x8fa6b9, 0.55);
    track.strokeRoundedRect(x, y, width, height, height / 2);
    fill.clear();
    if (ratio > 0) {
      fill.fillStyle(color, 1);
      fill.fillRoundedRect(x + 1, y + 1, Math.max(0, (width - 2) * ratio), height - 2, (height - 2) / 2);
      fill.fillStyle(0xffffff, 0.13);
      fill.fillRoundedRect(x + 2, y + 2, Math.max(0, (width - 4) * ratio), Math.max(1, (height - 4) / 2), 2);
    }
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 82;
    this.top = 9;
    this.displayWidth = Math.min(204, Math.max(150, width - this.left - 112));
    this.displayHeight = 52;
    this.barX = this.left + 25;
    this.barWidth = Math.max(64, this.displayWidth - 83);
    this.hpY = this.top + 8;
    this.energyY = this.top + 32;
    this.barHeight = 9;
    this.valueX = this.left + this.displayWidth - 7;
    this.panel.clear();
    this.panel.fillStyle(0x071421, 0.82);
    this.panel.fillRoundedRect(this.left, this.top, this.displayWidth, this.displayHeight, 11);
    this.panel.lineStyle(1, 0x9fb6c9, 0.48);
    this.panel.strokeRoundedRect(this.left, this.top, this.displayWidth, this.displayHeight, 11);
    this.panel.lineStyle(1, 0xffffff, 0.08);
    this.panel.lineBetween(this.left + 9, this.top + 25, this.left + this.displayWidth - 9, this.top + 25);
    this.hpLabel.setPosition(this.left + 8, this.hpY - 1);
    this.energyLabel.setPosition(this.left + 8, this.energyY - 1);
    this.hpValue.setPosition(this.valueX, this.hpY - 1);
    this.energyValueText.setPosition(this.valueX, this.energyY - 1);
    this.setValues(this.healthValue, this.maxHealthValue, this.energyCurrent, this.maxEnergyValue);
  }

  setValues(health, maxHealth, energy, maxEnergy) {
    this.healthValue = Math.max(0, Number(health) || 0);
    this.maxHealthValue = Math.max(0, Number(maxHealth) || 0);
    this.energyCurrent = Math.max(0, Number(energy) || 0);
    this.maxEnergyValue = Math.max(0, Number(maxEnergy) || 0);
    this.healthRatio = this.maxHealthValue > 0 ? Math.max(0, Math.min(1, this.healthValue / this.maxHealthValue)) : 0;
    this.energyRatio = this.maxEnergyValue > 0 ? Math.max(0, Math.min(1, this.energyCurrent / this.maxEnergyValue)) : 0;
    if (!this.hpTrack || !Number.isFinite(this.barWidth)) return;
    this.hpValue.setText(Math.round(this.healthValue) + '/' + Math.round(this.maxHealthValue));
    this.energyValueText.setText(Math.round(this.energyCurrent) + '/' + Math.round(this.maxEnergyValue));
    this.drawBar(this.hpTrack, this.hpFill, this.barX, this.hpY, this.barWidth, this.barHeight, this.healthRatio, 0xe34e59);
    this.drawBar(this.energyTrack, this.energyFill, this.barX, this.energyY, this.barWidth, this.barHeight, this.energyRatio, 0x43a7ed);
  }

  containsScreenPoint(x, y) {
    return Boolean(this.scene) && x >= this.left && x <= this.left + this.displayWidth &&
      y >= this.top && y <= this.top + this.displayHeight;
  }

  destroy() {
    this.panel?.destroy();
    this.hpTrack?.destroy();
    this.energyTrack?.destroy();
    this.hpFill?.destroy();
    this.energyFill?.destroy();
    this.hpLabel?.destroy();
    this.energyLabel?.destroy();
    this.hpValue?.destroy();
    this.energyValueText?.destroy();
    this.panel = this.hpTrack = this.energyTrack = this.hpFill = this.energyFill = null;
    this.hpLabel = this.energyLabel = this.hpValue = this.energyValueText = null;
    this.scene = null;
  }
}
