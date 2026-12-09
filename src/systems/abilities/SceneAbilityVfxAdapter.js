/** Adaptador genérico de animações da cena para efeitos de habilidades. */
export default class SceneAbilityVfxAdapter {
  constructor(scene) { this.scene = scene; this.entries = new Set(); this.destroyed = false; }
  playAt({ animationKey, frameKey, x, y, size = 96, width = size, height = size, originX = 0.5, originY = 0.5, alpha = 1, follow = null } = {}) {
    if (this.destroyed || !this.scene?.add || !animationKey || !frameKey) return null;
    const sprite = this.scene.add.sprite(x, y, frameKey)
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
    this.entries.clear(); this.scene = null; this.destroyed = true;
  }
}
