import test from 'node:test';
import assert from 'node:assert/strict';
import WorldDepthManager from '../src/world/WorldDepthManager.js';
import MonsterManager from '../src/systems/monsters/MonsterManager.js';
import MonsterAIController from '../src/systems/monsters/MonsterAIController.js';
import Monster from '../src/entities/Monster.js';
import Player from '../src/entities/Player.js';
import MovementIntentResolver from '../src/systems/gameplay/MovementIntentResolver.js';
import NavigationService from '../src/systems/movement/NavigationService.js';
import MovementEngine from '../src/systems/movement/MovementEngine.js';
import WorldNavigation from '../src/world/WorldNavigation.js';

test('WorldDepthManager não agenda depth sort quando a profundidade não muda', () => {
  const manager = new WorldDepthManager();
  const object = { depth: 0, calls: 0, setDepth(value) { this.depth = value; this.calls++; return this; } };
  assert.equal(manager.apply(object, 10, 'actor'), 1030);
  assert.equal(manager.apply(object, 10, 'actor'), 1030);
  assert.equal(object.calls, 1);
  manager.apply(object, 11, 'actor');
  assert.equal(object.calls, 2);
});

test('estados visuais e ociosos não registram atores no motor de movimento', () => {
  const manager = Object.create(MonsterManager.prototype);
  manager.navigation = {};
  manager.activeEntries = new Set(); manager.combatEntries = new Set(); manager.targetEntities = [];
  manager.updateTargetMembership = MonsterManager.prototype.updateTargetMembership;
  const entry = {
    entity: { id: 'static-monster', moving: false, setMoving(value) { this.moving = value; } },
    mode: 'dormant',
    renderer: { setShadowEnabled() {}, play() {} }
  };
  manager.setEntryMode(entry, 'visual', 0);
  assert.equal(entry.behavior, undefined);
  assert.equal(manager.activeEntries.size, 0);
  assert.equal(manager.combatEntries.size, 0);
  assert.equal(manager.targetEntities.length, 0);
});

test('somente monstros em perseguição são registrados no motor compartilhado', () => {
  const player = new Player({ x: 0, y: 0 });
  const monster = new Monster({
    id: 'pursuer', speciesId: 'test', x: 300, y: 0,
    definition: { id: 'test', speed: 50, collision: { radius: 8 } }, spawnZoneId: 'zone'
  });
  const entry = { entity: monster, zone: { x: 300, y: 0, radius: 1000 }, mode: 'dormant' };
  const manager = { entries: new Map([[monster.id, entry]]), setEntryMode(item, mode) { item.mode = mode; } };
  const world = {
    findNearestWalkablePoint: (x, y) => ({ x, y }),
    findPath: (_sx, _sy, x, y) => [{ x, y }],
    isAreaWalkable: () => true
  };
  const intents = new MovementIntentResolver();
  const movement = new MovementEngine({ navigation: new NavigationService(world), intents });
  const ai = new MonsterAIController({ player, manager, movement, intents });
  ai.update(0);
  assert.equal(entry.mode, 'pursuit');
  assert.equal(movement.actors.has(monster.id), true);
  ai.update(100);
  assert.equal(movement.actors.has(monster.id), true);
  ai.destroy(); movement.destroy();
});

test('consulta de área preserva a máscara e bloqueia obstáculos', () => {
  const navigation = new WorldNavigation(512, 512);
  navigation.setWalkableGrid(new Uint8Array(navigation.cols * navigation.rows).fill(1));
  assert.equal(navigation.isAreaWalkable(100, 100, 10), true);
  navigation.addObstacle(100, 100, 12, 12);
  assert.equal(navigation.isAreaWalkable(100, 100, 10), false);
  assert.equal(navigation.isAreaWalkable(160, 160, 10), true);
  assert.equal(navigation.isAreaWalkable(5, 5, 10), false);
});

test('A* considera o raio real do monstro ao contornar obstáculos', () => {
  const navigation = new WorldNavigation(480, 240);
  navigation.setWalkableGrid(new Uint8Array(navigation.cols * navigation.rows).fill(1));
  navigation.addObstacle(240, 120, 18, 18);
  const path = navigation.findPath(48, 120, 432, 120, 12000, 18);
  assert.ok(path.length > 0);
  assert.ok(path.every(point => navigation.isAreaWalkable(point.x, point.y, 18)));
});

test('consulta otimizada continua respeitando os nove pontos de amostragem', () => {
  const navigation = new WorldNavigation(240, 240);
  const grid = new Uint8Array(navigation.cols * navigation.rows).fill(1);
  grid[4 * navigation.cols + 4] = 0;
  navigation.setWalkableGrid(grid);
  assert.equal(navigation.isAreaWalkable(108, 108, 10), false);
  assert.equal(navigation.isAreaWalkable(132, 132, 10), true);
});
