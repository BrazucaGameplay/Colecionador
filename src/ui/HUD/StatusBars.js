import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

/** Barras dinâmicas desenhadas sobre a moldura ilustrada da HUD. */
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
    this.frame = this.scene.add.image(0, 0, 'ui-hud-status')
      .setOrigin(0, 0).setScrollFactor(0).setDepth(3000);
    this.hpFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);
    this.energyFill = this.scene.add.graphics().setScrollFactor(0).setDepth(3001);

    const valueStyle = {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#fff5d9',
      stroke: '#35120b',
      strokeThickness: 2,
      shadow: { offsetX: 0, offsetY: 1, color: '#160805', blur: 2, fill: true },
      align: 'right'
    };
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(1, 0.5).setScrollFactor(0).setDepth(3002);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(1, 0.5).setScrollFactor(0).setDepth(3002);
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
    this.left = 80;
    this.top = 8;
    this.displayWidth = Math.min(236, Math.max(140, width - this.left - 100));
    this.displayHeight = this.displayWidth / 3;
    this.frame.setPosition(this.left, this.top).setDisplaySize(this.displayWidth, this.displayHeight);

    // Coordenadas proporcionais às áreas internas da moldura ilustrada 600 × 200.
    this.barX = this.left + this.displayWidth * 0.229;
    this.barWidth = this.displayWidth * 0.625;
    this.barHeight = this.displayHeight * 0.145;
    this.hpY = this.top + this.displayHeight * 0.305;
    this.energyY = this.top + this.displayHeight * 0.565;

    this.hpValue.setPosition(this.barX + this.barWidth - 5, this.hpY + this.barHeight / 2);
    this.energyValueText.setPosition(this.barX + this.barWidth - 5, this.energyY + this.barHeight / 2);
    this.hpValue.setFontSize(Math.max(7, this.displayWidth * 0.039));
    this.energyValueText.setFontSize(Math.max(7, this.displayWidth * 0.039));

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
      [0xffa47d, 0xff6b43, 0xd52a30, 0x8e111d, 0xffd1a0]
    );
    this.drawFill(
      this.energyFill,
      this.barX + insetX,
      this.energyY + insetY,
      this.barWidth - insetX * 2,
      this.barHeight - insetY * 2,
      this.energyRatio,
      [0xb9f5ff, 0x55caff, 0x168be0, 0x07518e, 0xc4f6ff]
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
