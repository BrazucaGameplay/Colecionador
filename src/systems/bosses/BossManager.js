import MonsterManager from '../monsters/MonsterManager.js';
import BossFactory from './BossFactory.js';
const RESPAWN_KEY_PREFIX = 'colecionador-boss-respawn:';
function readRespawnAt(key) {
  try { const value = Number(globalThis.localStorage?.getItem(key)); return Number.isFinite(value) ? value : 0; }
  catch { return 0; }
}
function writeRespawnAt(key, value) {
  try { globalThis.localStorage?.setItem(key, String(value)); } catch {}
}
function clearRespawnAt(key) {
  try { globalThis.localStorage?.removeItem(key); } catch {}
}
export default class BossManager extends MonsterManager {
  constructor(scene, { navigation, player, depthManager, encounter, definition, onKill = () => {} } = {}) {
    if (!encounter?.enabled || !encounter.spawnPoint || !definition) throw new TypeError('BossManager exige encontro ativo, ponto de spawn e definição.');
    const spawnPoint = navigation.findNearestWalkablePoint(encounter.spawnPoint.x, encounter.spawnPoint.y, 96);
    if (!spawnPoint) throw new Error('Não existe ponto caminhável próximo ao spawn do Boss: ' + definition.name + '.');
    const storageKey = RESPAWN_KEY_PREFIX + encounter.id;
    const respawnAt = readRespawnAt(storageKey);
    const remainingMs = Math.max(0, respawnAt - Date.now());
    const initialNow = scene.time?.now || 0;
    const respawnMs = encounter.respawnMs ?? 120000;
    let persistDeath = () => {};
    const zone = {
      id: encounter.id, speciesId: definition.id, x: spawnPoint.x, y: spawnPoint.y,
      radius: encounter.spawnRadius ?? 0, maxAlive: encounter.maxAlive ?? 1,
      baseLevel: encounter.baseLevel ?? encounter.minLevel ?? definition.level ?? 1,
      minLevel: encounter.minLevel ?? encounter.baseLevel ?? definition.level ?? 1,
      maxLevel: encounter.maxLevel,
      respawnMs, retryMs: 2500, enabled: false
    };
    super(scene, {
      navigation, player, depthManager, spawnZones: [zone],
      definitions: { [definition.id]: definition }, factoryClass: BossFactory,
      onKill: event => { persistDeath(); onKill(event); }
    });
    this.encounter = encounter;
    this.respawnStorageKey = storageKey;
    this.respawnPending = remainingMs > 0;
    persistDeath = () => {
      this.respawnPending = true;
      writeRespawnAt(storageKey, Date.now() + respawnMs);
    };
    const activeZone = this.spawner.zones[0];
    activeZone.enabled = true;
    activeZone.nextSpawnAt = initialNow + remainingMs;
    if (remainingMs <= 0) this.spawner.update(initialNow);
  }
  update(now, delta) {
    super.update(now, delta);
    if (this.respawnPending && this.countAliveInZone(this.encounter.id) > 0) {
      clearRespawnAt(this.respawnStorageKey);
      this.respawnPending = false;
    }
  }
}