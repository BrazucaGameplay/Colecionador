export class NorthernGothicWarChieftainRenderer {
  constructor(scene, { x, y, depth = 0, scale = 1 }) {
    this.scene = scene;
    this.sprite = scene.add.sprite(x, y, 'ngwc:Idle').setDepth(depth).setScale(scale);
    this.direction = 'south';
    this.vfx = null;
    this.abilityPlaying = false;
    this.moving = false;
    this.destroyed = false;
    this.playState('Idle');
  }
  setDirection(direction) {
    if (['north', 'south', 'east', 'west'].includes(direction)) this.direction = direction;
  }
  playState(state) {
    const key = 'ngwc:' + state + ':' + this.direction;
    if (!this.scene.anims.exists(key)) throw new Error('Animação ausente: ' + key);
    const animationState = this.sprite.anims;
    if (animationState?.currentAnim?.key === key && animationState.isPlaying) return;
    this.sprite.play(key);
  }
  playAbility(ability) {
    this.abilityPlaying = true;
    this.playState(ability.animation);
    if (ability.vfx) this.playVfx(ability.vfx);
    this.sprite.once('animationcomplete', () => {
      if (!this.destroyed && this.sprite.active) {
        this.abilityPlaying = false;
        this.playState(this.moving ? 'Run' : 'Idle');
      }
    });
  }
  setMoving(value) {
    this.moving = Boolean(value);
    if (this.destroyed || this.abilityPlaying) return;
    this.playState(this.moving ? 'Run' : 'Idle');
  }
  playDeath() {
    if (this.destroyed || this.sprite.anims?.currentAnim?.key?.startsWith('ngwc:Death:')) return;
    this.vfx?.destroy(); this.vfx = null; this.playState('Death');
  }
  playVfx(name) {
    this.vfx?.destroy();
    const key = 'ngwc:vfx:' + name;
    this.vfx = this.scene.add.sprite(this.sprite.x, this.sprite.y, key).setDepth(this.sprite.depth + 1);
    this.vfx.play(key);
    this.vfx.once('animationcomplete', () => { this.vfx?.destroy(); this.vfx = null; });
  }
  setPosition(x, y) { this.sprite.setPosition(x, y); this.vfx?.setPosition(x, y); }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.abilityPlaying = false; this.vfx?.destroy(); this.sprite.destroy();
    this.vfx = this.sprite = this.scene = null;
  }
}
