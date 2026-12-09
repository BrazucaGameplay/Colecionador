import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
function getDirection(actor) {
  const x = Number(actor.facing?.x) || 0, y = Number(actor.facing?.y) || 0;
  if (Math.abs(x) > Math.abs(y)) return x >= 0 ? 'east' : 'west';
  return y < 0 ? 'north' : 'south';
}
const HEALTH_BAR_WIDTH = 440, HEALTH_BAR_HEIGHT = 36;
const BOSS_HUD_NAME_GAP = 56, BOSS_HUD_BAR_GAP = 40;
export default class BossRenderer {
  constructor(scene, boss, definition, depthManager) {
    this.scene = scene; this.depthManager = depthManager; this.sprite = null; this.shadow = null;
    this.nameLabel = null; this.levelLabel = null; this.healthBar = null; this.frameBox = null; this.lastHealthRatio = null;
    this.attackEffectSprite = null; this.destroyed = false; this.reset(boss, definition);
  }
  reset(boss, definition) {
    this.boss = boss; this.definition = definition; this.currentState = null; this.currentAssetKey = null;
    this.actionUntil = 0; this.actionDurationMs = 0; this.inView = true; this.shadowEnabled = false; this.currentDirection = null;
    this.lastX = boss.x; this.lastY = boss.y;
    this.attackEffectSprite?.anims?.stop(); this.attackEffectSprite?.setVisible(false);
    const idle = definition.assets?.idle?.south || Object.values(definition.assets?.idle || {})[0];
    if (!idle?.key || !this.scene.textures.exists(idle.key)) throw new Error('Sprite de repouso do Boss não carregado: ' + (idle?.path || definition.id));
    if (!this.sprite) this.sprite = this.scene.add.sprite(boss.x, boss.y, idle.key);
    else this.sprite.setTexture(idle.key).setPosition(boss.x, boss.y).setVisible(true);
    const width = definition.animation?.frameSize?.width || 68, height = definition.animation?.frameSize?.height || width;
    const scale = 6 * (68 / width) * (Number(this.definition.visualScaleMultiplier) || 1);
    this.sprite.setOrigin(0.5, 0.92).setScale(scale).setFrame(definition.animation?.states?.idle?.frame ?? 0);
    this.frameBox = { width: width * scale, height: height * scale };
    const name = (definition.bestiary?.name || definition.name) + '  •  ';
    const level = String(Math.max(1, Math.floor(Number(boss.level) || 1)));
    const labelStyle = {
      fontFamily: 'Georgia, serif', fontSize: '64px', fontStyle: 'bold',
      color: '#fff0cf', stroke: '#35100b', strokeThickness: 12, align: 'left'
    };
    if (!this.nameLabel) this.nameLabel = this.scene.add.text(boss.x, boss.y, name, labelStyle).setOrigin(0, 1);
    else this.nameLabel.setText(name).setVisible(true);
    if (!this.levelLabel) this.levelLabel = this.scene.add.text(boss.x, boss.y, level, {
      ...labelStyle, color: '#ff2020'
    }).setOrigin(0, 1);
    else this.levelLabel.setText(level).setVisible(true);
    this.healthBar = this.healthBar || this.scene.add.graphics();
    this.healthBar.setVisible(true);
    this.updateHudPosition(boss.x, boss.y);
    this.depthManager?.apply(this.sprite, boss.y, 'actor');
    this.depthManager?.apply(this.nameLabel, boss.y, 'foreground'); this.depthManager?.apply(this.levelLabel, boss.y, 'foreground');
    this.depthManager?.apply(this.healthBar, boss.y, 'foreground');
    this.lastHealthRatio = null; this.updateHealthBar();
    if (this.shadow) this.shadow.setPosition(boss.x, boss.y - 2).setVisible(false);
    this.play('idle', 0); return this;
  }
  updateHudPosition(x, y) {
    if (!this.sprite || !this.frameBox) return;
    const originY = Number.isFinite(this.sprite.originY) ? this.sprite.originY : 0.5;
    const spriteTop = y - this.frameBox.height * originY;
    const nameWidth = this.nameLabel?.width || 0;
    const levelWidth = this.levelLabel?.width || 0;
    const labelGap = 16;
    const labelLeft = x - (nameWidth + labelGap + levelWidth) / 2;
    this.nameLabel?.setPosition(labelLeft, spriteTop - BOSS_HUD_NAME_GAP);
    this.levelLabel?.setPosition(labelLeft + nameWidth + labelGap, spriteTop - BOSS_HUD_NAME_GAP);
    this.healthBar?.setPosition(x, spriteTop - BOSS_HUD_BAR_GAP);
  }
  updateHealthBar() {
    if (!this.healthBar || !this.boss) return;
    const max = Math.max(1, Number(this.boss.maxHealth) || 1);
    const ratio = Math.max(0, Math.min(max, Number(this.boss.health) || 0)) / max;
    if (ratio === this.lastHealthRatio) return;
    this.lastHealthRatio = ratio; this.healthBar.clear(); this.healthBar.fillStyle(0x1b100f, 0.96);
    this.healthBar.fillRect(-HEALTH_BAR_WIDTH / 2, 0, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT);
    if (ratio > 0) { this.healthBar.fillStyle(0xc93636, 1); this.healthBar.fillRect(-HEALTH_BAR_WIDTH / 2 + 1, 1, (HEALTH_BAR_WIDTH - 2) * ratio, HEALTH_BAR_HEIGHT - 2); }
    this.healthBar.lineStyle(1, 0xf2d49a, 0.98); this.healthBar.strokeRect(-HEALTH_BAR_WIDTH / 2, 0, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT);
  }
  setInView(visible) {
    if (this.destroyed) return; this.inView = Boolean(visible); this.sprite?.setVisible(this.inView);
    this.nameLabel?.setVisible(this.inView); this.levelLabel?.setVisible(this.inView); this.healthBar?.setVisible(this.inView);
    this.attackEffectSprite?.setVisible(this.inView && this.attackEffectSprite.anims.isPlaying);
    this.shadow?.setVisible(this.inView && this.shadowEnabled);
  }
  setShadowEnabled(enabled) {
    if (this.destroyed || !this.scene) return; this.shadowEnabled = Boolean(enabled);
    if (this.shadowEnabled && !this.shadow) {
      const shadowScale = Number(this.definition.visualScaleMultiplier) || 1;
      this.shadow = this.scene.add.ellipse(this.boss.x, this.boss.y - 8, 136 * shadowScale, 48 * shadowScale, 0x101522, 0.28);
      this.depthManager?.apply(this.shadow, this.boss.y, 'shadow');
    }
    this.shadow?.setVisible(this.inView && this.shadowEnabled);
  }
  resolveAsset(state, direction) {
    const assets = this.definition.assets?.[state] || {};
    return assets[direction] || assets.south || Object.values(assets)[0] || null;
  }
  playBasicAttackEffect(durationMs, target = null) {
    const config = this.definition?.basicAttack?.animation;
    if (!config?.key || !Array.isArray(config.frames) || !config.frames.length || !this.scene.anims.exists(config.key)) return false;
    const firstFrameKey = config.key + '-' + config.frames[0];
    if (!this.scene.textures.exists(firstFrameKey)) return false;
    if (!this.attackEffectSprite) {
      this.attackEffectSprite = this.scene.add.sprite(this.boss.x, this.boss.y, firstFrameKey)
        .setOrigin(this.sprite.originX ?? 0.5, this.sprite.originY ?? 0.92)
        .setScale(this.sprite.scaleX ?? 1, this.sprite.scaleY ?? 1);
    }
    this.attackEffectSprite.anims.stop();
    const anchorX = Number.isFinite(target?.x) ? target.x : this.boss.x;
    const anchorY = Number.isFinite(target?.y) ? target.y : this.boss.y;
    this.attackEffectSprite.setTexture(firstFrameKey).setFrame(0)
      .setPosition(anchorX, anchorY)
      .setOrigin(this.sprite.originX ?? 0.5, this.sprite.originY ?? 0.92)
      .setScale(this.sprite.scaleX ?? 1, this.sprite.scaleY ?? 1)
      .setVisible(this.inView);
    if (this.depthManager) this.depthManager.apply(this.attackEffectSprite, anchorY, 'actor');
    else this.attackEffectSprite.setDepth(Number(this.sprite.depth) || 0);
    if (Number.isFinite(durationMs) && durationMs > 0) this.attackEffectSprite.anims.play({ key: config.key, duration: durationMs, repeat: 0 }, true);
    else this.attackEffectSprite.anims.play(config.key, true);
    return true;
  }
  play(state, now = 0, _target = null, durationMs = null) {
    if (this.destroyed || !this.sprite) return false;
    if (this.currentState === 'death' && state !== 'death') return false;
    if ((state === 'idle' || state === 'walking' || state === 'hit') && this.currentState === 'attack' && now < this.actionUntil) return false;
    if (state === 'death') {
      const asset = this.resolveAsset('death', 'south');
      if (!asset?.key || !this.scene.textures.exists(asset.key)) return false;
      const config = this.definition.animation?.states?.death;
      this.sprite.anims.stop(); this.sprite.setTexture(asset.key).setFrame(0); this.sprite.anims.play(asset.key + '-animation', true);
      this.currentAssetKey = asset.key; this.currentState = 'death'; this.currentDirection = 'south';
      const deathRate = Math.max(1, Number(config?.frameRate) || 1) * (config?.frameRate ? ANIMATION_SPEED_MULTIPLIER : 1);
      this.actionUntil = now + ((config?.frames || 1) / deathRate) * 1000;
    } else if (state === 'idle' || state === 'hit') {
      const asset = this.resolveAsset('idle', getDirection(this.boss));
      if (!asset?.key || !this.scene.textures.exists(asset.key)) return false;
      this.sprite.anims.stop(); this.sprite.setTexture(asset.key).setFrame(this.definition.animation?.states?.idle?.frame ?? 0);
      this.currentAssetKey = asset.key; this.currentState = 'idle'; this.currentDirection = getDirection(this.boss); this.actionUntil = 0;
    } else {
      const key = state === 'walking' || state === 'run' ? 'run' : 'combat';
      const direction = getDirection(this.boss), asset = this.resolveAsset(key, direction);
      if (!asset?.key || !this.scene.textures.exists(asset.key)) return false;
      const config = this.definition.animation?.states?.[key];
      const configuredRate = Math.max(1, Number(config?.frameRate) || 1) * (config?.frameRate ? ANIMATION_SPEED_MULTIPLIER : 1);
      const configuredDuration = ((config?.frames || 1) / configuredRate) * 1000;
      const attackDuration = key === 'run' ? 0 : (
        Number.isFinite(durationMs) && durationMs > 0
          ? durationMs / (config?.frameRate ? ANIMATION_SPEED_MULTIPLIER : 1)
          : (this.currentState === 'attack' && this.actionDurationMs > 0 ? this.actionDurationMs : configuredDuration)
      );
      if (state === 'attack' || this.currentAssetKey !== asset.key || !this.sprite.anims.isPlaying) {
        this.sprite.anims.stop();
        this.sprite.setTexture(asset.key).setFrame(0);
        if (key === 'run') this.sprite.anims.play(asset.key + '-animation', true);
        else this.sprite.anims.play({ key: asset.key + '-animation', duration: attackDuration, repeat: 0 }, true);
      }
      this.currentAssetKey = asset.key; this.currentState = key === 'run' ? 'walking' : 'attack'; this.currentDirection = direction;
      this.actionDurationMs = attackDuration;
      this.actionUntil = key === 'run' ? 0 : now + attackDuration;
      if (state === 'attack') this.playBasicAttackEffect(attackDuration, _target);
    }
    this.sprite.setVisible(this.inView); this.nameLabel?.setVisible(this.inView); this.levelLabel?.setVisible(this.inView); this.healthBar?.setVisible(this.inView);
    this.shadow?.setVisible(this.inView && this.shadowEnabled); return true;
  }
  setTransform(x, y) {
    if (this.destroyed || (x === this.lastX && y === this.lastY)) return;
    this.lastX = x; this.lastY = y; this.sprite?.setPosition(x, y);
    this.updateHudPosition(x, y);
    this.shadow?.setPosition(x, y - 2);
    if (this.shadow) this.depthManager?.apply(this.shadow, y, 'shadow');
    if (this.sprite) this.depthManager?.apply(this.sprite, y, 'actor');
    if (this.nameLabel) this.depthManager?.apply(this.nameLabel, y, 'foreground');
    if (this.levelLabel) this.depthManager?.apply(this.levelLabel, y, 'foreground');
    if (this.healthBar) this.depthManager?.apply(this.healthBar, y, 'foreground');
  }
  update(now = 0) {
    this.updateHealthBar(); const direction = getDirection(this.boss);
    if (this.attackEffectSprite?.visible && !this.attackEffectSprite.anims.isPlaying) this.attackEffectSprite.setVisible(false);
    if (direction !== this.currentDirection && (this.currentState === 'walking' || this.currentState === 'attack')) this.play(this.currentState, now);
    if (this.currentState === 'attack' && now >= this.actionUntil && !this.sprite?.anims?.isPlaying) {
      this.currentState = null; this.currentAssetKey = null; this.actionDurationMs = 0; return true;
    }
    return false;
  }
  release() {
    if (this.destroyed) return; this.sprite?.anims?.stop(); this.sprite?.setVisible(false);
    this.nameLabel?.setVisible(false); this.levelLabel?.setVisible(false); this.healthBar?.setVisible(false); this.shadow?.setVisible(false);
    this.attackEffectSprite?.anims?.stop(); this.attackEffectSprite?.setVisible(false);
    this.currentState = null; this.currentAssetKey = null; this.actionUntil = 0; this.actionDurationMs = 0; this.inView = false;
    this.shadowEnabled = false; this.currentDirection = null; this.lastHealthRatio = null;
    this.boss = null; this.definition = null; this.frameBox = null;
  }
  destroy() {
    if (this.destroyed) return; this.destroyed = true; this.sprite?.destroy(); this.nameLabel?.destroy(); this.levelLabel?.destroy();
    this.healthBar?.destroy(); this.shadow?.destroy(); this.attackEffectSprite?.destroy(); this.attackEffectSprite = null; this.sprite = null; this.nameLabel = null; this.levelLabel = null;
    this.healthBar = null; this.shadow = null; this.frameBox = null; this.scene = null;
    this.boss = null; this.definition = null; this.depthManager = null;
  }
}
