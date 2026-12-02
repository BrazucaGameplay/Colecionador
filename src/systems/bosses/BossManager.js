import MonsterManager from '../monsters/MonsterManager.js';
import BossFactory from './BossFactory.js';
export default class BossManager extends MonsterManager {
  constructor(scene, { navigation, player, depthManager, encounter, definition } = {}) {
    if (!encounter?.enabled || !encounter.spawnPoint || !definition) throw new TypeError('BossManager exige encontro ativo, ponto de spawn e definição.');
    const spawnPoint = navigation.findNearestWalkablePoint(encounter.spawnPoint.x, encounter.spawnPoint.y, 96);
    if (!spawnPoint) throw new Error('Não existe ponto caminhável próximo à Caverna de Musgo para o Ogro.');
    const zone = Object.freeze({
      id: encounter.id, speciesId: definition.id, x: spawnPoint.x, y: spawnPoint.y,
      radius: encounter.spawnRadius ?? 0, maxAlive: encounter.maxAlive ?? 1,
      respawnMs: encounter.respawnMs ?? 120000, retryMs: 2500
    });
    super(scene, {
      navigation, player, depthManager, spawnZones: [zone],
      definitions: { [definition.id]: definition }, factoryClass: BossFactory, onKill: () => {}
    });
    this.encounter = encounter;
  }
}
