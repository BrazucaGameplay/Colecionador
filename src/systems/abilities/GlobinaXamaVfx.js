import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

/** Onda circular de energia emitida a cada ataque básico durante a Onda Xamânica. */
export default class GlobinaXamaVfx {
  constructor(scene, player) {
    if (!scene?.add || !scene?.events || !player) throw new TypeError('GlobinaXamaVfx exige cena e jogador.');
    this.scene = scene;
    this.player = player;
    this.graphics = scene.add.graphics().setDepth(1250);
    this.waves = [];
    this.destroyed = false;
    this.onUpdate = (_time, delta) => this.update(delta);
    this.onShutdown = () => this.destroy();
    scene.events.on('update', this.onUpdate);
    scene.events.once('shutdown', this.onShutdown);
  }

  playWave(target, radiusMeters = 1.5) {
    if (this.destroyed || !this.player?.alive || !target) return false;
    const targetX = Number(target.x), targetY = Number(target.y);
    if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) return false;
    const angle = Math.atan2(targetY - this.player.y, targetX - this.player.x);
    const startOffset = 58;
    this.waves.push({
      startX: this.player.x + Math.cos(angle) * startOffset,
      startY: this.player.y + Math.sin(angle) * startOffset * 0.62,
      targetX, targetY, elapsed: 0, duration: 520,
      radius: Math.max(12, Number(radiusMeters) || 1.5) * WORLD_UNITS_PER_METER
    });
    if (this.waves.length > 6) this.waves.shift();
    return true;
  }

  update(delta = 16) {
    if (this.destroyed || !this.graphics?.active) return;
    this.graphics.clear();
    for (let index = this.waves.length - 1; index >= 0; index--) {
      const wave = this.waves[index];
      wave.elapsed += Math.min(50, Math.max(0, Number(delta) || 16));
      if (wave.elapsed >= wave.duration) {
        this.waves.splice(index, 1);
        continue;
      }
      const progress = wave.elapsed / wave.duration;
      const travelProgress = Math.min(1, progress / 0.62);
      const x = wave.startX + (wave.targetX - wave.startX) * travelProgress;
      const y = wave.startY + (wave.targetY - wave.startY) * travelProgress;
      const alpha = Math.min(1, (1 - progress) * 1.35);

      // Projétil circular com núcleo luminoso e anéis concêntricos.
      const projectileRadius = 13 + Math.sin(progress * Math.PI * 8) * 3;
      this.graphics.fillStyle(0x55dcff, 0.24 * alpha).fillCircle(x, y, projectileRadius * 1.9);
      this.graphics.fillStyle(0x9c82ff, 0.42 * alpha).fillCircle(x, y, projectileRadius);
      this.graphics.lineStyle(5, 0x75eaff, 0.92 * alpha).strokeCircle(x, y, projectileRadius);
      this.graphics.lineStyle(2, 0xf0ffff, 0.98 * alpha).strokeCircle(x, y, projectileRadius * 0.55);

      // A expansão visual ultrapassa discretamente a área de dano para permanecer legível.
      if (progress > 0.48) {
        const expand = Math.min(1, (progress - 0.48) / 0.52);
        const radius = wave.radius * (0.2 + expand * 1.55);
        const ringAlpha = (1 - expand) * 0.95;
        this.graphics.fillStyle(0x55dcff, 0.09 * ringAlpha).fillCircle(wave.targetX, wave.targetY, radius);
        this.graphics.lineStyle(24, 0x62dcff, 0.18 * ringAlpha).strokeCircle(wave.targetX, wave.targetY, radius);
        this.graphics.lineStyle(9, 0x9a83ff, 0.72 * ringAlpha).strokeCircle(wave.targetX, wave.targetY, radius * 0.96);
        this.graphics.lineStyle(3, 0xeaffff, 0.98 * ringAlpha).strokeCircle(wave.targetX, wave.targetY, radius * 0.88);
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
    this.scene = null;
  }
}
