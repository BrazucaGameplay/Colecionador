import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import { ABILITY_VFX_ANIMATIONS } from '../../data/waifus/ability-vfx-animations.js';

/** Adaptador genérico de animações da cena para efeitos de habilidades. */
export default class SceneAbilityVfxAdapter {
  constructor(scene) {
    this.scene = scene;
    this.entries = new Set();
    this.animationKeys = new Set();
    this.destroyed = false;
    this.registerAnimations();
  }

  registerAnimations() {
    const animations = this.scene?.anims;
    if (!animations) return;
    for (const definition of ABILITY_VFX_ANIMATIONS) {
      if (animations.exists(definition.key)) continue;
      animations.create({
        key: definition.key,
        frames: definition.frames.map(frame => definition.textureKey
          ? ({ key: definition.textureKey, frame })
          : ({ key: frame })),
        frameRate: definition.frameRate * ANIMATION_SPEED_MULTIPLIER,
        repeat: definition.repeat
      });
      this.animationKeys.add(definition.key);
    }
  }

  playAt({ animationKey, frameKey, frameIndex = 0, x, y, size = 96, width = size, height = size, originX = 0.5, originY = 0.5, alpha = 1, follow = null } = {}) {
    if (this.destroyed || !this.scene?.add || !animationKey || !frameKey) return null;
    const sprite = this.scene.add.sprite(x, y, frameKey, frameIndex)
      .setDisplaySize(width, height).setOrigin(originX, originY).setDepth(1200).setAlpha(alpha);
    const entry = { sprite, follow };
    const release = () => { this.entries.delete(entry); if (sprite.active) sprite.destroy(); };
    entry.release = release; this.entries.add(entry);
    sprite.once('animationcomplete', release); sprite.play(animationKey);
    return { destroy: release };
  }

  update() {
    if (this.destroyed) return;
    for (const entry of this.entries) if (entry.follow?.alive && entry.sprite.active) entry.sprite.setPosition(entry.follow.x, entry.follow.y);
  }

  destroy() {
    if (this.destroyed) return;
    for (const entry of [...this.entries]) entry.release();
    this.entries.clear();
    for (const key of this.animationKeys) this.scene?.anims?.remove(key);
    this.animationKeys.clear();
    this.scene = null;
    this.destroyed = true;
  }
}
