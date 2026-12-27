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
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold',
      color: '#f2d69a', stroke: '#07111d', strokeThickness: 2,
      letterSpacing: 1, shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 3, fill: true }
    };
    const valueStyle = {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold',
      color: '#fff2d7', stroke: '#07111d', strokeThickness: 2,
      align: 'right', shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 3, fill: true }
    };
    this.hpLabel = this.scene.add.text(0, 0, 'HP', labelStyle).setScrollFactor(0).setDepth(3002);
    this.energyLabel = this.scene.add.text(0, 0, 'EN', labelStyle).setScrollFactor(0).setDepth(3002);
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle).setOrigin(1, 0).setScrollFactor(0).setDepth(3002);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle).setOrigin(1, 0).setScrollFactor(0).setDepth(3002);
  }

  drawBar(track, fill, x, y, width, height, ratio, color) {
    track.clear();
    track.fillStyle(0x020711, 0.98);
    track.fillRoundedRect(x, y, width, height, height / 2);
    track.fillStyle(0x17283a, 0.88);
    track.fillRoundedRect(x + 1, y + 1, Math.max(0, width - 2), Math.max(0, height - 2), Math.max(1, (height - 2) / 2));
    track.lineStyle(1.15, 0xd1ae70, 0.96);
    track.strokeRoundedRect(x, y, width, height, height / 2);
    track.lineStyle(1, 0x7890a4, 0.58);
    track.strokeRoundedRect(x + 2, y + 2, Math.max(0, width - 4), Math.max(0, height - 4), Math.max(1, (height - 4) / 2));

    fill.clear();
    const innerWidth = Math.max(0, (width - 4) * ratio);
    if (innerWidth > 0) {
      const radius = Math.max(1, (height - 4) / 2);
      fill.fillStyle(color, 0.2);
      fill.fillRoundedRect(x + 1, y + 1, Math.min(width - 2, innerWidth + 3), height - 2, radius + 1);
      fill.fillStyle(color, 1);
      fill.fillRoundedRect(x + 2, y + 2, innerWidth, height - 4, radius);
      fill.fillStyle(0xffffff, 0.3);
      fill.fillRoundedRect(x + 3, y + 3, Math.max(0, innerWidth - 2), Math.max(1, (height - 6) / 2), 2);
      fill.fillStyle(0x07101c, 0.16);
      fill.fillRoundedRect(x + 3, y + Math.max(4, height - 4), Math.max(0, innerWidth - 2), 1, 1);
      fill.lineStyle(1, 0xffffff, 0.18);
      fill.lineBetween(x + 4, y + 3, x + 4 + Math.max(0, innerWidth - 6), y + 3);
    }
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 82;
    this.top = 9;
    this.displayWidth = Math.min(204, Math.max(150, width - this.left - 112));
    this.displayHeight = 56;
    this.barX = this.left + 27;
    this.barWidth = Math.max(60, this.displayWidth - 89);
    this.hpY = this.top + 8;
    this.energyY = this.top + 33;
    this.barHeight = 11;
    this.valueX = this.left + this.displayWidth - 7;

    this.panel.clear();
    this.panel.fillStyle(0x020812, 0.48);
    this.panel.fillRoundedRect(this.left + 2, this.top + 3, this.displayWidth, this.displayHeight, 10);
    this.panel.fillStyle(0x0a1a2b, 0.96);
    this.panel.fillRoundedRect(this.left, this.top, this.displayWidth, this.displayHeight, 10);
    this.panel.lineStyle(1.5, 0xc6a36b, 0.92);
    this.panel.strokeRoundedRect(this.left, this.top, this.displayWidth, this.displayHeight, 10);
    this.panel.lineStyle(1, 0x718ba1, 0.62);
    this.panel.strokeRoundedRect(this.left + 3, this.top + 3, this.displayWidth - 6, this.displayHeight - 6, 7);
    this.panel.lineStyle(1, 0xf7dfaa, 0.14);
    this.panel.lineBetween(this.left + 10, this.top + 28, this.left + this.displayWidth - 10, this.top + 28);
    this.panel.lineStyle(1, 0xe6c17d, 0.78);
    this.panel.lineBetween(this.left + 8, this.top + 5, this.left + 25, this.top + 5);
    this.panel.lineBetween(this.left + this.displayWidth - 25, this.top + 5, this.left + this.displayWidth - 8, this.top + 5);
    this.panel.lineStyle(1, 0x9a7848, 0.72);
    this.panel.lineBetween(this.left + 6, this.top + 10, this.left + 6, this.top + 18);
    this.panel.lineBetween(this.left + this.displayWidth - 6, this.top + 10, this.left + this.displayWidth - 6, this.top + 18);
    const jewelX = this.left + this.displayWidth / 2;
    const jewelY = this.top + 28;
    this.panel.fillStyle(0xf0d18f, 0.9);
    this.panel.fillTriangle(jewelX, jewelY - 3, jewelX + 3, jewelY, jewelX, jewelY + 3);
    this.panel.fillTriangle(jewelX, jewelY - 3, jewelX - 3, jewelY, jewelX, jewelY + 3);
    this.panel.lineStyle(1, 0x60472b, 0.85);
    this.panel.strokeTriangle(jewelX, jewelY - 3, jewelX + 3, jewelY, jewelX, jewelY + 3);
    this.panel.strokeTriangle(jewelX, jewelY - 3, jewelX - 3, jewelY, jewelX, jewelY + 3);

    this.hpLabel.setPosition(this.left + 9, this.hpY - 1);
    this.energyLabel.setPosition(this.left + 9, this.energyY - 1);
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
    this.drawBar(this.hpTrack, this.hpFill, this.barX, this.hpY, this.barWidth, this.barHeight, this.healthRatio, 0xc52e40);
    this.drawBar(this.energyTrack, this.energyFill, this.barX, this.energyY, this.barWidth, this.barHeight, this.energyRatio, 0x258bc9);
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
