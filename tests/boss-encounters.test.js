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

test('Ogro é uma definição independente de ilha e usa os nove atributos compartilhados', () => {
  const ogre = getBossDefinition('ogre');
  assert.ok(ogre);
  assert.equal(ogre.id, 'ogre');
  assert.equal(ogre.unique, true);
  assert.deepEqual(Object.keys(ogre.stats).sort(), [
    'attack', 'attackSpeed', 'defense', 'energyRegen', 'healthRegen',
    'maxEnergy', 'maxHealth', 'movementSpeed', 'penetration'
  ].sort());
  assert.equal(ogre.stats.maxHealth, 400);
  assert.ok(Object.entries(ogre.stats).filter(([key]) => key !== 'maxHealth').every(([, value]) => value === 1));
  const entity = new Monster({ id: 'boss-test', speciesId: ogre.id, x: 0, y: 0, definition: ogre, spawnZoneId: 'test' });
  assert.equal(entity.maxHealth, 400);
  assert.equal(entity.health, 400);
  assert.equal(ogre.animation.directions, 4);
  assert.equal(ogre.animation.states.idle.kind, 'static-image');
  assert.equal(ogre.animation.states.run.kind, 'spritesheet');
  assert.equal(ogre.animation.states.combat.kind, 'spritesheet');
  assert.equal(ogre.activity.aiEnabledOutsideCombatRadius, false);
  assert.deepEqual(Object.keys(ogre.assets.run), ['north', 'south', 'east', 'west']);
  assert.equal(ogre.assets.idle.south.path, 'assets/bosses/sentinela-caido/idle/parado.png');
  assert.equal(ogre.assets.run.north.path, 'assets/bosses/sentinela-caido/run/correndo_norte.png');
  assert.equal(ogre.assets.combat.west.path, 'assets/bosses/sentinela-caido/combat/combate_oeste.png');
  assert.equal(ogre.activity.combatRadius, 750);
  assert.equal(getBossDefinition('missing'), null);
  assert.equal(Object.keys(BOSS_DEFINITIONS).length, 1);
});

test('encontro do Ogro é ativo junto à caverna da Ilha 2 e respawna em 10 segundos', () => {
  const encounter = getBossEncounter('island-02-cave-ogre');
  assert.ok(encounter);
  assert.equal(encounter.boss, getBossDefinition('ogre'));
  assert.equal(encounter.encounter.islandId, 'island-02');
  assert.equal(encounter.encounter.locationId, 'swamp-moss-cave');
  assert.equal(encounter.encounter.enabled, true);
  assert.deepEqual(encounter.encounter.spawnPoint, { x: 2220, y: 936 });
  assert.equal(encounter.encounter.respawnMs, 10000);
  assert.equal(encounter.encounter.maxAlive, 1);
  assert.deepEqual(getBossEncountersForIsland('island-02', { enabledOnly: true }).map(item => item.id), ['island-02-cave-ogre']);
  assert.equal(BOSS_ENCOUNTERS.length, 1);
});

test('o mesmo Boss pode ser referenciado por encontros diferentes sem duplicar sua definição', () => {
  const encounters = createBossEncounterCatalog([
    { id: 'island-02-cave-ogre', bossId: 'ogre', islandId: 'island-02', locationId: 'swamp-moss-cave', enabled: false, spawnPoint: null },
    { id: 'dungeon-ogre-01', bossId: 'ogre', islandId: 'dungeon-01', locationId: 'final-room', enabled: false, spawnPoint: null }
  ]);
  assert.equal(encounters.length, 2);
  assert.equal(encounters[0].bossId, encounters[1].bossId);
  assert.equal(getBossDefinition(encounters[0].bossId), getBossDefinition(encounters[1].bossId));
});

test('catálogo rejeita IDs de encontro duplicados, Boss ausente e coordenadas inválidas', () => {
  const duplicate = [
    { id: 'same', bossId: 'ogre', islandId: 'island-02', locationId: 'a', spawnPoint: null },
    { id: 'same', bossId: 'ogre', islandId: 'island-03', locationId: 'b', spawnPoint: null }
  ];
  assert.throws(() => createBossEncounterCatalog(duplicate), /duplicado/);
  assert.throws(() => createBossEncounterCatalog([
    { id: 'bad-boss', bossId: 'missing', islandId: 'island-02', locationId: 'a', spawnPoint: null }
  ]), /Boss não registrado/);
  assert.throws(() => createBossEncounterCatalog([
    { id: 'bad-point', bossId: 'ogre', islandId: 'island-02', locationId: 'a', spawnPoint: { x: NaN, y: 1 } }
  ]), /Ponto de spawn inválido/);
});
