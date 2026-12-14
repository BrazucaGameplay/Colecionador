import { NorthernGothicWarChieftainRuntime } from '../../systems/bosses/northern-gothic-war-chieftain/NorthernGothicWarChieftainRuntime.js';

const ENGAGEMENT_RADIUS = 1500;
const ABILITY_RANGE = 190;
const CHASE_STOP_RANGE = 112;
const PLAYER_ATTACK_RANGE = 150;
const REPATH_INTERVAL_MS = 350;
const MAX_PATH_NODES = 6000;
const COLLISION_RADIUS = 24;

export default class NorthernGothicWarChieftainEncounter {
  constructor(scene, { player, navigation, spawnPoint }) {
    if (!scene || !player || !navigation || !Number.isFinite(spawnPoint?.x) || !Number.isFinite(spawnPoint?.y)) throw new TypeError('Cena, jogador, navegação e ponto de surgimento válido são obrigatórios.');
    this.scene = scene;
    this.player = player;
    this.navigation = navigation;
    this.runtime = null;
    this.active = false;
    this.destroyed = false;
    this.nextPlayerAttackAt = 0;
    this.nextPathAt = 0;
    this.route = [];
    this.spawn = navigation.findNearestWalkablePoint(spawnPoint.x, spawnPoint.y, 96);
    if (!this.spawn) throw new Error('Não foi encontrado um ponto caminhável para o Northern Gothic War Chieftain.');
  }

  initialize() {
    if (this.destroyed || this.runtime) return Promise.resolve(this);
    const scene = this.scene;
    const runtime = new NorthernGothicWarChieftainRuntime(scene, {
      x: this.spawn.x, y: this.spawn.y, scale: 3.3, depth: 0,
      selectTargets: ({ ability, boss }) => {
        if (ability.target === 'self' || !this.active || !this.player?.alive) return [];
        return Math.hypot(this.player.x - boss.x, this.player.y - boss.y) <= ABILITY_RANGE ? [this.player] : [];
      },
      applyDamage: (target, amount, { source }) => {
        if (!this.active || target !== this.player || !target.alive) return;
        target.takeDamage(amount, scene.time.now, source.stats.penetration);
      },
      onDeath: () => { this.active = false; },
      onRotationError: () => {}
    });
    this.runtime = runtime;
    return runtime.preload().then(() => {
      if (this.destroyed) { runtime.destroy(); this.runtime = null; return this; }
      return new Promise((resolve, reject) => {
        const loader = scene.load;
        const onError = file => {
          loader.off('complete', onComplete);
          reject(new Error('Falha ao carregar asset do Northern Gothic War Chieftain: ' + file.key));
        };
        const onComplete = () => { loader.off('loaderror', onError); resolve(); };
        loader.once('complete', onComplete);
        loader.once('loaderror', onError);
        loader.start();
      });
    }).then(() => {
      if (this.destroyed) { runtime.destroy(); this.runtime = null; return this; }
      runtime.create({ startRotation: false });
      return this;
    }).catch(error => {
      if (this.runtime === runtime) { runtime.destroy(); this.runtime = null; }
      throw error;
    });
  }

  update(deltaMs, now) {
    if (this.destroyed || !this.runtime || !this.runtime.entity.alive || !this.player?.alive) return;
    const boss = this.runtime.entity;
    const dx = this.player.x - boss.x;
    const dy = this.player.y - boss.y;
    const distance = Math.hypot(dx, dy);
    this.active = distance <= ENGAGEMENT_RADIUS;
    if (this.active && !this.runtime.rotation.started) this.runtime.start();
    if (this.active && distance > CHASE_STOP_RANGE) this.chase(deltaMs, now, dx, dy);
    else { this.route.length = 0; this.runtime.setMoving(false); }

    const direction = Math.abs(dx) > Math.abs(dy) ? (dx >= 0 ? 'east' : 'west') : (dy >= 0 ? 'south' : 'north');
    this.runtime.setDirection(direction);
    this.runtime.update(deltaMs, { paused: !this.active });
    if (this.active && distance <= PLAYER_ATTACK_RANGE && now >= this.nextPlayerAttackAt) {
      const attackSpeed = Math.max(0.1, Number(this.player.stats?.attackSpeed) || 0.1);
      this.runtime.receiveDamage(this.player.getAttackDamage(boss.stats.defense));
      this.player.markCombat(now);
      this.nextPlayerAttackAt = now + 1000 / attackSpeed;
    }
  }

  chase(deltaMs, now, dx, dy) {
    const boss = this.runtime.entity;
    const distance = Math.hypot(dx, dy);
    if (now >= this.nextPathAt || !this.route.length) {
      const targetDistance = Math.max(CHASE_STOP_RANGE, distance - CHASE_STOP_RANGE);
      const ratio = Math.max(0, (distance - targetDistance) / Math.max(1, distance));
      const target = { x: boss.x + dx * ratio, y: boss.y + dy * ratio };
      this.route = this.navigation.findPath(
        boss.x, boss.y, target.x, target.y,
        MAX_PATH_NODES, COLLISION_RADIUS
      ) || [];
      this.nextPathAt = now + REPATH_INTERVAL_MS;
    }

    let remaining = Math.max(0, Number(boss.stats.movementSpeed) || 0) * 220 * Math.min(50, Math.max(0, deltaMs)) / 1000;
    let movedX = 0, movedY = 0;
    while (remaining > 0 && this.route.length) {
      const point = this.route[0];
      const stepX = point.x - boss.x, stepY = point.y - boss.y;
      const length = Math.hypot(stepX, stepY);
      if (length <= 5) { this.route.shift(); continue; }
      const step = Math.min(length, remaining);
      const x = boss.x + stepX / length * step, y = boss.y + stepY / length * step;
      if (!this.navigation.isAreaWalkable(x, y, COLLISION_RADIUS)) {
        this.route.length = 0; this.nextPathAt = now; break;
      }
      this.runtime.setPosition(x, y);
      movedX = stepX; movedY = stepY; remaining -= step;
      if (step >= length) this.route.shift();
      else break;
    }
    this.runtime.setMoving(Math.hypot(movedX, movedY) > 0.001);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.route.length = 0;
    this.runtime?.destroy();
    this.runtime = this.scene = this.player = this.navigation = null;
  }
}
