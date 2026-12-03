import { COMBAT_EVENTS } from './CombatEventPipeline.js';

/** Exibe o dano efetivamente recebido por cada entidade no mundo. */
export default class DamageNumberSystem {
  constructor(scene, { pipeline, player, monsterManager, bossManager = null } = {}) {
    if (!scene?.add || !scene?.tweens || !pipeline || !player || !monsterManager) {
      throw new TypeError('DamageNumberSystem exige cena, pipeline de combate, jogador e gerenciador de monstros.');
    }
    this.scene = scene;
    this.player = player;
    this.monsterManager = monsterManager;
    this.bossManager = bossManager;
    this.entries = new Set();
    this.destroyed = false;
    this.unsubscribe = pipeline.on(COMBAT_EVENTS.DAMAGE_APPLIED, event => this.show(event), 'damage-number-system');
  }

  show(event) {
    const target = event?.target;
    const amount = Number(event?.applied);
    if (this.destroyed || !target || !(amount > 0) || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return;
    const manager = target.isBoss ? this.bossManager : this.monsterManager;
    const frameHeight = manager?.entries?.get(target.id)?.renderer?.frameBox?.height || 0;
    const playerHeight = target === this.player ? Number(this.scene.characterRenderer?.sprite?.displayHeight) || 0 : 0;
    const offset = target === this.player ? Math.max(30, playerHeight * 0.62) : Math.max(28, frameHeight * 0.58);
    const value = Number.isInteger(amount) ? String(amount) : String(Number(amount.toFixed(1)));
    const color = target === this.player ? '#ff7777' : target.isBoss ? '#ffd166' : '#fff4dc';
    const text = this.scene.add.text(target.x, target.y - offset, value, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '56px',
      fontStyle: 'bold',
      color,
      stroke: '#17131b',
      strokeThickness: 12
    }).setOrigin(0.5, 1).setDepth(1300);
    const entry = { text };
    this.entries.add(entry);
    this.scene.tweens.add({
      targets: text,
      y: text.y - 28,
      alpha: 0,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.entries.delete(entry);
        text.destroy();
      }
    });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.unsubscribe?.();
    this.unsubscribe = null;
    for (const entry of this.entries) {
      this.scene?.tweens?.killTweensOf(entry.text);
      entry.text?.destroy();
    }
    this.entries.clear();
    this.scene = null;
    this.player = null;
    this.monsterManager = null;
    this.bossManager = null;
  }
}
