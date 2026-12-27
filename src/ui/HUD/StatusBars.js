import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

/** Barras HP/EN em lâminas facetadas; somente a apresentação é desenhada aqui. */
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
    this.hpTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.energyTrack = this.scene.add.graphics().setScrollFactor(0).setDepth(3000);
    this.hpFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.energyFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    const labelStyle = {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold',
      color: '#f4d69a', stroke: '#08111b', strokeThickness: 2,
      letterSpacing: 1,
      shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 3, fill: true }
    };
    const valueStyle = {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold',
      color: '#fff3d9', stroke: '#08111b', strokeThickness: 2,
      align: 'right',
      shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 3, fill: true }
    };
    this.hpLabel = this.scene.add.text(0, 0, 'HP', { ...labelStyle, color: '#ff9b91' })
      .setScrollFactor(0).setDepth(3002);
    this.energyLabel = this.scene.add.text(0, 0, 'EN', { ...labelStyle, color: '#8edcff' })
      .setScrollFactor(0).setDepth(3002);
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(1, 0).setScrollFactor(0).setDepth(3002);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(1, 0).setScrollFactor(0).setDepth(3002);
  }

  polygon(graphics, points, color, alpha = 1) {
    graphics.fillStyle(color, alpha);
    graphics.fillPoints(points.map(([x, y]) => ({ x, y })), true);
  }

  drawBar(track, fill, x, y, width, height, ratio, color, highlight) {
    const outer = [
      [x + 5, y], [x + width - 10, y],
      [x + width, y + height / 2],
      [x + width - 10, y + height],
      [x + 5, y + height], [x, y + height / 2]
    ];
    track.clear();
    this.polygon(track, outer.map(([px, py]) => [px, py + 2]), 0x02060d, 0.82);
    this.polygon(track, outer, 0x9c7542, 1);
    const inner = [
      [x + 5, y + 2], [x + width - 11, y + 2],
      [x + width - 3, y + height / 2],
      [x + width - 11, y + height - 2],
      [x + 5, y + height - 2], [x + 3, y + height / 2]
    ];
    this.polygon(track, inner, 0x101d2a, 1);
    track.lineStyle(1, 0xf5d99c, 0.86);
    track.strokePoints(outer.map(([px, py]) => ({ x: px, y: py })), true);
    track.lineStyle(1, 0x405264, 0.95);
    track.strokePoints(inner.map(([px, py]) => ({ x: px, y: py })), true);
    track.lineStyle(1, 0xffffff, 0.14);
    track.lineBetween(x + 9, y + 3, x + width - 15, y + 3);

    fill.clear();
    const available = Math.max(0, width - 18);
    const filled = available * Math.max(0, Math.min(1, ratio));
    if (filled <= 0) return;
    const tip = Math.min(7, filled * 0.42);
    const right = x + 8 + filled;
    const points = [
      [x + 5, y + 3], [right - tip, y + 3],
      [right, y + height / 2],
      [right - tip, y + height - 3], [x + 5, y + height - 3]
    ];
    this.polygon(fill, points, color, 1);
    fill.fillStyle(highlight, 0.48);
    fill.fillPoints([
      { x: x + 7, y: y + 4 },
      { x: Math.max(x + 7, right - tip - 1), y: y + 4 },
      { x: right - 2, y: y + height / 2 - 1 },
      { x: right - tip - 1, y: y + height / 2 + 1 },
      { x: x + 7, y: y + height / 2 + 1 }
    ], true);
    fill.lineStyle(1, 0xffffff, 0.2);
    fill.lineBetween(x + 8, y + 4, Math.max(x + 8, right - 5), y + 4);
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 82;
    this.top = 12;
    this.displayWidth = Math.min(236, Math.max(174, width - this.left - 102));
    this.displayHeight = 58;
    this.barX = this.left + 25;
    this.barWidth = Math.max(66, this.displayWidth - 88);
    this.hpY = this.top + 5;
    this.energyY = this.top + 33;
    this.barHeight = 13;
    this.valueX = this.left + this.displayWidth - 3;

    this.hpLabel.setPosition(this.left + 1, this.hpY + 1);
    this.energyLabel.setPosition(this.left + 1, this.energyY + 1);
    this.hpValue.setPosition(this.valueX, this.hpY + 1);
    this.energyValueText.setPosition(this.valueX, this.energyY + 1);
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
    this.drawBar(this.hpTrack, this.hpFill, this.barX, this.hpY, this.barWidth, this.barHeight,
      this.healthRatio, 0xc92e42, 0xff9a83);
    this.drawBar(this.energyTrack, this.energyFill, this.barX, this.energyY, this.barWidth, this.barHeight,
      this.energyRatio, 0x168fd1, 0x9deaff);
  }

  containsScreenPoint(x, y) {
    return Boolean(this.scene) && x >= this.left && x <= this.left + this.displayWidth &&
      y >= this.top && y <= this.top + this.displayHeight;
  }

  destroy() {
    this.hpTrack?.destroy();
    this.energyTrack?.destroy();
    this.hpFill?.destroy();
    this.energyFill?.destroy();
    this.hpLabel?.destroy();
    this.energyLabel?.destroy();
    this.hpValue?.destroy();
    this.energyValueText?.destroy();
    this.hpTrack = this.energyTrack = this.hpFill = this.energyFill = null;
    this.hpLabel = this.energyLabel = this.hpValue = this.energyValueText = null;
    this.scene = null;
  }
}
