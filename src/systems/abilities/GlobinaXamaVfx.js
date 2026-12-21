import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

export default class GlobinaXamaVfx {
  constructor(scene, player, characterRenderer = null) {
    if (!scene?.add || !scene?.events || !player) throw new TypeError('GlobinaXamaVfx exige cena e jogador.');
    this.scene = scene;
    this.player = player;
    this.characterRenderer = characterRenderer;
    this.graphics = scene.add.graphics().setDepth(1250);
    this.waves = [];
    this.destroyed = false;
    this.onUpdate = (_time, delta) => this.update(delta);
    this.onShutdown = () => this.destroy();
    scene.events.on('update', this.onUpdate);
    scene.events.once('shutdown', this.onShutdown);
  }

  getWeaponOrigin(angle) {
    const sprite = this.characterRenderer?.sprite;
    const bounds = sprite?.getBounds?.();
    const centerX = bounds && Number.isFinite(bounds.centerX) ? bounds.centerX : this.player.x;
    const centerY = bounds && Number.isFinite(bounds.centerY) ? bounds.centerY : this.player.y - 34;
    const width = Math.max(24, Number(sprite?.displayWidth) || 48);
    const height = Math.max(40, Number(sprite?.displayHeight) || 90);
    const forwardX = Math.cos(angle), forwardY = Math.sin(angle);
    const handSide = 0.19 * width;
    return {
      x: centerX + forwardX * height * 0.2 - forwardY * handSide,
      y: centerY + forwardY * height * 0.2 + forwardX * handSide
    };
  }

  playWave(target, radiusMeters = 1.5) {
    if (this.destroyed || !this.player?.alive || !target) return false;
    const targetX = Number(target.x), targetY = Number(target.y);
    if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) return false;
    const dx = targetX - this.player.x, dy = targetY - this.player.y;
    if (Math.hypot(dx, dy) < 1) return false;
    const angle = Math.atan2(dy, dx);
    const origin = this.getWeaponOrigin(angle);
    const distance = Math.hypot(targetX - origin.x, targetY - origin.y);
    const impactRadius = Math.max(0.1, Number(radiusMeters) || 1.5) * WORLD_UNITS_PER_METER;
    this.waves.push({
      originX: origin.x, originY: origin.y, targetX, targetY, angle, distance,
      elapsed: 0, travelDuration: Math.min(360, Math.max(190, distance * 0.48)),
      phase: 'sweep', impactElapsed: 0, impactDuration: 340,
      halfWidth: Math.max(82, Math.min(178, distance * 0.42)),
      impactRadius, impactVisualRadius: Math.max(92, impactRadius * 2.25)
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
    const cosine = Math.cos(wave.angle), sine = Math.sin(wave.angle);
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
    for (let i = 0; i <= 18; i++) points.push(this.quadraticPoint(outerStart, outerControl, outerEnd, i / 18));
    for (let i = 1; i <= 18; i++) points.push(this.quadraticPoint(outerEnd, innerControl, innerEnd, i / 18));
    return points.map(point => this.transformPoint(wave, point.x, point.y));
  }

  drawEnergyWave(wave, progress, alpha) {
    const outerGlow = this.buildWaveShape(wave, progress, 1.12);
    const body = this.buildWaveShape(wave, progress, 1);
    const inner = this.buildWaveShape(wave, progress, 0.68);
    this.graphics.fillStyle(0x1a8dff, 0.28 * alpha).fillPoints(outerGlow, true);
    this.graphics.lineStyle(30, 0x36baff, 0.36 * alpha).strokePoints(outerGlow, true);
    this.graphics.fillStyle(0x087de0, 0.84 * alpha).fillPoints(body, true);
    this.graphics.fillStyle(0x35dfff, 0.8 * alpha).fillPoints(inner, true);
    this.graphics.lineStyle(9, 0x72efff, 0.98 * alpha).strokePoints(body, true);
    this.graphics.lineStyle(4, 0xf2ffff, alpha).strokePoints(inner, true);
    for (let i = 0; i < 4; i++) {
      const side = i / 3;
      const start = this.transformPoint(wave, wave.distance * progress * 0.08, (side - 0.5) * wave.halfWidth * 0.25);
      const control = this.transformPoint(wave, wave.distance * progress * (0.48 + side * 0.08), (side - 0.5) * wave.halfWidth * 1.1);
      const end = this.transformPoint(wave, wave.distance * progress * (0.88 + side * 0.1), (side - 0.5) * wave.halfWidth * 0.2);
      const curve = [];
      for (let point = 0; point <= 10; point++) curve.push(this.quadraticPoint(start, control, end, point / 10));
      this.graphics.lineStyle(i === 1 || i === 2 ? 6 : 3, i % 2 ? 0xc8ffff : 0x75dfff, alpha * (0.5 + side * 0.35)).strokePoints(curve, false);
    }
  }

  drawImpact(wave, progress) {
    const alpha = Math.pow(1 - progress, 0.72);
    const radius = wave.impactVisualRadius * (0.62 + progress * 0.38);
    for (let i = 0; i < 18; i++) {
      const angle = Math.PI * 2 * i / 18 + wave.angle * 0.12;
      const inner = radius * (0.12 + (i % 3) * 0.035);
      const outer = radius * (0.78 + (i % 4) * 0.12);
      const spread = 0.055 + (i % 2) * 0.025;
      const points = [
        { x: wave.targetX + Math.cos(angle - spread) * inner, y: wave.targetY + Math.sin(angle - spread) * inner },
        { x: wave.targetX + Math.cos(angle - spread * 0.18) * outer, y: wave.targetY + Math.sin(angle - spread * 0.18) * outer },
        { x: wave.targetX + Math.cos(angle + spread * 0.18) * outer, y: wave.targetY + Math.sin(angle + spread * 0.18) * outer },
        { x: wave.targetX + Math.cos(angle + spread) * inner, y: wave.targetY + Math.sin(angle + spread) * inner }
      ];
      this.graphics.fillStyle(i % 3 === 0 ? 0xf4ffff : 0x53dfff, 0.96 * alpha).fillPoints(points, true);
      this.graphics.lineStyle(2, 0xeaffff, 0.9 * alpha).strokePoints(points, true);
    }
    this.graphics.lineStyle(11 * (1 - progress * 0.45), 0x38dfff, 0.92 * alpha)
      .strokeCircle(wave.targetX, wave.targetY, radius * 0.9);
    this.graphics.lineStyle(5, 0xe9ffff, 0.98 * alpha)
      .strokeCircle(wave.targetX, wave.targetY, radius * 0.52);
    this.graphics.fillStyle(0x1dbfff, 0.32 * alpha).fillCircle(wave.targetX, wave.targetY, radius * 0.46);
    this.graphics.fillStyle(0x8cf5ff, 0.98 * alpha).fillCircle(wave.targetX, wave.targetY, radius * 0.25);
    this.graphics.fillStyle(0xffffff, alpha).fillCircle(wave.targetX, wave.targetY, radius * 0.11);
  }

  update(delta = 16) {
    if (this.destroyed || !this.graphics?.active) return;
    this.graphics.clear();
    const step = Math.min(50, Math.max(0, Number(delta) || 16));
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const wave = this.waves[i];
      if (wave.phase === 'sweep') {
        wave.elapsed += step;
        const progress = Math.min(1, wave.elapsed / wave.travelDuration);
        const eased = 1 - Math.pow(1 - progress, 1.35);
        this.drawEnergyWave(wave, eased, Math.min(1, (1 - progress) * 2.4 + 0.2));
        if (progress >= 1) { wave.phase = 'impact'; wave.impactElapsed = 0; }
        continue;
      }
      wave.impactElapsed += step;
      const progress = Math.min(1, wave.impactElapsed / wave.impactDuration);
      this.drawImpact(wave, progress);
      if (progress >= 1) this.waves.splice(i, 1);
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
    this.characterRenderer = null;
    this.scene = null;
  }
}