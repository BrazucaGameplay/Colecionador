import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_DEFINITIONS, getBossDefinition } from '../src/data/bosses/index.js';
import Monster from '../src/entities/Monster.js';
import {
  BOSS_ENCOUNTERS,
  createBossEncounterCatalog,
  getBossEncounter,
  getBossEncountersForIsland
} from '../src/world/boss-encounters/index.js';

test('Sentinela Caído é uma definição independente de ilha e usa os nove atributos compartilhados', () => {
  const sentinela-caido = getBossDefinition('sentinela-caido');
  assert.ok(sentinela-caido);
  assert.equal(sentinela-caido.id, 'sentinela-caido');
  assert.equal(sentinela-caido.unique, true);
  assert.deepEqual(Object.keys(sentinela-caido.stats).sort(), [
    'attack', 'attackSpeed', 'defense', 'energyRegen', 'healthRegen',
    'maxEnergy', 'maxHealth', 'movementSpeed', 'penetration'
  ].sort());
  assert.equal(sentinela-caido.stats.maxHealth, 400);
  assert.ok(Object.entries(sentinela-caido.stats).filter(([key]) => key !== 'maxHealth').every(([, value]) => value === 1));
  const entity = new Monster({ id: 'boss-test', speciesId: sentinela-caido.id, x: 0, y: 0, definition: sentinela-caido, spawnZoneId: 'test' });
  assert.equal(entity.maxHealth, 400);
  assert.equal(entity.health, 400);
  assert.equal(sentinela-caido.animation.directions, 4);
  assert.equal(sentinela-caido.animation.states.idle.kind, 'static-image');
  assert.equal(sentinela-caido.animation.states.run.kind, 'spritesheet');
  assert.equal(sentinela-caido.animation.states.combat.kind, 'spritesheet');
  assert.equal(sentinela-caido.activity.aiEnabledOutsideCombatRadius, false);
  assert.deepEqual(Object.keys(sentinela-caido.assets.run), ['north', 'south', 'east', 'west']);
  assert.equal(sentinela-caido.assets.idle.south.path, 'assets/bosses/sentinela-caido/idle/parado.png');
  assert.equal(sentinela-caido.assets.run.north.path, 'assets/bosses/sentinela-caido/run/correndo_norte.png');
  assert.equal(sentinela-caido.assets.combat.west.path, 'assets/bosses/sentinela-caido/combat/combate_oeste.png');
  assert.equal(sentinela-caido.activity.combatRadius, 750);
  assert.equal(getBossDefinition('missing'), null);
  assert.equal(Object.keys(BOSS_DEFINITIONS).length, 1);
});

test('encontro do Sentinela Caído é ativo junto à caverna da Ilha 2 e respawna em 10 segundos', () => {
  const encounter = getBossEncounter('island-02-cave-sentinela-caido');
  assert.ok(encounter);
  assert.equal(encounter.boss, getBossDefinition('sentinela-caido'));
  assert.equal(encounter.encounter.islandId, 'island-02');
  assert.equal(encounter.encounter.locationId, 'swamp-moss-cave');
  assert.equal(encounter.encounter.enabled, true);
  assert.deepEqual(encounter.encounter.spawnPoint, { x: 2220, y: 936 });
  assert.equal(encounter.encounter.respawnMs, 10000);
  assert.equal(encounter.encounter.maxAlive, 1);
  assert.deepEqual(getBossEncountersForIsland('island-02', { enabledOnly: true }).map(item => item.id), ['island-02-cave-sentinela-caido']);
  assert.equal(BOSS_ENCOUNTERS.length, 1);
});

test('o mesmo Boss pode ser referenciado por encontros diferentes sem duplicar sua definição', () => {
  const encounters = createBossEncounterCatalog([
    { id: 'island-02-cave-sentinela-caido', bossId: 'sentinela-caido', islandId: 'island-02', locationId: 'swamp-moss-cave', enabled: false, spawnPoint: null },
    { id: 'dungeon-sentinela-caido-01', bossId: 'sentinela-caido', islandId: 'dungeon-01', locationId: 'final-room', enabled: false, spawnPoint: null }
  ]);
  assert.equal(encounters.length, 2);
  assert.equal(encounters[0].bossId, encounters[1].bossId);
  assert.equal(getBossDefinition(encounters[0].bossId), getBossDefinition(encounters[1].bossId));
});

test('catálogo rejeita IDs de encontro duplicados, Boss ausente e coordenadas inválidas', () => {
  const duplicate = [
    { id: 'same', bossId: 'sentinela-caido', islandId: 'island-02', locationId: 'a', spawnPoint: null },
    { id: 'same', bossId: 'sentinela-caido', islandId: 'island-03', locationId: 'b', spawnPoint: null }
  ];
  assert.throws(() => createBossEncounterCatalog(duplicate), /duplicado/);
  assert.throws(() => createBossEncounterCatalog([
    { id: 'bad-boss', bossId: 'missing', islandId: 'island-02', locationId: 'a', spawnPoint: null }
  ]), /Boss não registrado/);
  assert.throws(() => createBossEncounterCatalog([
    { id: 'bad-point', bossId: 'sentinela-caido', islandId: 'island-02', locationId: 'a', spawnPoint: { x: NaN, y: 1 } }
  ]), /Ponto de spawn inválido/);
});
