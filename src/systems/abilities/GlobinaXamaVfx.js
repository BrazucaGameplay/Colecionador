import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

/** Onda crescente de energia em arco, com impacto explosivo no alvo. */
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

    this.waves.push({
      originX: this.player.x,
      originY: this.player.y,
      targetX,
      targetY,
      angle: Math.atan2(dy, dx),
      distance,
      elapsed: 0,
      travelDuration: Math.min(360, Math.max(190, distance * 0.48)),
      phase: 'sweep',
      impactElapsed: 0,
      impactDuration: 240,
      // The wave is deliberately wider than the damage radius for clear readability.
      halfWidth: Math.max(82, Math.min(178, distance * 0.42)),
      impactRadius: Math.max(0.1, Number(radiusMeters) || 1.5) * WORLD_UNITS_PER_METER
    });
    if (this.waves.length > 4) this.waves.shift();
    return true;
  }

  quadraticPoint(start, control, end, t) {
    const inverse = 1 - t;
    return {
      x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
      y: inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * end.y
    };
  }

  transformPoint(wave, forward, lateral) {
    const cosine = Math.cos(wave.angle);
    const sine = Math.sin(wave.angle);
    return {
      x: wave.originX + forward * cosine - lateral * sine,
      y: wave.originY + forward * sine + lateral * cosine
    };
  }

  buildWaveShape(wave, progress, layer = 1) {
    const length = wave.distance * progress;
    const width = wave.halfWidth * Math.sin(Math.min(1, progress) * Math.PI * 0.5) * layer;
    const points = [];
    const outerStart = { x: 5, y: -width * 0.16 };
    const outerControl = { x: length * 0.55, y: -width * 1.24 };
    const outerEnd = { x: length, y: 0 };
    const innerControl = { x: length * 0.56, y: width * 0.84 };
    const innerEnd = { x: 5, y: width * 0.13 };

    for (let index = 0; index <= 18; index++) {
      points.push(this.quadraticPoint(outerStart, outerControl, outerEnd, index / 18));
    }
    for (let index = 1; index <= 18; index++) {
      points.push(this.quadraticPoint(outerEnd, innerControl, innerEnd, index / 18));
    }
    return points.map(point => this.transformPoint(wave, point.x, point.y));
  }

  drawEnergyWave(wave, progress, alpha) {
    const outerGlow = this.buildWaveShape(wave, progress, 1.12);
    const body = this.buildWaveShape(wave, progress, 1);
    const inner = this.buildWaveShape(wave, progress, 0.68);

    this.graphics.fillStyle(0x1a8dff, 0.22 * alpha).fillPoints(outerGlow, true);
    this.graphics.lineStyle(25, 0x36baff, 0.26 * alpha).strokePoints(outerGlow, true);
    this.graphics.fillStyle(0x087de0, 0.78 * alpha).fillPoints(body, true);
    this.graphics.fillStyle(0x35dfff, 0.74 * alpha).fillPoints(inner, true);
    this.graphics.lineStyle(7, 0x72efff, 0.96 * alpha).strokePoints(body, true);
    this.graphics.lineStyle(3, 0xf2ffff, alpha).strokePoints(inner, true);

    // Long curved streaks give the wave a swept, fluid energy texture.
    for (let index = 0; index < 4; index++) {
      const side = index / 3;
      const start = this.transformPoint(wave, wave.distance * progress * 0.08, (side - 0.5) * wave.halfWidth * 0.25);
      const control = this.transformPoint(wave, wave.distance * progress * (0.48 + side * 0.08), (side - 0.5) * wave.halfWidth * 1.1);
      const end = this.transformPoint(wave, wave.distance * progress * (0.88 + side * 0.1), (side - 0.5) * wave.halfWidth * 0.2);
      const curve = [];
      for (let point = 0; point <= 10; point++) curve.push(this.quadraticPoint(start, control, end, point / 10));
      this.graphics.lineStyle(index === 1 || index === 2 ? 5 : 2, index % 2 ? 0xc8ffff : 0x75dfff, alpha * (0.45 + side * 0.35)).strokePoints(curve, false);
    }
  }

  drawImpact(wave, progress) {
    const alpha = 1 - progress;
    const radius = wave.impactRadius * (0.45 + progress * 0.65);
    const shards = 13;
    for (let index = 0; index < shards; index++) {
      const angle = (Math.PI * 2 * index / shards) + wave.angle * 0.16;
      const inner = radius * 0.12;
      const outer = radius * (0.7 + (index % 4) * 0.12);
      const points = [
        { x: wave.targetX + Math.cos(angle - 0.1) * inner, y: wave.targetY + Math.sin(angle - 0.1) * inner },
        { x: wave.targetX + Math.cos(angle - 0.025) * outer, y: wave.targetY + Math.sin(angle - 0.025) * outer },
        { x: wave.targetX + Math.cos(angle + 0.025) * outer, y: wave.targetY + Math.sin(angle + 0.025) * outer },
        { x: wave.targetX + Math.cos(angle + 0.1) * inner, y: wave.targetY + Math.sin(angle + 0.1) * inner }
      ];
      this.graphics.fillStyle(index % 2 ? 0x9c8aff : 0x6ceaff, 0.88 * alpha).fillPoints(points, true);
    }

    const flashSize = Math.max(8, wave.impactRadius * 0.3) * (1 - progress * 0.45);
    const flash = [
      { x: wave.targetX, y: wave.targetY - flashSize },
      { x: wave.targetX + flashSize * 0.7, y: wave.targetY },
      { x: wave.targetX, y: wave.targetY + flashSize },
      { x: wave.targetX - flashSize * 0.7, y: wave.targetY }
    ];
    this.graphics.fillStyle(0xf5ffff, 0.95 * alpha).fillPoints(flash, true);
  }

  update(delta = 16) {
    if (this.destroyed || !this.graphics?.active) return;
    this.graphics.clear();
    const step = Math.min(50, Math.max(0, Number(delta) || 16));

    for (let index = this.waves.length - 1; index >= 0; index--) {
      const wave = this.waves[index];
      if (wave.phase === 'sweep') {
        wave.elapsed += step;
        const progress = Math.min(1, wave.elapsed / wave.travelDuration);
        const eased = 1 - Math.pow(1 - progress, 1.35);
        this.drawEnergyWave(wave, eased, Math.min(1, (1 - progress) * 2.4 + 0.2));
        if (progress >= 1) {
          wave.phase = 'impact';
          wave.impactElapsed = 0;
        }
        continue;
      }

      wave.impactElapsed += step;
      const progress = Math.min(1, wave.impactElapsed / wave.impactDuration);
      this.drawImpact(wave, progress);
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
