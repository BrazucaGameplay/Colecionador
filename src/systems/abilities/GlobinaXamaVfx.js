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
      const color = pixel(x / (width - 1), y / (height - 1), x, y);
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
  const wave = createTexture(scene, TEXTURE_PREFIX + 'wave', 512, 256, (u, v) => {
    const center = 0.5 + Math.sin(u * 10.5) * 0.035 + Math.sin(u * 23 + 0.8) * 0.018;
    const fan = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72) * 0.43 + 0.018;
    const turbulence = (Math.sin(u * 37 + v * 19) + Math.sin(u * 71 - v * 31) * 0.45 +
      Math.sin(u * 113 + v * 53) * 0.22) * 0.012;
    const distance = Math.abs(v - center) / (fan + turbulence);
    const edge = 1 - smoothstep(0.72, 1.08, distance);
    const wisps = Math.max(0, Math.sin(u * 54 + v * 17) * 0.5 + 0.5);
    const core = 1 - smoothstep(0.08, 0.27, Math.abs(v - center));
    const alpha = Math.max(0, edge * (0.82 + wisps * 0.18) * (0.94 - u * 0.12));
    return [
      Math.round(22 + core * 210),
      Math.round(105 + core * 145),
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
    const tendrils = Math.pow(Math.max(0, Math.sin(angle * 9 + 0.7)), 5) * 0.13;
    const edge = 1 - smoothstep(0.72 + turbulence, 1.02 + turbulence + tendrils, radius);
    const center = 1 - smoothstep(0.05, 0.42, radius);
    const alpha = Math.max(0, edge * (0.78 + center * 0.22));
    return [
      Math.round(30 + center * 225),
      Math.round(145 + center * 110),
      255,
      Math.round(alpha * 255)
    ];
  });
  const mote = createTexture(scene, TEXTURE_PREFIX + 'mote', 96, 96, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const radius = Math.hypot(dx, dy);
    const cloud = Math.sin(u * 31 + v * 17) * 0.035 + Math.sin(u * 13 - v * 29) * 0.025;
    const alpha = 1 - smoothstep(0.2 + cloud, 0.98 + cloud, radius);
    return [Math.round(100 + alpha * 155), 225, 255, Math.round(alpha * 238)];
  });
  return [wave, burst, mote];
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
    const halfWidth = Math.max(82, Math.min(178, distance * 0.42));
    const wave = this.track(this.scene.add.image(origin.x, origin.y, this.textures[0])
      .setOrigin(0.025, 0.5)
      .setRotation(angle)
      .setDisplaySize(Math.max(1, distance), halfWidth * 2.2)
      .setScale(0.025, 1)
      .setAlpha(0.99)
      .setDepth(1250));
    const duration = Math.min(360, Math.max(190, distance * 0.48));
    this.scene.tweens.add({
      targets: wave,
      scaleX: 1.08,
      alpha: 0.92,
      duration,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (this.destroyed) return;
        this.release(wave);
        this.playImpact(targetX, targetY, impactRadius, angle);
      }
    });
    return true;
  }

  playImpact(x, y, impactRadius, angle) {
    if (this.destroyed || !this.scene?.tweens) return;
    const size = Math.max(92, impactRadius * 4.5);
    const burst = this.track(this.scene.add.image(x, y, this.textures[1])
      .setDisplaySize(size, size)
      .setScale(0.2)
      .setRotation(angle * 0.08)
      .setAlpha(0.98)
      .setDepth(1252));
    this.scene.tweens.add({
      targets: burst,
      scale: 1.16,
      alpha: 0,
      angle: angle * 0.08 + 24,
      duration: 340,
      ease: 'Cubic.easeOut',
      onComplete: () => this.release(burst)
    });

    for (let index = 0; index < 14; index++) {
      const direction = (Math.PI * 2 * index) / 14 + angle * 0.11;
      const distance = impactRadius * (0.62 + (index % 4) * 0.19);
      const startX = x + Math.cos(direction) * impactRadius * 0.12;
      const startY = y + Math.sin(direction) * impactRadius * 0.12;
      const mote = this.track(this.scene.add.image(startX, startY, this.textures[2])
        .setDisplaySize(18 + (index % 3) * 9, 18 + (index % 3) * 9)
        .setScale(0.35)
        .setRotation(direction)
        .setAlpha(0.9)
        .setDepth(1253));
      this.scene.tweens.add({
        targets: mote,
        x: x + Math.cos(direction) * distance,
        y: y + Math.sin(direction) * distance,
        scale: 1.05 + (index % 3) * 0.18,
        alpha: 0,
        duration: 230 + (index % 4) * 35,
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
