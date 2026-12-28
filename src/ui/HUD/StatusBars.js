import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

/** Composição única de perfil, HP e energia; preenchimentos continuam dinâmicos. */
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
    this.hpFill = this.scene.add.graphics().setScrollFactor(0).setDepth(2999);
    this.energyFill = this.scene.add.graphics().setScrollFactor(0).setDepth(2999);
    this.frame = this.scene.add.image(0, 0, 'ui-hud-status')
      .setOrigin(0, 0).setScrollFactor(0).setDepth(3000);

    const valueStyle = {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#fff5d9',
      stroke: '#14233a',
      strokeThickness: 3,
      shadow: { offsetX: 0, offsetY: 1, color: '#07101d', blur: 2, fill: true },
      align: 'right'
    };
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(3002).setResolution(3);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(3002).setResolution(3);
  }

  drawFill(graphics, x, y, width, height, ratio, colors) {
    graphics.clear();
    const filled = Math.max(0, Math.min(width, width * ratio));
    if (filled < 1) return;

    graphics.fillGradientStyle(colors[0], colors[1], colors[2], colors[3], 1);
    graphics.fillRoundedRect(x, y, filled, height, Math.min(4, height / 3));
    graphics.fillStyle(0xffffff, 0.28);
    graphics.fillRoundedRect(x + 2, y + 1, Math.max(0, filled - 4), Math.max(1, height * 0.22), 2);
    graphics.lineStyle(0.7, colors[4], 0.9);
    graphics.strokeRoundedRect(x, y, filled, height, Math.min(4, height / 3));
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 8;
    this.top = 8;
    this.displayWidth = Math.min(360, Math.max(220, width - 100));
    this.displayHeight = this.displayWidth / 3;
    this.frame.setPosition(this.left, this.top).setDisplaySize(this.displayWidth, this.displayHeight);

    // Áreas internas da arte 1086 × 362: canais vazios, sem preenchimento incorporado.
    this.barX = this.left + this.displayWidth * 0.378;
    this.barWidth = this.displayWidth * 0.53;
    this.barHeight = this.displayHeight * 0.105;
    this.hpY = this.top + this.displayHeight * 0.303;
    this.energyY = this.top + this.displayHeight * 0.545;

    this.hpValue.setPosition(this.barX + this.barWidth / 2, this.hpY + this.barHeight / 2);
    this.energyValueText.setPosition(this.barX + this.barWidth / 2, this.energyY + this.barHeight / 2);
    const fontSize = Math.max(8, this.displayWidth * 0.036);
    this.hpValue.setFontSize(fontSize);
    this.energyValueText.setFontSize(fontSize);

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
    if (!this.hpFill || !Number.isFinite(this.barWidth)) return;

    this.hpValue.setText(Math.round(this.healthValue) + '/' + Math.round(this.maxHealthValue));
    this.energyValueText.setText(Math.round(this.energyCurrent) + '/' + Math.round(this.maxEnergyValue));

    const insetX = this.displayWidth * 0.006;
    const insetY = this.displayHeight * 0.018;
    this.drawFill(
      this.hpFill,
      this.barX + insetX,
      this.hpY + insetY,
      this.barWidth - insetX * 2,
      this.barHeight - insetY * 2,
      this.healthRatio,
      [0xffb39a, 0xff654f, 0xe12d36, 0x9b1425, 0xffd6ad]
    );
    this.drawFill(
      this.energyFill,
      this.barX + insetX,
      this.energyY + insetY,
      this.barWidth - insetX * 2,
      this.barHeight - insetY * 2,
      this.energyRatio,
      [0xc4f4ff, 0x64d5ff, 0x218fdf, 0x0b4c91, 0xd6f7ff]
    );
  }

  containsScreenPoint(x, y) {
    return Boolean(this.scene) && x >= this.left && x <= this.left + this.displayWidth &&
      y >= this.top && y <= this.top + this.displayHeight;
  }

  destroy() {
    this.frame?.destroy();
    this.hpFill?.destroy();
    this.energyFill?.destroy();
    this.hpValue?.destroy();
    this.energyValueText?.destroy();
    this.frame = this.hpFill = this.energyFill = null;
    this.hpValue = this.energyValueText = null;
    this.scene = null;
  }
}
