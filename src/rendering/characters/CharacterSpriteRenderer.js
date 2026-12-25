import CharacterActionState from './CharacterActionState.js';
import {
  CHARACTER_ANIMATIONS,
  DEFAULT_CHARACTER_SCALE,
  DEFAULT_IDLE_ANIMATION,
  DEFAULT_MOVEMENT_ANIMATION
} from '../../data/characters/CharacterAnimationCatalog.js';

import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

import { queuePlayerSpriteAssets, registerPlayerSpriteAnimations } from './CharacterSpriteAssetLoader.js';
export { queuePlayerSpriteAssets, registerPlayerSpriteAnimations };

const ANIMATION_COMPLETE_EVENT = 'animationcomplete';

export default class CharacterSpriteRenderer {
  constructor(scene, { x, y, scale = DEFAULT_CHARACTER_SCALE, depthManager = scene.worldDepthManager, skinId = DEFAULT_CHARACTER_SKIN } = {}) {
    this.scene = scene;
    this.depthManager = depthManager;
    this.x = x;
    this.y = y;
    this.direction = 0;
    this.moving = false;
    this.currentAnimation = null;
    this.actionState = new CharacterActionState();
    this.actionToken = null;
    this.pendingSkinId = null;
    this.baseScale = scale;
    this.destroyed = false;
    const loadedSkins = scene.characterAnimationsBySkin;
    const initialSkinId = loadedSkins?.has(skinId) ? skinId : DEFAULT_CHARACTER_SKIN;
    this.skinId = initialSkinId;
    this.animations = loadedSkins?.get(initialSkinId) || CHARACTER_ANIMATIONS;
    const scaleRatio = scale / 0.62;
    this.shadow = scene.add.ellipse(x, y - 2, 22 * scaleRatio, 9 * scaleRatio, 0x101522, 0.3);
    this.depthManager.apply(this.shadow, y, 'shadow');
    const idle = this.animations[DEFAULT_IDLE_ANIMATION];
    const texture = scene.textures.get(idle.key);
    if (!texture?.getSourceImage?.()) {
      throw new Error('Textura inicial do personagem indisponível: ' + idle.key);
    }
    const initialPivot = scene.playerAtlasPivots?.get(idle.key) ?? 0.9375;
    this.sprite = scene.add.sprite(x, y, idle.key)
      .setOrigin(0.5, initialPivot)
      .setScale(scale);
    this.depthManager.apply(this.sprite, y, 'actor');
    this.playLocomotion(true);
  }

  isSkinLoaded(id) { return Boolean(this.scene.characterAnimationsBySkin?.has(id)); }

  setSkin(id) {
    if (this.destroyed || !this.isSkinLoaded(id)) return {changed:false,reason:'skin-assets-unavailable'};
    if (id === this.skinId) {
      this.pendingSkinId = null;
      return {changed:false,reason:'already-selected'};
    }
    const animations=this.scene.characterAnimationsBySkin.get(id);
    const animationId=this.actionState.activeAction || (this.moving ? DEFAULT_MOVEMENT_ANIMATION : DEFAULT_IDLE_ANIMATION);
    const animation=animations[animationId] || animations[DEFAULT_IDLE_ANIMATION];
    const key=this.animationKey(animation);
    if (!animation || !key || !this.scene.anims.exists(key)) return {changed:false,reason:'skin-animation-unavailable'};
    this.pendingSkinId = null;
    this.skinId=id;
    this.animations=animations;
    this.sprite.off(ANIMATION_COMPLETE_EVENT, this.onActionComplete, this);
    this.sprite.stop();
    this.sprite.setTexture(animation.key);
    const pivot=this.scene.playerAtlasPivots?.get(animation.key) ?? 0.9375;
    this.sprite.setOrigin(0.5,pivot).setScale(this.getAnimationScale(animationId));
    this.currentAnimation=animationId;
    this.sprite.setPosition(this.x, this.y + this.getAnimationOffsetY(animationId));
    this.sprite.play(key, true);
    if (this.actionState.activeAction && !animation.loop) {
      this.sprite.once(ANIMATION_COMPLETE_EVENT, this.onActionComplete, this);
    }
    this.depthManager.apply(this.sprite,this.y,'actor');
    return {changed:true,skinId:id};
  }

  getAnimationOffsetY(animationId = this.currentAnimation) {
    return this.skinId === 'skin_lobo' && animationId === 'idle'
      ? 24 * this.baseScale
      : 0;
  }

  getAnimationScale(animationId = this.currentAnimation) {
    if (this.skinId === 'skin_novato') {
      const scaleByAnimation = { idle: 0.765, running: 0.675, combat: 1, dying: 1 };
      return this.baseScale * (scaleByAnimation[animationId] ?? 1);
    }
    if (this.skinId === 'skin_01') {
      return this.baseScale * (animationId === 'combat' ? 1.6 : 1);
    }
    if (this.skinId !== 'skin_2') return this.baseScale;
    return this.baseScale * (animationId === 'combat' ? 0.75 : 0.5);
  }

  animationKey(animation, direction = this.direction) {
    return animation ? `${animation.key}-d${direction}` : null;
  }

  setDirection(x, y) {
    if (Math.hypot(x, y) < 0.0001 || this.actionState.activeAction) return;
    const sector = Math.PI / 4;
    const angle = Math.atan2(x, y);
    const currentCenter = this.direction * sector;
    const angularDifference = Math.atan2(
      Math.sin(angle - currentCenter),
      Math.cos(angle - currentCenter)
    );
    // Mantém a direção atual até ultrapassar a fronteira com margem,
    // evitando alternância de atlas quando o vetor oscila entre setores.
    const hysteresis = Math.PI / 18;
    if (Math.abs(angularDifference) <= sector / 2 + hysteresis) return;
    const nextDirection = ((Math.round(angle / sector) % 8) + 8) % 8;
    if (nextDirection === this.direction) return;
    this.direction = nextDirection;
    if (!this.actionState.activeAction) this.playLocomotion(true);
  }

  setMoving(moving) {
    const next = Boolean(moving);
    if (this.moving === next) return;
    this.moving = next;
    if (!this.actionState.activeAction) this.playLocomotion();
  }

  playLocomotion(force = false) {
    if (this.destroyed || this.actionState.activeAction) return;
    const id = this.moving ? DEFAULT_MOVEMENT_ANIMATION : DEFAULT_IDLE_ANIMATION;
    const animation = this.animations[id];
    const key = this.animationKey(animation);
    if (!key || !this.scene.anims.exists(key)) {
      console.warn('[CharacterAnimations] Animação não registrada:', id);
      return;
    }
    if (!force && this.currentAnimation === id) return;
    this.currentAnimation = id;
    this.sprite.setPosition(this.x, this.y + this.getAnimationOffsetY(id));
    this.sprite.setScale(this.getAnimationScale(id));
    this.sprite.play(key, true);
  }

  get blocksMovement() {
    return this.actionState.blocksMovement;
  }

  get activeAction() {
    return this.actionState.activeAction;
  }

  canStartAction(actionId) {
    const animation = this.animations[actionId];
    if (!animation || ['idle', 'running'].includes(actionId)) return false;
    return this.actionState.canStart(actionId, animation);
  }

  playAction(actionId, overrides = {}) {
    if (this.destroyed) return false;
    const animation = this.animations[actionId];
    if (!animation || ['idle', 'running'].includes(actionId)) {
      console.warn('[CharacterAnimations] Ação desconhecida ou não acionável:', actionId);
      return false;
    }
    const key = this.animationKey(animation);
    if (!key || !this.scene.anims.exists(key)) {
      console.warn('[CharacterAnimations] Pacote da ação indisponível:', actionId);
      return false;
    }
    const { durationMs, ...actionOverrides } = overrides;
    const started = this.actionState.start(actionId, {
      ...animation,
      ...actionOverrides,
      ...(actionId === 'combat' ? {
        priority: this.animations.combat.priority,
        interruptible: true,
        lockMovement: true,
        restartExisting: true
      } : {})
    });
    if (!started.accepted) return false;
    this.sprite.off(ANIMATION_COMPLETE_EVENT, this.onActionComplete, this);
    this.actionToken = started.action.token;
    this.currentAnimation = actionId;
    this.sprite.setPosition(this.x, this.y + this.getAnimationOffsetY(actionId));
    this.sprite.setScale(this.getAnimationScale(actionId));
    const playConfig = {
      key,
      frameRate: Number.isFinite(durationMs) && durationMs > 0 ? null : undefined,
      repeat: animation.loop ? -1 : 0,
      ...(Number.isFinite(durationMs) && durationMs > 0 ? { duration: durationMs } : {})
    };
    this.sprite.play(playConfig);
    if (!animation.loop) this.sprite.once(ANIMATION_COMPLETE_EVENT, this.onActionComplete, this);
    return true;
  }

  onActionComplete() {
    const result = this.actionState.complete(this.actionToken);
    if (!result.matched) return;
    if (result.held) {
      this.currentAnimation = this.actionState.activeAction;
      return;
    }
    this.actionToken = null;
    this.currentAnimation = null;
    if (this.pendingSkinId) {
      const pendingSkinId = this.pendingSkinId;
      this.pendingSkinId = null;
      this.setSkin(pendingSkinId);
      return;
    }
    this.playLocomotion(true);
  }

  cancelAction({ force = false } = {}) {
    if (!this.actionState.cancel({ force })) return false;
    this.sprite.off(ANIMATION_COMPLETE_EVENT, this.onActionComplete, this);
    this.actionToken = null;
    this.currentAnimation = null;
    if (this.pendingSkinId) {
      const pendingSkinId = this.pendingSkinId;
      this.pendingSkinId = null;
      this.setSkin(pendingSkinId);
    } else {
      this.playLocomotion(true);
    }
    return true;
  }

  setTransform(x, y) {
    this.x = x;
    this.y = y;
    this.sprite.setPosition(x, y + this.getAnimationOffsetY());
    this.shadow.setPosition(x, y - 2);
    this.depthManager.apply(this.shadow, y, 'shadow');
    this.depthManager.apply(this.sprite, y, 'actor');
  }

  update() {
    if (this.destroyed || !this.sprite) return;
    const textureKey = this.sprite.texture?.key;
    const pivotY = this.scene.playerAtlasPivots?.get(textureKey);
    if (Number.isFinite(pivotY) && Math.abs(this.sprite.originY - pivotY) > 0.0001) {
      this.sprite.setOrigin(0.5, pivotY);
    }
    const targetScale = this.getAnimationScale();
    if (Math.abs(this.sprite.scaleX - targetScale) > 0.0001 || Math.abs(this.sprite.scaleY - targetScale) > 0.0001) {
      this.sprite.setScale(targetScale);
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.sprite?.off(ANIMATION_COMPLETE_EVENT, this.onActionComplete, this);
    this.sprite?.destroy();
    this.shadow?.destroy();
  }
}
