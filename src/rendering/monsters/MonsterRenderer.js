import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import { getVisibleSpriteTopY } from '../get-visible-sprite-top.js';
const MONSTER_LEVEL_LABEL_GAP = 12;
const OCTANT_DIRECTIONS = Object.freeze([
  'east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'
]);

function getDirection(actor, supportedDirections = null) {
  const x = Number(actor.facing?.x) || 0;
  const y = Number(actor.facing?.y) || 0;
  if (x === 0 && y === 0) return 'south';
  const octant = Math.round(Math.atan2(y, x) / (Math.PI / 4));
  const direction = OCTANT_DIRECTIONS[(octant + OCTANT_DIRECTIONS.length) % OCTANT_DIRECTIONS.length];
  if (!supportedDirections || supportedDirections.includes(direction)) return direction;
  if (Math.abs(x) > Math.abs(y)) return x >= 0 ? 'east' : 'west';
  return y < 0 ? 'north' : 'south';
}

export function fitMonsterFrameScale(frameWidth, frameHeight, targetWidth, targetHeight) {
  if (![frameWidth, frameHeight, targetWidth, targetHeight].every(value => Number.isFinite(value) && value > 0)) return 1;
  return Math.min(targetWidth / frameWidth, targetHeight / frameHeight);
}

export function isMonsterInView(x, y, width, height, view, padding = 0) {
  if (![x, y, width, height].every(Number.isFinite) || !view ||
      !Number.isFinite(view.x) || !Number.isFinite(view.y)) return true;
  const right = Number.isFinite(view.right) ? view.right : view.x + view.width;
  const bottom = Number.isFinite(view.bottom) ? view.bottom : view.y + view.height;
  if (!Number.isFinite(right) || !Number.isFinite(bottom)) return true;
  const halfWidth = Math.max(0, width) / 2;
  const halfHeight = Math.max(0, height) / 2;
  return x + halfWidth >= view.x - padding && x - halfWidth <= right + padding &&
    y + halfHeight >= view.y - padding && y - halfHeight <= bottom + padding;
}

export default class MonsterRenderer {
  constructor(scene, monster, definition, depthManager) {
    this.scene = scene;
    this.depthManager = depthManager;
    this.sprite = null;
    this.shadow = null;
    this.frameBox = null;
    this.levelLabel = null;
    this.destroyed = false;
    this.projectiles = new Set();
    this.reset(monster, definition);
  }

  reset(monster, definition) {
    this.clearProjectiles();
    this.monster = monster;
    this.definition = definition;
    this.currentState = null;
    this.currentDirection = null;
    this.currentPack = null;
    this.actionUntil = 0;
    this.actionDurationMs = 0;
    this.inView = true;
    this.shadowEnabled = false;
    this.lastX = monster.x;
    this.lastY = monster.y;
    const levelText = String(Math.max(1, Math.floor(Number(monster.level) || 1)));
    if (!this.levelLabel && this.scene.add?.text) {
      this.levelLabel = this.scene.add.text(monster.x, monster.y, levelText, {
        fontFamily: 'Arial, sans-serif', fontSize: '48px', fontStyle: 'bold',
        color: '#fff4d6', stroke: '#1b140e', strokeThickness: 5, align: 'center'
      }).setOrigin(0.5, 1);
    } else {
      this.levelLabel?.setText(levelText).setVisible(true);
    }
    const visual = definition.visual;
    const idle = visual?.enabled ? visual.animations?.idle : null;
    const idleDirection = idle?.directionFiles
      ? getDirection(monster, Object.keys(idle.directionFiles))
      : null;
    const idleTextureKey = idle?.directionFiles
      ? idle.key + '-' + idleDirection
      : idle?.key;

    if (idle && idleTextureKey && this.scene.textures.exists(idleTextureKey)) {
      if (!this.sprite) this.sprite = this.scene.add.sprite(monster.x, monster.y, idleTextureKey);
      else {
        this.sprite.anims?.stop();
        this.sprite.setTexture(idleTextureKey).setPosition(monster.x, monster.y).setVisible(true);
      }
      this.sprite.setOrigin(visual.originX ?? 0.5, visual.originY ?? 0.92);
      const frame = this.sprite.frame;
      const baseScale = Number.isFinite(visual.scale) ? visual.scale : 1;
      this.baseScale = baseScale;
      // Spritesheets usam o tamanho declarado do quadro, nunca o __BASE do atlas inteiro.
      const frameWidth = idle.frameWidth || frame.realWidth || frame.width;
      const frameHeight = idle.frameHeight || frame.realHeight || frame.height;
      this.frameBox = {
        width: Math.max(1, frameWidth) * baseScale,
        height: Math.max(1, frameHeight) * baseScale
      };
      this.currentPack = idle;
      this.applyFrameScale(idle);
      this.depthManager?.apply(this.sprite, monster.y, 'actor');
      this.play('idle');
    } else if (this.sprite) this.sprite.setVisible(false);

    if (this.shadow) {
      this.shadow.setPosition(monster.x, monster.y - 2).setVisible(false);
      this.depthManager?.apply(this.shadow, monster.y, 'shadow');
    }
    this.levelLabel?.setVisible(this.inView);
    this.updateLevelLabelPosition(monster.x, monster.y);
    return this;
  }

  updateLevelLabelPosition(x, y) {
    if (!this.levelLabel || !this.monster) return;
    const spriteTop = getVisibleSpriteTopY(
      this.sprite, y, this.frameBox?.height || 32,
      Number(this.definition?.visual?.originY ?? 0.92)
    );
    this.levelLabel.setPosition(x, spriteTop - MONSTER_LEVEL_LABEL_GAP);
    this.depthManager?.apply(this.levelLabel, y, 'foreground');
  }

  applyFrameScale(pack = this.currentPack) {
    if (!this.sprite || !this.frameBox) return;
    // Quadros de spritesheet têm dimensões fixas: preserve a escala de mundo configurada.
    // setTexture() pode deixar __BASE ativo até o primeiro frame da animação; não calcule
    // a escala a partir desse frame transitório, que representa o atlas inteiro.
    if (pack?.frameWidth && pack?.frameHeight) {
      this.sprite.setScale(this.baseScale);
      return;
    }
    const frame = this.sprite.frame;
    this.sprite.setScale(fitMonsterFrameScale(
      frame.realWidth || frame.width, frame.realHeight || frame.height,
      this.frameBox.width, this.frameBox.height
    ));
  }

  setInView(visible) {
    if (this.destroyed) return;
    const next = Boolean(visible);
    if (this.inView === next) return;
    this.inView = next;
    this.sprite?.setVisible(next);
    this.levelLabel?.setVisible(next);
    this.shadow?.setVisible(next && this.shadowEnabled);
  }

  setShadowEnabled(enabled) {
    if (this.destroyed || !this.sprite || !this.scene) return;
    this.shadowEnabled = Boolean(enabled);
    if (!this.shadowEnabled) {
      this.shadow?.setVisible(false);
      return;
    }
    if (!this.shadow) {
      const shadowScale = Math.max(0, Number(this.definition.visual?.shadowScale) || 1);
      this.shadow = this.scene.add.ellipse(
        this.monster.x, this.monster.y - 2,
        26 * shadowScale, 9 * shadowScale, 0x101522, 0.24
      );
      this.depthManager?.apply(this.shadow, this.monster.y, 'shadow');
    }
    this.shadow.setVisible(this.inView && this.currentState !== 'death');
  }

  play(state, now = 0, target = null, durationMs = null, onAttackImpact = null) {
    if (this.destroyed || !this.sprite) return false;
    if (this.currentState === 'death' && state !== 'death') return false;
    if ((state === 'idle' || state === 'walking') &&
        this.currentState === 'attack' && now < this.actionUntil) return false;

    const animations = this.definition.visual?.animations || {};
    const requested = animations[state] || animations.idle;
    if (!requested) return false;

    const supportedDirections = requested.directionRows
      ? Object.keys(requested.directionRows)
      : requested.directionFiles ? Object.keys(requested.directionFiles) : null;
    const direction = getDirection(this.monster, supportedDirections);
    const hasDirectionalRows = Boolean(requested.directionRows);
    const hasDirectionalFiles = Boolean(requested.directionFiles);
    const directionalKey = (hasDirectionalRows || hasDirectionalFiles) && !requested.staticFrame
      ? requested.key + '-' + direction
      : null;
    // Atlas 4-way mantém uma única textura; folhas separadas usam uma textura por direção.
    const textureKey = hasDirectionalFiles ? directionalKey : requested.key;
    if (!this.scene.textures.exists(textureKey)) return false;
    const attackDuration = state === 'attack'
      ? ((Number.isFinite(durationMs) && durationMs > 0
          ? durationMs
          : (this.currentState === 'attack' && this.actionDurationMs > 0
              ? this.actionDurationMs
              : Number(requested.durationMs) || Number(this.definition.visual?.attackDurationMs) || 350)) /
          (requested.frameRate ? ANIMATION_SPEED_MULTIPLIER : 1))
      : 0;
    const changed = state === 'attack' || this.currentState !== state ||
      this.sprite.texture?.key !== textureKey ||
      ((directionalKey || requested.staticFrame) && this.currentDirection !== direction);
    if (!changed) return true;

    this.sprite.anims?.stop();
    this.sprite.setTexture(textureKey);
    if (requested.staticFrame) {
      const row = requested.directionRows?.[direction];
      if (!Number.isInteger(row) || !Number.isInteger(requested.frameCount) || requested.frameCount < 1) return false;
      this.sprite.setFrame(row * requested.frameCount);
    } else if (directionalKey && this.scene.anims.exists(directionalKey)) {
      if (state === 'attack') this.sprite.anims.play({ key: directionalKey, duration: attackDuration, repeat: 0 }, true);
      else this.sprite.anims.play(directionalKey, true);
    }
    this.currentPack = requested;
    this.applyFrameScale(requested);
    this.updateLevelLabelPosition(this.monster.x, this.monster.y);
    this.currentState = state;
    this.currentDirection = direction;
    this.sprite.setVisible(this.inView);
    this.levelLabel?.setVisible(this.inView);
    this.shadow?.setVisible(this.inView && this.shadowEnabled && state !== 'death');

    if (state === 'attack') {
      this.actionDurationMs = attackDuration;
      this.actionUntil = now + attackDuration;
    } else if (state === 'death') {
      this.actionDurationMs = 0;
      const deathDuration = Number(requested.durationMs) || Number(this.definition.deathDurationMs) || 600;
      this.actionUntil = now + deathDuration / (requested.frameRate ? ANIMATION_SPEED_MULTIPLIER : 1);
    } else {
      this.actionDurationMs = 0;
      this.actionUntil = 0;
    }
    if (state === 'attack' && this.monster.speciesId === 'goblin') this.throwDaggerAt(target);
    if (state === 'attack' && this.monster.speciesId === 'goblin-xama' &&
        !this.throwPurpleOrbAt(target, onAttackImpact, now)) onAttackImpact?.(now);
    return true;
  }

  throwPurpleOrbAt(target, onImpact, launchNow = 0) {
    if (this.destroyed || !this.scene?.add?.circle || !this.scene?.tweens || !this.monster?.alive || !target?.alive) return false;
    const dx = target.x - this.monster.x;
    const dy = target.y - this.monster.y;
    const distance = Math.hypot(dx, dy);
    if (!Number.isFinite(distance) || distance < 1) return false;
    const angle = Math.atan2(dy, dx);
    const startX = this.monster.x + Math.cos(angle) * 28;
    const startY = this.monster.y - 34 + Math.sin(angle) * 12;
    const glow = this.scene.add.circle(0, 0, 17, 0x8b2cff, 0.24);
    const aura = this.scene.add.circle(0, 0, 10, 0xb34cff, 0.72);
    const core = this.scene.add.circle(0, 0, 5, 0xf0d7ff, 1);
    const orb = this.scene.add.container(startX, startY, [glow, aura, core]).setDepth(1200);
    const entry = { container: orb, tween: null };
    this.projectiles.add(entry);
    const finish = () => {
      this.projectiles.delete(entry);
      if (orb.active) orb.destroy();
    };
    const duration = Math.min(1400, Math.max(220, distance / 700 * 1000));
    entry.tween = this.scene.tweens.add({
      targets: orb, x: target.x, y: target.y - 12, scale: 1.35, duration, ease: 'Linear',
      onComplete: () => {
        if (this.monster?.alive && target?.alive) {
          const currentNow = Number(this.scene?.time?.now);
          onImpact?.(Number.isFinite(currentNow) ? currentNow : launchNow + duration);
        }
        finish();
      },
      onStop: finish
    });
    return true;
  }

  throwDaggerAt(target) {
    if (this.destroyed || !this.scene?.add || !this.scene?.tweens || !this.monster?.alive || !target?.alive) return false;
    const dx = target.x - this.monster.x;
    const dy = target.y - this.monster.y;
    const distance = Math.hypot(dx, dy);
    if (!Number.isFinite(distance) || distance < 1) return false;

    const angle = Math.atan2(dy, dx);
    const startX = this.monster.x + Math.cos(angle) * 18;
    const startY = this.monster.y - 22 + Math.sin(angle) * 10;
    const dagger = this.scene.add.graphics();
    dagger.fillStyle(0x27313d, 1);
    dagger.fillRoundedRect(-14, -3, 12, 6, 2);
    dagger.fillStyle(0xc58b3c, 1);
    dagger.fillRect(-3, -6, 3, 12);
    dagger.fillStyle(0xdce8f2, 1);
    dagger.fillTriangle(0, -4, 20, 0, 0, 4);
    dagger.lineStyle(1, 0xffffff, 0.9);
    dagger.beginPath();
    dagger.moveTo(2, -1);
    dagger.lineTo(16, 0);
    dagger.strokePath();
    const container = this.scene.add.container(startX, startY, [dagger])
      .setRotation(angle).setScale(1.15).setDepth(1200);
    const entry = { container, tween: null };
    this.projectiles.add(entry);
    const duration = Math.min(850, Math.max(180, distance / 900 * 1000));
    const finish = () => {
      this.projectiles.delete(entry);
      if (container.active) container.destroy();
    };
    entry.tween = this.scene.tweens.add({
      targets: container,
      x: target.x,
      y: target.y - 12,
      rotation: angle + Math.PI * 2,
      alpha: 0.78,
      duration,
      ease: 'Cubic.Out',
      onComplete: finish
    });
    return true;
  }

  clearProjectiles() {
    for (const entry of this.projectiles || []) {
      entry.tween?.stop?.();
      if (entry.container?.active) entry.container.destroy();
    }
    this.projectiles?.clear();
  }

  setTransform(x, y) {
    if (this.destroyed || (x === this.lastX && y === this.lastY)) return;
    this.lastX = x;
    this.lastY = y;
    this.sprite?.setPosition(x, y);
    this.updateLevelLabelPosition(x, y);
    this.shadow?.setPosition(x, y - 2);
    if (this.shadow) this.depthManager?.apply(this.shadow, y, 'shadow');
    if (this.sprite) this.depthManager?.apply(this.sprite, y, 'actor');
  }

  update(now = 0) {
    if (this.currentState === 'attack' &&
        (now >= this.actionUntil || ((this.currentPack?.frameWidth || this.currentPack?.directionFiles) && !this.sprite?.anims?.isPlaying))) {
      this.currentState = null;
      this.currentPack = null;
      this.actionUntil = 0;
      this.actionDurationMs = 0;
      return true;
    }
    if (this.currentState === 'walking' || this.currentState === 'idle' || this.currentState === 'attack') {
      const supportedDirections = this.currentPack?.directionRows
        ? Object.keys(this.currentPack.directionRows)
        : this.currentPack?.directionFiles ? Object.keys(this.currentPack.directionFiles) : null;
      const direction = getDirection(this.monster, supportedDirections);
      if (direction !== this.currentDirection) this.play(this.currentState, now);
    }
    return false;
  }

  release() {
    if (this.destroyed) return;
    this.clearProjectiles();
    this.sprite?.anims?.stop();
    this.currentState = null;
    this.currentDirection = null;
    this.currentPack = null;
    this.actionUntil = 0;
    this.actionDurationMs = 0;
    this.inView = false;
    this.shadowEnabled = false;
    this.sprite?.setVisible(false);
    this.levelLabel?.setVisible(false);
    this.shadow?.setVisible(false);
    this.monster = null;
    this.definition = null;
    this.frameBox = null;
    this.baseScale = null;
  }

  destroy() {
    if (this.destroyed) return;
    this.clearProjectiles();
    this.destroyed = true;
    this.sprite?.destroy();
    this.levelLabel?.destroy();
    this.shadow?.destroy();
    this.sprite = null;
    this.levelLabel = null;
    this.shadow = null;
    this.frameBox = null;
    this.baseScale = null;
    this.scene = null;
    this.monster = null;
    this.definition = null;
    this.depthManager = null;
  }
}
