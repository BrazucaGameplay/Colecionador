import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

/** Efeito visual da Onda Xamânica: aura persistente na lâmina e onda em cada ataque básico. */
export default class GlobinaXamaVfx {
  constructor(scene, player, isActive = () => false) {
    if (!scene?.add || !scene?.events || !player) throw new TypeError('GlobinaXamaVfx exige cena e jogador.');
    this.scene = scene;
    this.player = player;
    this.isActive = isActive;
    this.graphics = scene.add.graphics().setDepth(1250);
    this.waves = [];
    this.angle = 0;
    this.destroyed = false;
    this.onUpdate = (_time, delta) => this.update(delta);
    this.onShutdown = () => this.destroy();
    scene.events.on('update', this.onUpdate);
    scene.events.once('shutdown', this.onShutdown);
  }

  playWave(target, radiusMeters = 1.5) {
    if (this.destroyed || !this.player?.alive || !target?.alive) return false;
    this.angle = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    const offset = 58;
    this.waves.push({
      target,
      startX: this.player.x + Math.cos(this.angle) * offset,
      startY: this.player.y + Math.sin(this.angle) * offset * 0.62,
      elapsed: 0,
      duration: 340,
      radius: Math.max(12, Number(radiusMeters) || 1.5) * WORLD_UNITS_PER_METER
    });
    if (this.waves.length > 5) this.waves.shift();
    return true;
  }

  drawAura(time) {
    const player = this.player;
    const angle = this.angle;
    const ux = Math.cos(angle), uy = Math.sin(angle) * 0.62;
    const startX = player.x + ux * 22;
    const startY = player.y + uy * 22;
    const endX = player.x + ux * 68;
    const endY = player.y + uy * 68;
    const midX = (startX + endX) * 0.5;
    const midY = (startY + endY) * 0.5;
    const pulse = 0.72 + (Math.sin(time / 115) + 1) * 0.14;

    this.graphics.lineStyle(17, 0x54e8ff, 0.13 * pulse).lineBetween(startX, startY, endX, endY);
    this.graphics.lineStyle(8, 0x8b72ff, 0.42 * pulse).lineBetween(startX, startY, endX, endY);
    this.graphics.lineStyle(3, 0xd9ffff, 0.96).lineBetween(startX, startY, endX, endY);
    this.graphics.lineStyle(2, 0x75f5ff, 0.78).strokeCircle(midX, midY, 13 + Math.sin(time / 90) * 2);

    for (let index = 0; index < 3; index++) {
      const orbit = time / 210 + index * Math.PI * 2 / 3;
      const x = midX + Math.cos(orbit) * (13 + index * 2);
      const y = midY + Math.sin(orbit) * (8 + index);
      this.graphics.fillStyle(index === 1 ? 0xeaffff : 0x78edff, 0.9).fillCircle(x, y, index === 1 ? 3 : 2);
    }
  }

  update(delta = 16) {
    if (this.destroyed || !this.graphics?.active) return;
    const time = this.scene.time?.now || 0;
    this.graphics.clear();
    if (this.player?.alive && this.isActive()) this.drawAura(time);

    for (let index = this.waves.length - 1; index >= 0; index--) {
      const wave = this.waves[index];
      wave.elapsed += Math.min(50, Math.max(0, Number(delta) || 16));
      if (wave.elapsed >= wave.duration || !wave.target?.alive) {
        this.waves.splice(index, 1);
        continue;
      }
      const progress = wave.elapsed / wave.duration;
      const x = wave.startX + (wave.target.x - wave.startX) * Math.min(1, progress / 0.62);
      const y = wave.startY + (wave.target.y - wave.startY) * Math.min(1, progress / 0.62);
      const alpha = 1 - progress;
      this.graphics.lineStyle(22, 0x5cdbff, 0.16 * alpha).lineBetween(wave.startX, wave.startY, x, y);
      this.graphics.lineStyle(9, 0x9b79ff, 0.55 * alpha).lineBetween(wave.startX, wave.startY, x, y);
      this.graphics.lineStyle(3, 0xe8ffff, 0.95 * alpha).lineBetween(wave.startX, wave.startY, x, y);
      if (progress > 0.42) {
        const expand = Math.min(1, (progress - 0.42) / 0.58);
        const radius = wave.radius * (0.18 + expand * 0.82);
        const ringAlpha = (1 - expand) * 0.82;
        this.graphics.lineStyle(16, 0x62dcff, 0.13 * ringAlpha).strokeCircle(wave.target.x, wave.target.y, radius);
        this.graphics.lineStyle(5, 0x9a83ff, 0.55 * ringAlpha).strokeCircle(wave.target.x, wave.target.y, radius);
        this.graphics.lineStyle(2, 0xe2ffff, 0.92 * ringAlpha).strokeCircle(wave.target.x, wave.target.y, radius * 0.92);
      }
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene?.events?.off('update', this.onUpdate);
    this.scene?.events?.off('shutdown', this.onShutdown);
    this.graphics?.destroy();
    this.graphics = null;
    this.waves.length = 0;
    this.player = null;
    this.isActive = null;
    this.scene = null;
  }
}
