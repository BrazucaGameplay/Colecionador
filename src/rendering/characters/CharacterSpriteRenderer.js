import * as Phaser from 'phaser';
import CharacterActionState from './CharacterActionState.js';
import { getActionDisplayScale, getFrameDisplayScale } from './CharacterSpriteScale.js';
import {
  CHARACTER_ANIMATIONS,
  DEFAULT_CHARACTER_SCALE,
  DEFAULT_IDLE_ANIMATION,
  DEFAULT_MOVEMENT_ANIMATION
} from '../../data/characters/CharacterAnimationCatalog.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

import { queuePlayerSpriteAssets, registerPlayerSpriteAnimations } from './CharacterSpriteAssetLoader.js';
export { queuePlayerSpriteAssets, registerPlayerSpriteAnimations };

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
    this.baseScale = scale;
    this.actionScaleMultiplier = 1.35;
    this.displayScaleMultiplier = 1;
    this.destroyed = false;
    this.skinId = DEFAULT_CHARACTER_SKIN;
    this.animations = scene.characterAnimationsBySkin?.get(DEFAULT_CHARACTER_SKIN) || CHARACTER_ANIMATIONS;
    const scaleRatio = scale / 0.62;
    this.shadow = scene.add.ellipse(x, y - 2, 22 * scaleRatio, 9 * scaleRatio, 0x101522, 0.3);
    this.depthManager.apply(this.shadow, y, 'shadow');
    const idle = this.animations[DEFAULT_IDLE_ANIMATION];
    const initialFrameKey = `${idle.key}:d0-f0`;
    const initialPivot = scene.playerFramePivots?.get(initialFrameKey) ?? 0.9375;
    const initialFrameScale = scene.playerFrameScales?.get(initialFrameKey) ?? 1;
    this.sprite = scene.add.sprite(x, y, idle.key, 'd0-f0')
      .setOrigin(0.5, initialPivot)
      .setScale(getFrameDisplayScale(scale, initialFrameScale));
    this.depthManager.apply(this.sprite, y, 'actor');
    this.playLocomotion(true);
    if (skinId !== DEFAULT_CHARACTER_SKIN) this.setSkin(skinId);
  }

  isSkinLoaded(id) { return Boolean(this.scene.characterAnimationsBySkin?.has(id)); }

  setSkin(id) {
    if (this.destroyed || !this.isSkinLoaded(id)) return {changed:false,reason:'skin-assets-unavailable'};
    if (id === this.skinId) return {changed:false,reason:'already-selected'};
    if (this.actionState.activeAction) return {changed:false,reason:'action-active'};
    const animations=this.scene.characterAnimationsBySkin.get(id), idle=animations[DEFAULT_IDLE_ANIMATION];
    if (!idle || !this.scene.anims.exists(`${idle.key}-d${this.direction}`)) return {changed:false,reason:'skin-animation-unavailable'};
    this.skinId=id; this.animations=animations; this.sprite.stop();
    this.sprite.setTexture(idle.key,`d${this.direction}-f0`);
    const frameKey=`${idle.key}:d${this.direction}-f0`;
    const pivot=this.scene.playerFramePivots?.get(frameKey) ?? 0.9375;
    const frameScale=this.scene.playerFrameScales?.get(frameKey) ?? 1;
    this.displayScaleMultiplier=1;
    this.sprite.setOrigin(0.5,pivot).setScale(getFrameDisplayScale(this.baseScale,frameScale));
    this.currentAnimation=null; this.playLocomotion(true); this.depthManager.apply(this.sprite,this.y,'actor');
    return {changed:true,skinId:id};
  }

  animationKey(animation, direction = this.direction) {
    return animation ? `${animation.key}-d${direction}` : null;
  }

  setDirection(x, y) {
    if (Math.hypot(x, y) < 0.0001 || this.actionState.activeAction) return;
    const sector = Math.PI / 4;
    const angle = Math.atan2(x, y);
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
    this.displayScaleMultiplier = 1;
    this.sprite.setScale(getFrameDisplayScale(this.baseScale,this.getCurrentFrameScale()));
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
    this.sprite.off(Phaser.Animations.Events.ANIMATION_COMPLETE, this.onActionComplete, this);
    this.actionToken = started.action.token;
    this.currentAnimation = actionId;
    this.displayScaleMultiplier = this.actionScaleMultiplier;
    this.sprite.setScale(getFrameDisplayScale(getActionDisplayScale(this.baseScale, this.actionScaleMultiplier),this.getCurrentFrameScale()));
    const playConfig = {
      key,
      frameRate: Number.isFinite(durationMs) && durationMs > 0 ? null : undefined,
      repeat: animation.loop ? -1 : 0,
      ...(Number.isFinite(durationMs) && durationMs > 0 ? { duration: durationMs } : {})
    };
    this.sprite.play(playConfig);
    if (!animation.loop) this.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, this.onActionComplete, this);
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
    this.playLocomotion(true);
  }

  cancelAction({ force = false } = {}) {
    if (!this.actionState.cancel({ force })) return false;
    this.sprite.off(Phaser.Animations.Events.ANIMATION_COMPLETE, this.onActionComplete, this);
    this.actionToken = null;
    this.currentAnimation = null;
    this.playLocomotion(true);
    return true;
  }

  setTransform(x, y) {
    this.x = x;
    this.y = y;
    this.sprite.setPosition(x, y);
    this.shadow.setPosition(x, y - 2);
    this.depthManager.apply(this.shadow, y, 'shadow');
    this.depthManager.apply(this.sprite, y, 'actor');
  }

  getCurrentFrameScale() {
    const textureKey = this.sprite?.texture?.key;
    const frameName = this.sprite?.frame?.name;
    const frameScale = this.scene.playerFrameScales?.get(`${textureKey}:${frameName}`);
    return Number.isFinite(frameScale) && frameScale > 0 ? frameScale : 1;
  }

  update() {
    if (this.destroyed || !this.sprite) return;
    const textureKey = this.sprite.texture?.key;
    const frameName = this.sprite.frame?.name;
    const frameKey = `${textureKey}:${frameName}`;
    const pivotY = this.scene.playerFramePivots?.get(frameKey);
    if (Number.isFinite(pivotY) && Math.abs(this.sprite.originY - pivotY) > 0.0001) {
      this.sprite.setOrigin(0.5, pivotY);
    }
    const nextScale = getFrameDisplayScale(this.baseScale,this.getCurrentFrameScale(),this.displayScaleMultiplier);
    if (Math.abs(this.sprite.scaleX - nextScale) > 0.0001 || Math.abs(this.sprite.scaleY - nextScale) > 0.0001) {
      this.sprite.setScale(nextScale);
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.sprite?.off(Phaser.Animations.Events.ANIMATION_COMPLETE, this.onActionComplete, this);
    this.sprite?.destroy();
    this.shadow?.destroy();
  }
}
