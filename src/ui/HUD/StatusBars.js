import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

/** Painel compacto de recursos, sem molduras ornamentais ou pontas decorativas. */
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
    this.panel = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.hpTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.energyTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.hpFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3002);
    this.energyFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3002);

    const labelStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#f3b5b5',
      stroke: '#08111b',
      strokeThickness: 2,
      letterSpacing: 0.6
    };
    const valueStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#f5f7fb',
      stroke: '#08111b',
      strokeThickness: 2,
      align: 'right'
    };
    this.hpLabel = this.scene.add.text(0, 0, 'HP', labelStyle)
      .setScrollFactor(0).setDepth(3003);
    this.energyLabel = this.scene.add.text(0, 0, 'EN', {
      ...labelStyle, color: '#a9d9f4'
    }).setScrollFactor(0).setDepth(3003);
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(1, 0).setScrollFactor(0).setDepth(3003);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(1, 0).setScrollFactor(0).setDepth(3003);
  }

  drawTrack(graphics, x, y, width, height) {
    graphics.clear();
    graphics.fillStyle(0x172433, 0.98);
    graphics.fillRoundedRect(x, y, width, height, 4);
    graphics.lineStyle(1, 0x607184, 0.72);
    graphics.strokeRoundedRect(x, y, width, height, 4);
  }

  drawFill(graphics, x, y, width, height, ratio, color, highlight) {
    graphics.clear();
    const filled = Math.max(0, Math.min(width, width * ratio));
    if (filled < 1) return;
    graphics.fillStyle(color, 1);
    graphics.fillRoundedRect(x, y, filled, height, 3);
    graphics.fillStyle(highlight, 0.32);
    graphics.fillRoundedRect(x + 1, y + 1, Math.max(0, filled - 2), Math.max(1, height * 0.32), 2);
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 80;
    this.top = 10;
    this.displayWidth = Math.min(236, Math.max(164, width - this.left - 100));
    this.displayHeight = 60;
    this.barX = this.left + 8;
    this.barWidth = this.displayWidth - 16;
    this.barHeight = 8;
    this.hpLabel.setPosition(this.barX, this.top + 4);
    this.energyLabel.setPosition(this.barX, this.top + 32);
    this.hpValue.setPosition(this.left + this.displayWidth - 8, this.top + 4);
    this.energyValueText.setPosition(this.left + this.displayWidth - 8, this.top + 32);

    this.panel.clear();
    this.panel.fillStyle(0x071321, 0.78);
    this.panel.fillRoundedRect(this.left, this.top, this.displayWidth, this.displayHeight, 8);
    this.panel.lineStyle(1, 0xb89a68, 0.48);
    this.panel.strokeRoundedRect(this.left, this.top, this.displayWidth, this.displayHeight, 8);
    this.panel.lineStyle(1, 0xffffff, 0.08);
    this.panel.lineBetween(this.left + 8, this.top + 1, this.left + this.displayWidth - 8, this.top + 1);
    this.drawTrack(this.hpTrack, this.barX, this.top + 17, this.barWidth, this.barHeight);
    this.drawTrack(this.energyTrack, this.barX, this.top + 45, this.barWidth, this.barHeight);
    this.setValues(this.healthValue, this.maxHealthValue, this.energyCurrent, this.maxEnergyValue);
  }

  setValues(health, maxHealth, energy, maxEnergy) {
    this.healthValue = Math.max(0, Number(health) || 0);
    this.maxHealthValue = Math.max(0, Number(maxHealth) || 0);
    this.energyCurrent = Math.max(0, Number(energy) || 0);
    this.maxEnergyValue = Math.max(0, Number(maxEnergy) || 0);
    this.healthRatio = this.maxHealthValue > 0
      ? Math.max(0, Math.min(1, this.healthValue / this.maxHealthValue)) : 0;
    this.energyRatio = this.maxEnergyValue > 0
      ? Math.max(0, Math.min(1, this.energyCurrent / this.maxEnergyValue)) : 0;
    if (!this.hpTrack || !Number.isFinite(this.barWidth)) return;

    this.hpValue.setText(Math.round(this.healthValue) + '/' + Math.round(this.maxHealthValue));
    this.energyValueText.setText(Math.round(this.energyCurrent) + '/' + Math.round(this.maxEnergyValue));
    this.drawFill(this.hpFill, this.barX + 1, this.top + 18, this.barWidth - 2, this.barHeight - 2,
      this.healthRatio, 0xd83b4c, 0xffa0a8);
    this.drawFill(this.energyFill, this.barX + 1, this.top + 46, this.barWidth - 2, this.barHeight - 2,
      this.energyRatio, 0x258bd0, 0xa4e4ff);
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
