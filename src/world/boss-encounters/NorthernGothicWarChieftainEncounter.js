import { NorthernGothicWarChieftainRuntime } from '../../systems/bosses/northern-gothic-war-chieftain/NorthernGothicWarChieftainRuntime.js';

const ENGAGEMENT_RADIUS = 1500;
const PLAYER_ATTACK_RANGE = 150;

export default class NorthernGothicWarChieftainEncounter {
  constructor(scene, { player, navigation }) {
    if (!scene || !player || !navigation) throw new TypeError('Cena, jogador e navegação são obrigatórios.');
    this.scene = scene;
    this.player = player;
    this.navigation = navigation;
    this.runtime = null;
    this.active = false;
    this.destroyed = false;
    this.nextPlayerAttackAt = 0;
    this.spawn = navigation.findNearestWalkablePoint(4000, 5000, 96);
    if (!this.spawn) throw new Error('Não foi encontrado um ponto caminhável para o Northern Gothic War Chieftain.');
  }

  async initialize() {
    if (this.destroyed || this.runtime) return this;
    const scene = this.scene;
    const runtime = new NorthernGothicWarChieftainRuntime(scene, {
      x: this.spawn.x,
      y: this.spawn.y,
      scale: 1.65,
      depth: 0,
      selectTargets: ({ ability, boss }) => {
        if (ability.target === 'self') return [];
        return this.active && this.player?.alive ? [this.player] : [];
      },
      applyDamage: (target, amount, { source }) => {
        if (!this.active || target !== this.player || !target.alive) return;
        target.takeDamage(amount, scene.time.now, source.stats.penetration);
      },
      onDeath: () => { this.active = false; },
      onRotationError: () => {}
    });
    this.runtime = runtime;
    await runtime.preload();
    if (this.destroyed) { runtime.destroy(); this.runtime = null; return this; }
    await new Promise((resolve, reject) => {
      const loader = scene.load;
      const onError = file => reject(new Error('Falha ao carregar asset do Northern Gothic War Chieftain: ' + file.key));
      loader.once('complete', () => { loader.off('loaderror', onError); resolve(); });
      loader.on('loaderror', onError);
      loader.start();
    });
    if (this.destroyed) { runtime.destroy(); this.runtime = null; return this; }
    runtime.create({ startRotation: false });
    return this;
  }

  update(deltaMs, now) {
    if (this.destroyed || !this.runtime || !this.runtime.entity.alive || !this.player?.alive) return;
    const dx = this.player.x - this.spawn.x;
    const dy = this.player.y - this.spawn.y;
    const distance = Math.hypot(dx, dy);
    this.active = distance <= ENGAGEMENT_RADIUS;
    if (this.active && !this.runtime.rotation.started) this.runtime.start();
    const direction = Math.abs(dx) > Math.abs(dy) ? (dx >= 0 ? 'east' : 'west') : (dy >= 0 ? 'south' : 'north');
    this.runtime.setDirection(direction);
    this.runtime.update(deltaMs, { paused: !this.active });
    if (this.active && distance <= PLAYER_ATTACK_RANGE && now >= this.nextPlayerAttackAt) {
      const attackSpeed = Math.max(0.1, Number(this.player.stats?.attackSpeed) || 0.1);
      this.runtime.receiveDamage(this.player.getAttackDamage(this.runtime.entity.stats.defense));
      this.player.markCombat(now);
      this.nextPlayerAttackAt = now + 1000 / attackSpeed;
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.runtime?.destroy();
    this.runtime = this.scene = this.player = this.navigation = null;
  }
}
