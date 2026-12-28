import { getCanvasLogicalSize } from '../../core/rendering/CanvasResolutionController.js';

const FILL_TEXTURE_WIDTH = 1440;
const FILL_TEXTURE_HEIGHT = 64;
const FILL_TEXTURES = Object.freeze({
  health: 'ui-hud-status-health-fill',
  energy: 'ui-hud-status-energy-fill'
});

/** Composição única de perfil, HP e energia; canais desenhados por percentual. */
export default class StatusBars {
  constructor(scene) {
    this.scene = scene;
    this.healthRatio = 1;
    this.energyRatio = 1;
    this.healthValue = 0;
    this.maxHealthValue = 0;
    this.energyCurrent = 0;
    this.maxEnergyValue = 0;
    this.lastHealthRatio = -1;
    this.lastEnergyRatio = -1;
    this.create();
    this.layout();
  }

  createFillTexture(key) {
    if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    const texture = this.scene.textures.createCanvas(key, FILL_TEXTURE_WIDTH, FILL_TEXTURE_HEIGHT);
    return { texture, context: texture.getContext() };
  }

  create() {
    this.healthCanvas = this.createFillTexture(FILL_TEXTURES.health);
    this.energyCanvas = this.createFillTexture(FILL_TEXTURES.energy);

    this.hpFill = this.scene.add.image(0, 0, FILL_TEXTURES.health)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(2999);
    this.energyFill = this.scene.add.image(0, 0, FILL_TEXTURES.energy)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(2999);
    this.frame = this.scene.add.image(0, 0, 'ui-hud-status')
      .setOrigin(0, 0).setScrollFactor(0).setDepth(3000);

    const valueStyle = {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#fff8e8',
      stroke: '#07182b',
      strokeThickness: 3.5,
      shadow: { offsetX: 0, offsetY: 1, color: '#030a14', blur: 3, fill: true },
      align: 'center'
    };
    this.hpValue = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(3002);
    this.energyValueText = this.scene.add.text(0, 0, '', valueStyle)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(3002);
  }

  drawFill(canvas, image, ratio, color, previousRatio) {
    if (Math.abs(ratio - previousRatio) < 0.0001) return previousRatio;

    const { context: ctx, texture } = canvas;
    const width = FILL_TEXTURE_WIDTH;
    const height = FILL_TEXTURE_HEIGHT;
    const filled = Math.max(0, Math.min(width, width * ratio));

    ctx.clearRect(0, 0, width, height);
    if (filled > 0) {
      ctx.beginPath();
      ctx.roundRect(0, 0, filled, height, Math.min(height / 2, filled / 2));
      ctx.fillStyle = color;
      ctx.fill();
    }

    texture.refresh();
    image.setVisible(filled > 0);
    return ratio;
  }

  layout(viewport = null) {
    if (!this.scene) return;
    const { width } = viewport || getCanvasLogicalSize(this.scene.game);
    this.left = 8;
    this.top = 8;
    this.displayWidth = Math.min(360, Math.max(220, width - 100));
    this.displayHeight = this.displayWidth / 3;
    this.frame.setPosition(this.left, this.top).setDisplaySize(this.displayWidth, this.displayHeight);

    // Coordenadas normalizadas da abertura útil na arte original 1086 × 362.
    this.barX = this.left + this.displayWidth * 0.378;
    this.barWidth = this.displayWidth * 0.53;
    this.barHeight = this.displayHeight * 0.105;
    this.hpY = this.top + this.displayHeight * 0.303;
    this.energyY = this.top + this.displayHeight * 0.545;

    const insetX = this.displayWidth * 0.006;
    const insetY = this.displayHeight * 0.018;
    this.fillX = this.barX + insetX;
    this.fillWidth = this.barWidth - insetX * 2;
    this.fillHeight = this.barHeight - insetY * 2;
    this.fillHpY = this.hpY + insetY;
    this.fillEnergyY = this.energyY + insetY;

    this.hpFill.setPosition(this.fillX, this.fillHpY).setDisplaySize(this.fillWidth, this.fillHeight);
    this.energyFill.setPosition(this.fillX, this.fillEnergyY).setDisplaySize(this.fillWidth, this.fillHeight);

    const fontSize = Math.max(10, Math.min(14, this.displayWidth * 0.04));
    this.hpValue.setPosition(this.barX + this.barWidth / 2, this.hpY + this.barHeight / 2)
      .setFontSize(fontSize).setResolution(4);
    this.energyValueText.setPosition(this.barX + this.barWidth / 2, this.energyY + this.barHeight / 2)
      .setFontSize(fontSize).setResolution(4);

    this.lastHealthRatio = -1;
    this.lastEnergyRatio = -1;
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
    if (!this.hpFill || !Number.isFinite(this.fillWidth)) return;

    this.hpValue.setText(Math.round(this.healthValue) + '/' + Math.round(this.maxHealthValue));
    this.energyValueText.setText(Math.round(this.energyCurrent) + '/' + Math.round(this.maxEnergyValue));

    this.lastHealthRatio = this.drawFill(
      this.healthCanvas, this.hpFill, this.healthRatio,
      '#ff263f', this.lastHealthRatio
    );
    this.lastEnergyRatio = this.drawFill(
      this.energyCanvas, this.energyFill, this.energyRatio,
      '#00bfff', this.lastEnergyRatio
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
    if (this.scene?.textures.exists(FILL_TEXTURES.health)) this.scene.textures.remove(FILL_TEXTURES.health);
    if (this.scene?.textures.exists(FILL_TEXTURES.energy)) this.scene.textures.remove(FILL_TEXTURES.energy);
    this.frame = this.hpFill = this.energyFill = null;
    this.hpValue = this.energyValueText = null;
    this.healthCanvas = this.energyCanvas = null;
    this.scene = null;
  }
}
