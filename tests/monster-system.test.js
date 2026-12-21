import test from 'node:test';
import assert from 'node:assert/strict';
import Monster from '../src/entities/Monster.js';
import Player from '../src/entities/Player.js';
import MonsterSpawner from '../src/systems/monsters/MonsterSpawner.js';
import MonsterAIController from '../src/systems/monsters/MonsterAIController.js';
import { getMonsterBehaviorMode } from '../src/systems/monsters/MonsterManager.js';
import MovementIntentResolver from '../src/systems/gameplay/MovementIntentResolver.js';
import NavigationService from '../src/systems/movement/NavigationService.js';
import MovementEngine from '../src/systems/movement/MovementEngine.js';
import CombatResolver from '../src/systems/combat/CombatResolver.js';
import {
  PLAYER_ATTACK_RANGE_METERS, PLAYER_ATTACK_RANGE_WORLD_UNITS, WORLD_UNITS_PER_METER,
  MONSTER_PURSUIT_DISTANCE_METERS, MONSTER_DISENGAGE_DISTANCE_METERS,
  MONSTER_PURSUIT_DISTANCE_WORLD_UNITS, MONSTER_DISENGAGE_DISTANCE_WORLD_UNITS,
  MONSTER_ACTIVATION_DISTANCE_METERS, MONSTER_ACTIVATION_DISTANCE_WORLD_UNITS
} from '../src/core/config/index.js';
import { MONSTER_DEFINITIONS } from '../src/data/monsters/index.js';
import { ISLAND_01_MONSTER_SPAWNS } from '../src/world/spawn-layout/island-01.js';
import { ISLAND_03_CONFIG } from '../src/world/islands/pantano-dos-olhos/config.js';
import WorldNavigation from '../src/world/WorldNavigation.js';

const definition = { id: 'test-monster', maxHealth: 2, speed: 100, defense: 0, collision: { radius: 8 } };

test('Monster mantém estado lógico, recebe dano e morre sem dependência de Phaser', () => {
  const monster = new Monster({ id: 'test-1', speciesId: 'test-monster', x: 10, y: 20, definition, spawnZoneId: 'test-zone' });
  assert.equal(monster.alive, true);
  assert.deepEqual(monster.takeDamage(1, 1), { applied: 1, health: 0, dead: true });
  assert.equal(monster.moving, false);
  assert.deepEqual(monster.takeDamage(1, 1), { applied: 0, health: 0, dead: true });
});

test('Monster restaura vida e estado sem alterar sua definição', () => {
  const monster = new Monster({ id: 'test-2', speciesId: 'test-monster', x: 10, y: 20, definition, spawnZoneId: 'test-zone' });
  monster.takeDamage(2); monster.restore();
  assert.equal(monster.health, 1); assert.equal(monster.alive, true);
  assert.deepEqual(monster.facing, { x: 0, y: 1 });
});

test('slime usa os quatro WebP finais já existentes no repositório', () => {
  const slime = MONSTER_DEFINITIONS.slime;
  assert.ok(slime); assert.equal(slime.visual.enabled, true);
  assert.deepEqual(Object.keys(slime.visual.animations), ['idle', 'walking', 'attack', 'death']);
  assert.deepEqual(Object.values(slime.visual.animations).map(pack => pack.path), [
    'assets/monsters/slime/parado_01.webp',
    'assets/monsters/slime/slime_movimento_frame_02_webp.webp',
    'assets/monsters/slime/slime_ataque_frame_02.webp',
    'assets/monsters/slime/slime_morte_frame_02.webp'
  ]);
  assert.equal(slime.visual.scale, 0.72);
  assert.equal(slime.visual.shadowScale, 1.5);
  assert.equal(slime.collision.radius, 18);
  assert.equal(slime.drops.length, 2);
});

test('Goblin Xamã usa os quatro spritesheets 8×4 de 156 px e alcance à distância', () => {
  const shaman = MONSTER_DEFINITIONS['goblin-xama'];
  assert.ok(shaman);
  assert.equal(shaman.attackRangeMeters, 8);
  assert.equal(shaman.stats.attack, 90);
  assert.equal(shaman.stats.maxHealth, 650);
  assert.deepEqual(Object.keys(shaman.visual.animations), ['idle', 'walking', 'attack', 'death']);
  const expectedFiles = {
    idle: 'goblin_xama_ritual_156px_transparente.webp',
    walking: 'goblin_xama_corrida_156px_transparente.webp',
    attack: 'goblin_xama_batalha_156px_transparente.webp',
    death: 'goblin_xama_morte_156px_transparente.webp'
  };
  for (const [state, file] of Object.entries(expectedFiles)) {
    const pack = shaman.visual.animations[state];
    assert.equal(pack.path, 'assets/monsters/globin_xama/' + file);
    assert.equal(pack.frameWidth, 156);
    assert.equal(pack.frameHeight, 156);
    assert.equal(pack.frameCount, 8);
    assert.deepEqual({ ...pack.directionRows }, { south: 0, west: 1, east: 2, north: 3 });
    assert.equal(pack.requireAlpha, true);
  }
  assert.equal(shaman.drops.length, 1);
  assert.equal(shaman.drops[0].itemId, 'rose');
});

test('Goblin Xamã só causa dano quando o projétil alcança o jogador', () => {
  const player = new Player({ x: 300, y: 0 });
  const shaman = new Monster({
    id: 'shaman-test', speciesId: 'goblin-xama', x: 0, y: 0,
    definition: MONSTER_DEFINITIONS['goblin-xama'], spawnZoneId: 'shaman-zone'
  });
  let impact = null;
  const entry = {
    entity: shaman, mode: 'combat',
    renderer: { currentState: null, actionUntil: 0, play(_state, _now, _target, _duration, callback) { impact = callback; return true; } }
  };
  const combat = new CombatResolver({ player, getTargets: () => [], getAttackers: () => new Set([entry]) });
  combat.update(0);
  assert.equal(player.health, 100);
  assert.equal(typeof impact, 'function');
  impact(500);
  assert.equal(player.health, 10);
  combat.destroy();
});

test('Goblin Xamã usa alcance de combate de 8 metros', () => {
  const shaman = MONSTER_DEFINITIONS['goblin-xama'];
  const player = { x: 0, y: 0 };
  const modeAt = distance => getMonsterBehaviorMode(player, { x: distance, y: 0, definition: shaman });
  assert.equal(modeAt(600), 'combat');
  assert.equal(modeAt(600.01), 'pursuit');
});

test('Pântano adiciona zona própria do Goblin Xamã sem alterar o spawn do Goblin comum', () => {
  const goblin = ISLAND_03_CONFIG.spawnZones.find(entry => entry.speciesId === 'goblin');
  const shaman = ISLAND_03_CONFIG.spawnZones.find(entry => entry.speciesId === 'goblin-xama');
  assert.equal(goblin.maxAlive, 60);
  assert.equal(shaman.maxAlive, 10);
  assert.equal(shaman.minLevel, 12);
  assert.equal(shaman.spawnIntervalMs, 2500);
});

test('ilha mantém o limite de 100 slimes e sua zona de surgimento', () => {
  assert.equal(ISLAND_01_MONSTER_SPAWNS.length, 2);
  const zone = ISLAND_01_MONSTER_SPAWNS.find(entry => entry.speciesId === 'slime');
  const orcZone = ISLAND_01_MONSTER_SPAWNS.find(entry => entry.speciesId === 'orc');
  assert.equal(orcZone.maxAlive, 20);
  assert.equal(zone.id, 'slime-island');
  assert.equal(zone.x, 2048); assert.equal(zone.y, 2048);
  assert.equal(zone.radius, 2010); assert.equal(zone.maxAlive, 100);
  assert.equal(zone.collisionRadius, 18); assert.equal(zone.minPlayerDistance, 0);
  assert.equal(zone.respawnMs, 1000); assert.equal(zone.spawnIntervalMs, 1000);
  assert.equal(zone.retryMs, 1000);
});

test('Spawner respeita intervalo, população máxima e respawn', () => {
  const alive = [], created = [];
  const zone = { id: 'test-zone', speciesId: 'test-monster', x: 200, y: 200, radius: 40, maxAlive: 2, minPlayerDistance: 0, respawnMs: 100, retryMs: 20, spawnIntervalMs: 1000 };
  const spawner = new MonsterSpawner({
    navigation: { isAreaWalkable: () => true }, spawnZones: [zone],
    definitions: { 'test-monster': definition }, canSpawn: () => true,
    createMonster: (monsterDefinition, point, spawnZone) => { const entry = { definition: monsterDefinition, point, zoneId: spawnZone.id }; alive.push(entry); created.push(entry); return entry; },
    getAlive: zoneId => alive.filter(entry => entry.zoneId === zoneId),
    getPlayerPosition: () => ({ x: 0, y: 0 }), isOccupied: () => false, random: () => 0.5
  });
  spawner.update(0); assert.equal(created.length, 1);
  spawner.update(999); assert.equal(created.length, 1);
  spawner.update(1000); assert.equal(created.length, 2);
  alive.shift(); spawner.notifyDeath('test-zone', 1100);
  spawner.update(1199); assert.equal(created.length, 2);
  spawner.update(1200); assert.equal(created.length, 3);
});

test('Spawners não criam monstros em áreas bloqueadas', () => {
  let attempts = 0;
  const spawner = new MonsterSpawner({
    navigation: { isAreaWalkable: () => false },
    spawnZones: [{ id: 'blocked', speciesId: 'test-monster', x: 100, y: 100, radius: 20, maxAlive: 1, retryMs: 50 }],
    definitions: { 'test-monster': definition }, canSpawn: () => true,
    createMonster: () => { attempts += 1; return true; }, random: () => 0.5
  });
  spawner.update(0); spawner.update(49); spawner.update(50);
  assert.equal(attempts, 0);
});

test('distâncias de ataque, perseguição, ociosidade e ativação são explícitas', () => {
  assert.equal(WORLD_UNITS_PER_METER, 75);
  assert.equal(PLAYER_ATTACK_RANGE_METERS, 2);
  assert.equal(PLAYER_ATTACK_RANGE_WORLD_UNITS, 150);
  assert.equal(MONSTER_PURSUIT_DISTANCE_METERS, 20);
  assert.equal(MONSTER_DISENGAGE_DISTANCE_METERS, 20);
  assert.equal(MONSTER_PURSUIT_DISTANCE_WORLD_UNITS, 1500);
  assert.equal(MONSTER_DISENGAGE_DISTANCE_WORLD_UNITS, 1500);
  assert.equal(MONSTER_ACTIVATION_DISTANCE_METERS, 35);
  assert.equal(MONSTER_ACTIVATION_DISTANCE_WORLD_UNITS, 2625);
});

test('estados de IA são determinados por faixas de distância', () => {
  const player = { x: 100, y: 200 };
  const modeAt = distance => getMonsterBehaviorMode(player, { x: player.x + distance, y: player.y });
  assert.equal(modeAt(0), 'combat');
  assert.equal(modeAt(150), 'combat');
  assert.equal(modeAt(150.01), 'pursuit');
  assert.equal(modeAt(750), 'pursuit');
  assert.equal(modeAt(1500), 'pursuit');
  assert.equal(modeAt(1500.01), 'visual');
  assert.equal(modeAt(2625), 'visual');
  assert.equal(modeAt(2625.01), 'dormant');
});

test('IA envia intenção e o motor central move monstros por navegação', () => {
  const player = new Player({ x: 0, y: 0 });
  const monster = new Monster({ id: 'chaser', speciesId: 'test-monster', x: 300, y: 0, definition, spawnZoneId: 'zone' });
  const entry = { entity: monster, zone: { x: 300, y: 0, radius: 1000 }, mode: 'dormant' };
  const manager = {
    entries: new Map([[monster.id, entry]]),
    setEntryMode(item, mode) { item.mode = mode; }
  };
  const world = {
    findNearestWalkablePoint: (x, y) => ({ x, y }),
    findPath: (_x, _y, x, y) => [{ x, y }],
    isAreaWalkable: () => true
  };
  const intents = new MovementIntentResolver();
  const movement = new MovementEngine({ navigation: new NavigationService(world), intents });
  const ai = new MonsterAIController({ player, manager, movement, intents });
  ai.update(0);
  assert.equal(entry.mode, 'pursuit');
  assert.equal(movement.actors.has(monster.id), true);
  movement.update(16.67);
  assert.ok(monster.x < 300);
  assert.equal(monster.moving, true);
  ai.destroy(); movement.destroy();
});

test('CombatResolver executa ataques do jogador e dos monstros com cooldown', () => {
  const player = new Player({ x: 0, y: 0 });
  const monster = new Monster({ id: 'attacker', speciesId: 'test-monster', x: 100, y: 0, definition, spawnZoneId: 'zone' });
  const entry = { entity: monster, mode: 'combat', renderer: { plays: 0, play() { this.plays += 1; } } };
  const targets = [monster], attackers = new Set([entry]), attacks = [];
  const combat = new CombatResolver({
    player, getTargets: () => targets, getAttackers: () => attackers,
    onPlayerAttack: (...args) => attacks.push(args)
  });
  combat.setTarget(monster.id);
  combat.update(0);
  assert.equal(attacks.length, 1);
  assert.equal(player.health, 99);
  assert.equal(entry.renderer.plays, 1);
  combat.update(999);
  assert.equal(player.health, 99);
  combat.update(1000);
  assert.equal(player.health, 98);
  monster.x = 151;
  combat.update(2000);
  assert.equal(player.health, 98);
  combat.destroy();
});

test('status do monstro é independente do jogador e mantém regeneração própria', () => {
  const resourceDefinition = {
    ...definition,
    stats: {
      attack: 1, defense: 1, penetration: 1, attackSpeed: 1,
      movementSpeed: 1, maxHealth: 2, maxEnergy: 2, healthRegen: 1, energyRegen: 1
    }
  };
  const monster = new Monster({ id: 'resource-monster', speciesId: 'test-monster', x: 0, y: 0, definition: resourceDefinition, spawnZoneId: 'zone' });
  const player = new Player({ x: 0, y: 0 });
  assert.notEqual(monster.stats, player.stats);
  assert.equal(monster.maxHealth, 2);
  monster.takeDamage(1, 1, 0);
  assert.equal(monster.health, 1);
  assert.equal(monster.spendEnergy(1), true);
  monster.update(100, 1000);
  assert.equal(monster.health, 1);
  assert.equal(monster.energy, 1.1);
  monster.update(100, 5100);
  assert.equal(monster.health, 1.1);
  assert.ok(Math.abs(monster.energy - 1.2) < 1e-9);
});


test('Golem de Gelo atravessa o limite da zona de spawn para alcançar o jogador', () => {
  const golemDefinition = MONSTER_DEFINITIONS['ice-golem'];
  const player = new Player({ x: 1100, y: 600 });
  const monster = new Monster({
    id: 'ice-golem-pursuit-test', speciesId: 'ice-golem',
    x: 500, y: 600, definition: golemDefinition, spawnZoneId: 'ice-golem-northwest'
  });
  const entry = {
    entity: monster,
    zone: { id: 'ice-golem-northwest', x: 500, y: 600, radius: 420 },
    mode: 'dormant'
  };
  const manager = {
    entries: new Map([[monster.id, entry]]),
    setEntryMode(item, mode) { item.mode = mode; }
  };
  const world = new WorldNavigation(1800, 1200);
  world.setWalkableGrid(new Uint8Array(world.cols * world.rows).fill(1));
  const intents = new MovementIntentResolver();
  const movement = new MovementEngine({ navigation: new NavigationService(world), intents });
  const ai = new MonsterAIController({ player, manager, movement, intents });

  ai.update(0);
  assert.equal(entry.mode, 'pursuit');
  assert.equal(movement.actors.get(monster.id).zone, null,
    'a zona de spawn não pode funcionar como limite de perseguição');

  for (let now = 0; now < 25000; now += 50) {
    ai.update(now);
    movement.update(50, now);
  }

  assert.ok(monster.x > 920,
    'o Golem deve ultrapassar o limite de 420 unidades da zona de surgimento');
  assert.equal(entry.mode, 'combat',
    'o Golem deve alcançar o alcance de ataque em vez de parar na borda da zona');
  ai.destroy();
  movement.destroy();
});

test('Golem usa oito direções e folhas independentes de 128 px nos quatro estados', () => {
  const animations = MONSTER_DEFINITIONS['ice-golem'].visual.animations;
  const expectedRows = {
    south: 0, southeast: 1, east: 2, northeast: 3,
    north: 4, northwest: 5, west: 6, southwest: 7
  };
  assert.notEqual(animations.idle.key, animations.walking.key);
  assert.deepEqual({ ...animations.idle.directionRows }, expectedRows);
  for (const [state, file] of Object.entries({
    idle: 'parado.webp', walking: 'correndo.webp', attack: 'combate.webp', death: 'morte.webp'
  })) {
    const pack = animations[state];
    assert.equal(pack.path, 'assets/monsters/ice-golem/' + file, state);
    assert.equal(pack.frameWidth, 128, state);
    assert.equal(pack.frameHeight, 128, state);
    assert.equal(pack.frameCount, 8, state);
    assert.equal(pack.sheetRows, 8, state);
    assert.equal(pack.directionCount, 8, state);
    assert.equal(pack.requireAlpha, true, state);
    assert.deepEqual({ ...pack.directionRows }, expectedRows, state);
  }
});
