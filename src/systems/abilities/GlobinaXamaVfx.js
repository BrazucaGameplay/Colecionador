import { WORLD_UNITS_PER_METER } from '../../core/config/index.js';

const TEXTURE_PREFIX = 'globina-xama-vfx-';

function smoothstep(edge0, edge1, value) {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createTexture(scene, key, width, height, pixel) {
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) throw new Error('Não foi possível criar a textura da Onda Xamânica.');
  const context = texture.getContext();
  const image = context.createImageData(width, height);
  const data = image.data;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = pixel(x / (width - 1), y / (height - 1));
      const index = (y * width + x) * 4;
      data[index] = color[0];
      data[index + 1] = color[1];
      data[index + 2] = color[2];
      data[index + 3] = color[3];
    }
  }
  context.putImageData(image, 0, 0);
  texture.refresh();
  return key;
}

function createEnergyTextures(scene) {
  const blade = createTexture(scene, TEXTURE_PREFIX + 'blade', 256, 256, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const radius = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const turbulence = Math.sin(angle * 7 + radius * 13) * 0.025 +
      Math.sin(angle * 13 - radius * 19) * 0.014;
    const outer = 0.86 + turbulence;
    const inner = 0.54 + turbulence * 0.55;
    const outerMask = 1 - smoothstep(outer - 0.035, outer + 0.025, radius);
    const innerMask = smoothstep(inner - 0.035, inner + 0.035, radius);
    const segments = 0.78 + Math.pow(Math.max(0, Math.sin(angle * 8 + 0.4)), 8) * 0.22;
    const ring = outerMask * innerMask * segments;
    const hub = 1 - smoothstep(0.13, 0.2, radius);
    const alpha = Math.max(ring, hub * 0.76);
    const edge = 1 - smoothstep(0.015, 0.075, Math.min(Math.abs(radius - outer), Math.abs(radius - inner)));
    return [
      Math.round(48 + edge * 190 + hub * 17),
      Math.round(145 + edge * 100),
      255,
      Math.round(alpha * 255)
    ];
  });
  const burst = createTexture(scene, TEXTURE_PREFIX + 'burst', 256, 256, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const angle = Math.atan2(dy, dx);
    const radius = Math.hypot(dx, dy);
    const turbulence = Math.sin(angle * 7 + radius * 11) * 0.075 +
      Math.sin(angle * 13 - radius * 17) * 0.035 +
      Math.sin(angle * 19 + radius * 23) * 0.018;
    const tendrils = Math.pow(Math.max(0, Math.sin(angle * 9 + 0.7)), 5) * 0.16;
    const edge = 1 - smoothstep(0.72 + turbulence, 1.02 + turbulence + tendrils, radius);
    const center = 1 - smoothstep(0.05, 0.42, radius);
    const alpha = Math.max(0, edge * (0.8 + center * 0.2));
    return [
      Math.round(30 + center * 225),
      Math.round(145 + center * 110),
      255,
      Math.round(alpha * 255)
    ];
  });
  const shockwave = createTexture(scene, TEXTURE_PREFIX + 'shockwave', 256, 256, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const angle = Math.atan2(dy, dx);
    const radius = Math.hypot(dx, dy);
    const edgeNoise = Math.sin(angle * 9) * 0.025 + Math.sin(angle * 17 + 0.6) * 0.012;
    const ring = (1 - smoothstep(0.78 + edgeNoise, 0.84 + edgeNoise, radius)) *
      smoothstep(0.68 + edgeNoise, 0.74 + edgeNoise, radius);
    return [112, 235, 255, Math.round(ring * 245)];
  });
  const mote = createTexture(scene, TEXTURE_PREFIX + 'mote', 96, 96, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const radius = Math.hypot(dx, dy);
    const cloud = Math.sin(u * 31 + v * 17) * 0.035 + Math.sin(u * 13 - v * 29) * 0.025;
    const alpha = 1 - smoothstep(0.2 + cloud, 0.98 + cloud, radius);
    return [Math.round(100 + alpha * 155), 225, 255, Math.round(alpha * 245)];
  });
  return [blade, burst, shockwave, mote];
}

export default class GlobinaXamaVfx {
  constructor(scene, player, characterRenderer = null) {
    if (!scene?.add || !scene?.events || !player) throw new TypeError('GlobinaXamaVfx exige cena e jogador.');
    this.scene = scene;
    this.player = player;
    this.characterRenderer = characterRenderer;
    this.effects = new Set();
    this.destroyed = false;
    this.textures = createEnergyTextures(scene);
    this.onShutdown = () => this.destroy();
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

  track(effect) {
    this.effects.add(effect);
    return effect;
  }

  release(effect) {
    this.effects.delete(effect);
    effect?.destroy?.();
  }

  playWave(target, radiusMeters = 1.5) {
    if (this.destroyed || !this.player?.alive || !target || !this.scene?.tweens) return false;
    const targetX = Number(target.x), targetY = Number(target.y);
    if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) return false;
    const dx = targetX - this.player.x, dy = targetY - this.player.y;
    if (Math.hypot(dx, dy) < 1) return false;
    const angle = Math.atan2(dy, dx);
    const origin = this.getWeaponOrigin(angle);
    const distance = Math.hypot(targetX - origin.x, targetY - origin.y);
    const impactRadius = Math.max(0.1, Number(radiusMeters) || 1.5) * WORLD_UNITS_PER_METER;
    const diameter = Math.max(76, impactRadius * 1.85);
    const blade = this.track(this.scene.add.image(origin.x, origin.y, this.textures[0])
      .setDisplaySize(diameter, diameter)
      .setRotation(angle)
      .setAlpha(1)
      .setDepth(1250));
    const duration = Math.min(420, Math.max(150, distance * 0.48));
    this.scene.tweens.add({
      targets: blade,
      x: targetX,
      y: targetY,
      angle: angle * 180 / Math.PI + 720,
      duration,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        if (this.destroyed) return;
        this.release(blade);
        this.playImpact(targetX, targetY, impactRadius, angle);
      }
    });
    return true;
  }

  playImpact(x, y, impactRadius, angle) {
    if (this.destroyed || !this.scene?.tweens) return;
    const burstSize = Math.max(136, impactRadius * 6.2);
    const burst = this.track(this.scene.add.image(x, y, this.textures[1])
      .setDisplaySize(burstSize, burstSize)
      .setScale(0.16)
      .setRotation(angle * 0.08)
      .setAlpha(1)
      .setDepth(1252));
    this.scene.tweens.add({
      targets: burst,
      scale: 1.34,
      alpha: 0,
      angle: angle * 0.08 + 32,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => this.release(burst)
    });

    const shockwaveSize = Math.max(150, impactRadius * 7.2);
    const shockwave = this.track(this.scene.add.image(x, y, this.textures[2])
      .setDisplaySize(shockwaveSize, shockwaveSize)
      .setScale(0.12)
      .setAlpha(0.95)
      .setDepth(1251));
    this.scene.tweens.add({
      targets: shockwave,
      scale: 1,
      alpha: 0,
      duration: 390,
      ease: 'Cubic.easeOut',
      onComplete: () => this.release(shockwave)
    });

    for (let index = 0; index < 18; index++) {
      const direction = (Math.PI * 2 * index) / 18 + angle * 0.11;
      const distance = impactRadius * (0.9 + (index % 4) * 0.28);
      const startX = x + Math.cos(direction) * impactRadius * 0.1;
      const startY = y + Math.sin(direction) * impactRadius * 0.1;
      const moteSize = 24 + (index % 3) * 10;
      const mote = this.track(this.scene.add.image(startX, startY, this.textures[3])
        .setDisplaySize(moteSize, moteSize)
        .setScale(0.3)
        .setRotation(direction)
        .setAlpha(1)
        .setDepth(1253));
      this.scene.tweens.add({
        targets: mote,
        x: x + Math.cos(direction) * distance,
        y: y + Math.sin(direction) * distance,
        scale: 1.12 + (index % 3) * 0.16,
        alpha: 0,
        duration: 260 + (index % 4) * 35,
        ease: 'Cubic.easeOut',
        onComplete: () => this.release(mote)
      });
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene?.events?.off('shutdown', this.onShutdown);
    for (const effect of this.effects) {
      this.scene?.tweens?.killTweensOf(effect);
      effect.destroy?.();
    }
    this.effects.clear();
    for (const key of this.textures || []) {
      if (this.scene?.textures?.exists(key)) this.scene.textures.remove(key);
    }
    this.player = null;
    this.characterRenderer = null;
    this.scene = null;
  }
}
