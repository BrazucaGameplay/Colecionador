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

  drawFill(canvas, image, ratio, colors, previousRatio) {
    if (Math.abs(ratio - previousRatio) < 0.0001) return previousRatio;

    const { context: ctx, texture } = canvas;
    const width = FILL_TEXTURE_WIDTH;
    const height = FILL_TEXTURE_HEIGHT;
    const filled = Math.max(0, Math.min(width, width * ratio));
    ctx.clearRect(0, 0, width, height);

    if (filled >= 1) {
      const radius = Math.min(height / 2, filled / 2);
      ctx.beginPath();
      ctx.moveTo(radius, 0);
      ctx.lineTo(filled, 0);
      ctx.lineTo(filled, height);
      ctx.lineTo(radius, height);
      ctx.arc(radius, height / 2, radius, Math.PI / 2, Math.PI * 1.5, true);
      ctx.closePath();

      // O gradiente ocupa sempre a largura total: a cor não muda ao perder HP.
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, colors[0]);
      gradient.addColorStop(0.48, colors[1]);
      gradient.addColorStop(1, colors[2]);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Brilho superior e sombra inferior ficam recortados no preenchimento real.
      ctx.save();
      ctx.clip();
      const gloss = ctx.createLinearGradient(0, 0, 0, height * 0.78);
      gloss.addColorStop(0, 'rgba(255,255,255,0.42)');
      gloss.addColorStop(0.48, 'rgba(255,255,255,0.12)');
      gloss.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gloss;
      ctx.fillRect(0, 0, filled, height * 0.78);

      const shade = ctx.createLinearGradient(0, height * 0.55, 0, height);
      shade.addColorStop(0, 'rgba(8,12,28,0)');
      shade.addColorStop(1, 'rgba(8,12,28,0.28)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, height * 0.55, filled, height * 0.45);

      // Marca a extremidade atual sem desenhar uma borda artificial em todo o fill.
      if (ratio < 0.995 && filled > 3) {
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fillRect(Math.max(0, filled - 2), 3, 1.5, height - 6);
      }
      ctx.restore();
    }

    texture.refresh();
    image.setVisible(ratio > 0);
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
      ['#ffb9a4', '#ff5549', '#a90e29'], this.lastHealthRatio
    );
    this.lastEnergyRatio = this.drawFill(
      this.energyCanvas, this.energyFill, this.energyRatio,
      ['#d0f7ff', '#4fcaff', '#07559f'], this.lastEnergyRatio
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
