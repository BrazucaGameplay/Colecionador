function getDirection(actor) {
  const x = Number(actor.facing?.x) || 0, y = Number(actor.facing?.y) || 0;
  if (Math.abs(x) > Math.abs(y)) return x >= 0 ? 'east' : 'west';
  return y < 0 ? 'north' : 'south';
}
export default class BossRenderer {
  constructor(scene, boss, definition, depthManager) {
    this.scene = scene; this.depthManager = depthManager; this.sprite = null; this.shadow = null;
    this.frameBox = { width: 68, height: 68 }; this.destroyed = false; this.reset(boss, definition);
  }
  reset(boss, definition) {
    this.boss = boss; this.definition = definition; this.currentState = null;
    this.actionUntil = 0; this.inView = true; this.shadowEnabled = false; this.currentDirection = null;
    this.lastX = boss.x; this.lastY = boss.y;
    const idle = definition.assets.idle.south;
    if (!this.scene.textures.exists(idle.key)) throw new Error('Sprite idle do Ogro não carregado: ' + idle.path);
    if (!this.sprite) this.sprite = this.scene.add.sprite(boss.x, boss.y, idle.key);
    else this.sprite.setTexture(idle.key).setPosition(boss.x, boss.y).setVisible(true);
    this.sprite.setOrigin(0.5, 0.92).setScale(4);
    this.depthManager?.apply(this.sprite, boss.y, 'actor');
    if (this.shadow) this.shadow.setPosition(boss.x, boss.y - 2).setVisible(false);
    this.play('idle', 0); return this;
  }
  setInView(visible) {
    if (this.destroyed) return;
    this.inView = Boolean(visible); this.sprite?.setVisible(this.inView);
    this.shadow?.setVisible(this.inView && this.shadowEnabled);
  }
  setShadowEnabled(enabled) {
    if (this.destroyed || !this.scene) return;
    this.shadowEnabled = Boolean(enabled);
    if (this.shadowEnabled && !this.shadow) {
      this.shadow = this.scene.add.ellipse(this.boss.x, this.boss.y - 8, 136, 48, 0x101522, 0.28);
      this.depthManager?.apply(this.shadow, this.boss.y, 'shadow');
    }
    this.shadow?.setVisible(this.inView && this.shadowEnabled);
  }
  play(state, now = 0) {
    if (this.destroyed || !this.sprite) return false;
    if ((state === 'idle' || state === 'walking') && this.currentState === 'attack' && now < this.actionUntil) return false;
    const direction = getDirection(this.boss);
    this.currentDirection = direction;
    if (state === 'idle' || state === 'death' || state === 'hit') {
      this.sprite.anims.stop();
      this.sprite.setTexture((this.definition.assets.idle[direction] || this.definition.assets.idle.south).key);
      this.currentState = 'idle'; this.actionUntil = 0;
    } else {
      const stateKey = state === 'walking' || state === 'run' ? 'run' : 'combat';
      const asset = this.definition.assets[stateKey][direction];
      if (!asset || !this.scene.textures.exists(asset.key)) return false;
      this.sprite.setTexture(asset.key);
      this.sprite.anims.play(asset.key + '-animation', true);
      this.currentState = stateKey === 'run' ? 'walking' : 'attack';
      this.actionUntil = stateKey === 'run' ? 0 : now + 1000;
    }
    this.sprite.setVisible(this.inView); this.shadow?.setVisible(this.inView && this.shadowEnabled);
    return true;
  }
  setTransform(x, y) {
    if (this.destroyed || (x === this.lastX && y === this.lastY)) return;
    this.lastX = x; this.lastY = y; this.sprite?.setPosition(x, y); this.shadow?.setPosition(x, y - 2);
    if (this.shadow) this.depthManager?.apply(this.shadow, y, 'shadow');
    if (this.sprite) this.depthManager?.apply(this.sprite, y, 'actor');
  }
  update(now = 0) {
    const direction = getDirection(this.boss);
    if (direction !== this.currentDirection && (this.currentState === 'walking' || this.currentState === 'attack')) {
      this.play(this.currentState, now);
    }
    if (this.currentState === 'attack' && now >= this.actionUntil && !this.sprite?.anims?.isPlaying) {
      this.currentState = null; return true;
    }
    return false;
  }
  release() {
    if (this.destroyed) return;
    this.sprite?.anims?.stop(); this.sprite?.setVisible(false); this.shadow?.setVisible(false);
    this.currentState = null; this.actionUntil = 0; this.inView = false; this.shadowEnabled = false; this.currentDirection = null;
    this.boss = null; this.definition = null;
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.sprite?.destroy(); this.shadow?.destroy();
    this.sprite = null; this.shadow = null; this.scene = null; this.boss = null; this.definition = null; this.depthManager = null;
  }
}
