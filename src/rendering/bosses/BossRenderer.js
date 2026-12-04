function getDirection(actor) {
  const x = Number(actor.facing?.x) || 0, y = Number(actor.facing?.y) || 0;
  if (Math.abs(x) > Math.abs(y)) return x >= 0 ? 'east' : 'west';
  return y < 0 ? 'north' : 'south';
}
const HEALTH_BAR_WIDTH = 220, HEALTH_BAR_HEIGHT = 18;
const BOSS_HUD_NAME_OFFSET = 310, BOSS_HUD_BAR_OFFSET = 298;
export default class BossRenderer {
  constructor(scene, boss, definition, depthManager) {
    this.scene = scene; this.depthManager = depthManager;
    this.sprite = null; this.shadow = null; this.nameLabel = null; this.healthBar = null;
    this.lastHealthRatio = null; this.destroyed = false;
    this.reset(boss, definition);
  }
  reset(boss, definition) {
    this.boss = boss; this.definition = definition;
    this.currentState = null; this.currentAssetKey = null; this.actionUntil = 0;
    this.inView = true; this.shadowEnabled = false; this.currentDirection = null;
    this.lastX = boss.x; this.lastY = boss.y;
    const idle = definition.assets.idle.south || Object.values(definition.assets.idle)[0];
    if (!idle?.key || !this.scene.textures.exists(idle.key)) {
      throw new Error('Sprite de repouso do Boss não carregado: ' + (idle?.path || definition.id));
    }
    if (!this.sprite) this.sprite = this.scene.add.sprite(boss.x, boss.y, idle.key);
    else this.sprite.setTexture(idle.key).setPosition(boss.x, boss.y).setVisible(true);
    const frameWidth = definition.animation?.frameSize?.width || 68;
    this.sprite.setOrigin(0.5, 0.92).setScale(6 * (68 / frameWidth));
    this.depthManager?.apply(this.sprite, boss.y, 'actor');
    const bossName = definition.bestiary?.name || definition.name;
    if (!this.nameLabel) {
      this.nameLabel = this.scene.add.text(boss.x, boss.y - BOSS_HUD_NAME_OFFSET, bossName, {
        fontFamily: 'Georgia, serif', fontSize: '32px', fontStyle: 'bold',
        color: '#fff0cf', stroke: '#35100b', strokeThickness: 6, align: 'center'
      }).setOrigin(0.5, 1);
    } else this.nameLabel.setText(bossName).setPosition(boss.x, boss.y - BOSS_HUD_NAME_OFFSET).setVisible(true);
    this.healthBar = this.healthBar || this.scene.add.graphics();
    this.healthBar.setPosition(boss.x, boss.y - BOSS_HUD_BAR_OFFSET).setVisible(true);
    this.depthManager?.apply(this.nameLabel, boss.y, 'foreground');
    this.depthManager?.apply(this.healthBar, boss.y, 'foreground');
    this.lastHealthRatio = null; this.updateHealthBar();
    if (this.shadow) this.shadow.setPosition(boss.x, boss.y - 2).setVisible(false);
    this.play('idle', 0);
    return this;
  }
  updateHealthBar() {
    if (!this.healthBar || !this.boss) return;
    const maximum = Math.max(1, Number(this.boss.maxHealth) || 1);
    const current = Math.max(0, Math.min(maximum, Number(this.boss.health) || 0));
    const ratio = current / maximum;
    if (ratio === this.lastHealthRatio) return;
    this.lastHealthRatio = ratio; this.healthBar.clear();
    this.healthBar.fillStyle(0x1b100f, 0.96);
    this.healthBar.fillRect(-HEALTH_BAR_WIDTH / 2, 0, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT);
    if (ratio > 0) {
      this.healthBar.fillStyle(0xc93636, 1);
      this.healthBar.fillRect(-HEALTH_BAR_WIDTH / 2 + 1, 1, (HEALTH_BAR_WIDTH - 2) * ratio, HEALTH_BAR_HEIGHT - 2);
    }
    this.healthBar.lineStyle(1, 0xf2d49a, 0.98);
    this.healthBar.strokeRect(-HEALTH_BAR_WIDTH / 2, 0, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT);
  }
  setInView(visible) {
    if (this.destroyed) return;
    this.inView = Boolean(visible);
    this.sprite?.setVisible(this.inView); this.nameLabel?.setVisible(this.inView);
    this.healthBar?.setVisible(this.inView); this.shadow?.setVisible(this.inView && this.shadowEnabled);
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
  resolveAsset(state, direction) {
    const assets = this.definition.assets?.[state] || {};
    return assets[direction] || assets.south || Object.values(assets)[0] || null;
  }
  play(state, now = 0) {
    if (this.destroyed || !this.sprite) return false;
    if ((state === 'idle' || state === 'walking') && this.currentState === 'attack' && now < this.actionUntil) return false;
    const direction = getDirection(this.boss); this.currentDirection = direction;
    if (state === 'idle' || state === 'death' || state === 'hit') {
      const asset = this.resolveAsset('idle', direction);
      if (!asset?.key || !this.scene.textures.exists(asset.key)) return false;
      this.sprite.anims.stop(); this.sprite.setTexture(asset.key);
      this.currentAssetKey = asset.key; this.currentState = 'idle'; this.actionUntil = 0;
    } else {
      const stateKey = state === 'walking' || state === 'run' ? 'run' : 'combat';
      const asset = this.resolveAsset(stateKey, direction);
      if (!asset?.key || !this.scene.textures.exists(asset.key)) return false;
      if (this.currentAssetKey !== asset.key || !this.sprite.anims.isPlaying) {
        this.sprite.setTexture(asset.key); this.sprite.anims.play(asset.key + '-animation', true);
      }
      this.currentAssetKey = asset.key; this.currentState = stateKey === 'run' ? 'walking' : 'attack';
      const config = this.definition.animation?.states?.[stateKey];
      this.actionUntil = stateKey === 'run' ? 0
        : now + ((config?.frames || 1) / Math.max(1, config?.frameRate || 1)) * 1000;
    }
    this.sprite.setVisible(this.inView); this.nameLabel?.setVisible(this.inView);
    this.healthBar?.setVisible(this.inView); this.shadow?.setVisible(this.inView && this.shadowEnabled);
    return true;
  }
  setTransform(x, y) {
    if (this.destroyed || (x === this.lastX && y === this.lastY)) return;
    this.lastX = x; this.lastY = y;
    this.sprite?.setPosition(x, y); this.nameLabel?.setPosition(x, y - BOSS_HUD_NAME_OFFSET);
    this.healthBar?.setPosition(x, y - BOSS_HUD_BAR_OFFSET); this.shadow?.setPosition(x, y - 2);
    if (this.shadow) this.depthManager?.apply(this.shadow, y, 'shadow');
    if (this.sprite) this.depthManager?.apply(this.sprite, y, 'actor');
    if (this.nameLabel) this.depthManager?.apply(this.nameLabel, y, 'foreground');
    if (this.healthBar) this.depthManager?.apply(this.healthBar, y, 'foreground');
  }
  update(now = 0) {
    this.updateHealthBar();
    const direction = getDirection(this.boss);
    if (direction !== this.currentDirection && (this.currentState === 'walking' || this.currentState === 'attack')) this.play(this.currentState, now);
    if (this.currentState === 'attack' && now >= this.actionUntil && !this.sprite?.anims?.isPlaying) {
      this.currentState = null; this.currentAssetKey = null; return true;
    }
    return false;
  }
  release() {
    if (this.destroyed) return;
    this.sprite?.anims?.stop(); this.sprite?.setVisible(false); this.nameLabel?.setVisible(false);
    this.healthBar?.setVisible(false); this.shadow?.setVisible(false);
    this.currentState = null; this.currentAssetKey = null; this.actionUntil = 0;
    this.inView = false; this.shadowEnabled = false; this.currentDirection = null; this.lastHealthRatio = null;
    this.boss = null; this.definition = null;
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.sprite?.destroy(); this.nameLabel?.destroy();
    this.healthBar?.destroy(); this.shadow?.destroy();
    this.sprite = null; this.nameLabel = null; this.healthBar = null; this.shadow = null;
    this.scene = null; this.boss = null; this.definition = null; this.depthManager = null;
  }
}
