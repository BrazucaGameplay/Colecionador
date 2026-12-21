import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

/** Lâmina crescente de energia que explode ao atingir o alvo. */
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

    const dx = targetX - this.player.x;
    const dy = targetY - this.player.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return false;

    const angle = Math.atan2(dy, dx);
    const startOffset = 34;
    this.waves.push({
      startX: this.player.x + Math.cos(angle) * startOffset,
      startY: this.player.y + Math.sin(angle) * startOffset,
      targetX, targetY, angle,
      elapsed: 0,
      phase: 'travel',
      travelDuration: Math.min(420, Math.max(140, distance / 2.2)),
      burstElapsed: 0,
      burstDuration: 260,
      // Preserve the real 1.5 m impact radius; do not impose a 12 m minimum.
      radius: Math.max(0.1, Number(radiusMeters) || 1.5) * WORLD_UNITS_PER_METER
    });
    if (this.waves.length > 6) this.waves.shift();
    return true;
  }

  quadraticPoint(a, control, b, t) {
    const inverse = 1 - t;
    return {
      x: inverse * inverse * a.x + 2 * inverse * t * control.x + t * t * b.x,
      y: inverse * inverse * a.y + 2 * inverse * t * control.y + t * t * b.y
    };
  }

  drawCrescent(x, y, angle, scale, alpha) {
    const points = [];
    const outerStart = { x: 42 * scale, y: -3 * scale };
    const outerControl = { x: 8 * scale, y: -45 * scale };
    const outerEnd = { x: -30 * scale, y: -22 * scale };
    const innerControl = { x: -7 * scale, y: 2 * scale };
    const innerEnd = { x: 31 * scale, y: 12 * scale };

    for (let step = 0; step <= 12; step++) {
      points.push(this.quadraticPoint(outerStart, outerControl, outerEnd, step / 12));
    }
    for (let step = 1; step <= 12; step++) {
      points.push(this.quadraticPoint(outerEnd, innerControl, innerEnd, step / 12));
    }

    const cosine = Math.cos(angle), sine = Math.sin(angle);
    const worldPoints = points.map(point => ({
      x: x + point.x * cosine - point.y * sine,
      y: y + point.x * sine + point.y * cosine
    }));

    this.graphics.fillStyle(0x4bdcff, 0.2 * alpha).fillPoints(worldPoints, true);
    this.graphics.lineStyle(15 * scale, 0x4bdcff, 0.22 * alpha).strokePoints(worldPoints, true);
    this.graphics.fillStyle(0x8b83ff, 0.82 * alpha).fillPoints(worldPoints, true);
    this.graphics.lineStyle(3 * scale, 0xe8ffff, 0.98 * alpha).strokePoints(worldPoints, true);
  }

  drawBurst(wave, progress) {
    const alpha = 1 - progress;
    const radius = wave.radius * (0.18 + progress * 0.82);
    const rayCount = 10;
    for (let index = 0; index < rayCount; index++) {
      const angle = (Math.PI * 2 * index / rayCount) + wave.angle * 0.22;
      const spread = 0.12;
      const inner = radius * 0.16;
      const outer = radius * (0.78 + (index % 3) * 0.1);
      const points = [
        { x: wave.targetX + Math.cos(angle - spread) * inner, y: wave.targetY + Math.sin(angle - spread) * inner },
        { x: wave.targetX + Math.cos(angle - 0.035) * outer, y: wave.targetY + Math.sin(angle - 0.035) * outer },
        { x: wave.targetX + Math.cos(angle + 0.035) * outer, y: wave.targetY + Math.sin(angle + 0.035) * outer },
        { x: wave.targetX + Math.cos(angle + spread) * inner, y: wave.targetY + Math.sin(angle + spread) * inner }
      ];
      this.graphics.fillStyle(index % 2 ? 0x9b83ff : 0x63eaff, 0.82 * alpha).fillPoints(points, true);
    }

    const coreSize = Math.max(4, wave.radius * 0.2 * (1 - progress * 0.55));
    const flare = [
      { x: wave.targetX, y: wave.targetY - coreSize },
      { x: wave.targetX + coreSize * 0.72, y: wave.targetY },
      { x: wave.targetX, y: wave.targetY + coreSize },
      { x: wave.targetX - coreSize * 0.72, y: wave.targetY }
    ];
    this.graphics.fillStyle(0xf2ffff, 0.95 * alpha).fillPoints(flare, true);
  }

  update(delta = 16) {
    if (this.destroyed || !this.graphics?.active) return;
    this.graphics.clear();
    const step = Math.min(50, Math.max(0, Number(delta) || 16));

    for (let index = this.waves.length - 1; index >= 0; index--) {
      const wave = this.waves[index];
      if (wave.phase === 'travel') {
        wave.elapsed += step;
        const progress = Math.min(1, wave.elapsed / wave.travelDuration);
        const eased = 1 - Math.pow(1 - progress, 1.7);
        const x = wave.startX + (wave.targetX - wave.startX) * eased;
        const y = wave.startY + (wave.targetY - wave.startY) * eased;
        const scale = 1 + Math.sin(progress * Math.PI) * 0.12;
        this.drawCrescent(x, y, wave.angle, scale, 1);

        if (progress >= 1) {
          wave.phase = 'burst';
          wave.burstElapsed = 0;
        }
        continue;
      }

      wave.burstElapsed += step;
      const progress = Math.min(1, wave.burstElapsed / wave.burstDuration);
      this.drawBurst(wave, progress);
      if (progress >= 1) this.waves.splice(index, 1);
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
