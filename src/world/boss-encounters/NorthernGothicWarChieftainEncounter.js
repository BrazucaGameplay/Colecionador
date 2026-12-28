import { NorthernGothicWarChieftainRuntime } from '../../systems/bosses/northern-gothic-war-chieftain/NorthernGothicWarChieftainRuntime.js';
import { NORTHERN_GOTHIC_WAR_CHIEFTAIN } from '../../systems/bosses/northern-gothic-war-chieftain/definition.js';

const ENGAGEMENT_RADIUS = 1500;
const ABILITY_RANGE = 190;
const CHASE_STOP_RANGE = 112;
const PLAYER_ATTACK_RANGE = 150;
const REPATH_INTERVAL_MS = 350;
const MAX_PATH_NODES = 6000;
const COLLISION_RADIUS = 24;
const RESPAWN_DELAY_MS = 120000;
const RESPAWN_STORAGE_KEY = 'colecionador-boss-respawn:northern-gothic-war-chieftain';

export default class NorthernGothicWarChieftainEncounter {
  constructor(scene, { player, navigation, spawnPoint, onKill = () => {} }) {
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
    this.onKill = onKill;
    this.deathHandled = false;
    this.respawnTimer = null;
    this.spawn = navigation.findNearestWalkablePoint(spawnPoint.x, spawnPoint.y, 96);
    if (!this.spawn) throw new Error('Não foi encontrado um ponto caminhável para o Northern Gothic War Chieftain.');
  }

  initialize() {
    if (this.destroyed || this.runtime) return Promise.resolve(this);
    let savedRespawnAt = 0;
    try { savedRespawnAt = Number(globalThis.localStorage?.getItem(RESPAWN_STORAGE_KEY)) || 0; } catch {}
    const remaining = Math.max(0, savedRespawnAt - Date.now());
    if (remaining > 0) {
      this.respawnTimer = this.scene.time.delayedCall(remaining, () => {
        this.respawnTimer = null;
        globalThis.localStorage?.removeItem(RESPAWN_STORAGE_KEY);
        this.spawnRuntime().catch(error => console.error('Falha ao ressurgir o Northern Gothic War Chieftain.', error));
      });
      return Promise.resolve(this);
    }
    return this.spawnRuntime();
  }

  spawnRuntime() {
    if (this.destroyed || this.runtime) return Promise.resolve(this);
    this.deathHandled = false;
    const scene = this.scene;
    const playerLevel = Math.max(1, Math.floor(Number(this.player?.level) || 1));
    const spawnMin = Math.max(40, playerLevel - 2);
    const spawnMax = Math.max(spawnMin, playerLevel + 2);
    const level = spawnMin + Math.floor(Math.random() * (spawnMax - spawnMin + 1));
    const statMultiplier = 1 + Math.max(0, level - 1) * 0.05;
    const stats = Object.freeze(Object.fromEntries(
      Object.entries(NORTHERN_GOTHIC_WAR_CHIEFTAIN.stats).map(([key, value]) => [
        key,
        ['attack', 'defense', 'penetration', 'maxHealth'].includes(key)
          ? Math.max(0, Math.round(value * statMultiplier * 100) / 100)
          : value
      ])
    ));
    const runtime = new NorthernGothicWarChieftainRuntime(scene, {
      x: this.spawn.x, y: this.spawn.y, level, stats, scale: 3.3, depth: 0,
      selectTargets: ({ ability, boss }) => {
        if (ability.target === 'self' || !this.active || !this.player?.alive) return [];
        return Math.hypot(this.player.x - boss.x, this.player.y - boss.y) <= ABILITY_RANGE ? [this.player] : [];
      },
      applyDamage: (target, amount, { source }) => {
        if (!this.active || target !== this.player || !target.alive) return;
        target.takeDamage(amount, scene.time.now, source.stats.penetration);
      },
      onDeath: () => this.handleDeath(),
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
    if (this.destroyed || !this.runtime) return;
    if (!this.runtime.entity.alive) { this.runtime.update(deltaMs, { paused: true }); return; }
    if (!this.player?.alive) {
      this.active = false;
      this.route.length = 0;
      this.runtime.setMoving(false);
      this.runtime.update(deltaMs, { paused: true });
      return;
    }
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

  handleDeath() {
    if (this.deathHandled || this.destroyed || !this.runtime) return;
    this.deathHandled = true;
    this.active = false;
    this.route.length = 0;
    this.onKill(this.runtime.entity);
    const renderer = this.runtime.renderer;
    const sprite = renderer?.sprite;
    if (!sprite) { this.finishDeath(); return; }
    renderer.playDeath();
    sprite.once('animationcomplete', this.finishDeath, this);
  }

  finishDeath() {
    if (this.destroyed || !this.deathHandled) return;
    this.runtime?.destroy();
    this.runtime = null;
    const respawnAt = Date.now() + RESPAWN_DELAY_MS;
    try { globalThis.localStorage?.setItem(RESPAWN_STORAGE_KEY, String(respawnAt)); } catch {}
    this.respawnTimer = this.scene.time.delayedCall(RESPAWN_DELAY_MS, () => {
      this.respawnTimer = null;
      try { globalThis.localStorage?.removeItem(RESPAWN_STORAGE_KEY); } catch {}
      this.spawnRuntime().catch(error => console.error('Falha ao ressurgir o Northern Gothic War Chieftain.', error));
    });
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
    this.respawnTimer?.remove(false);
    this.respawnTimer = null;
    this.runtime?.destroy();
    this.runtime = this.scene = this.player = this.navigation = this.onKill = null;
  }
}
