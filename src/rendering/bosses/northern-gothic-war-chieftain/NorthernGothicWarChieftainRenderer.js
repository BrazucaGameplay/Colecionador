export class NorthernGothicWarChieftainRenderer {
  constructor(scene, { x, y, depth = 0, scale = 1, boss }) {
    this.scene = scene;
    this.depthManager = scene.worldDepthManager || null;
    this.fallbackDepth = depth;
    this.boss = boss;
    this.sprite = scene.add.sprite(x, y, 'ngwc:Idle')
      .setOrigin(0.5, 0.94)
      .setScale(scale);
    const level = Math.max(40, Math.floor(Number(boss?.level) || 40));
    this.nameLabel = scene.add.text(x, y, 'Tharion, Carrasco de Gelo  •  ' + level, {
      fontFamily: 'Georgia, serif', fontSize: '64px', fontStyle: 'bold',
      color: '#ff2020', stroke: '#35100b', strokeThickness: 12, align: 'center'
    }).setOrigin(0.5, 1);
    this.healthBar = scene.add.graphics();
    this.lastHealthRatio = null;
    this.updateHud(x, y);
    this.applyDepth(y);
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
    this.vfx = this.scene.add.sprite(this.sprite.x, this.sprite.y, key);
    this.applyDepth(this.sprite.y);
    this.vfx.play(key);
    this.vfx.once('animationcomplete', () => { this.vfx?.destroy(); this.vfx = null; });
  }
  applyDepth(y) {
    if (this.depthManager) {
      this.depthManager.apply(this.sprite, y, 'actor');
      if (this.vfx?.active) this.depthManager.apply(this.vfx, y, 'foreground');
      return;
    }
    this.sprite.setDepth(this.fallbackDepth + y * 100);
    this.vfx?.setDepth(this.sprite.depth + 1);
  }
  setPosition(x, y) {
    this.sprite.setPosition(x, y);
    this.vfx?.setPosition(x, y);
    this.applyDepth(y);
    this.updateHud(x, y);
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.abilityPlaying = false; this.vfx?.destroy(); this.sprite.destroy();
    this.nameLabel?.destroy(); this.healthBar?.destroy();
    this.vfx = this.sprite = this.nameLabel = this.healthBar = this.boss = this.scene = null;
  }
}
