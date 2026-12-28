import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import { DEFAULT_SKILL_POWER, DERIVED_STAT_LABELS } from '../src/data/player/PlayerAttributeConfig.js';

test('os quatro atributos distribuem pontos e calculam os onze status derivados', () => {
  const player = new Player({ saveData: { statPoints: 4 } });
  for (const attribute of ['strength', 'vitality', 'agility', 'innerPower']) {
    assert.equal(player.allocateStat(attribute), true);
  }
  assert.equal(player.statPoints, 0);
  assert.equal(new Player().stats.maxEnergy, 30);
  assert.deepEqual(player.attributes, { strength: 1, vitality: 1, agility: 1, innerPower: 1 });
  assert.deepEqual(Object.keys(DERIVED_STAT_LABELS).length, 11);
  assert.equal(player.stats.attack, 8);
  assert.equal(player.stats.penetration, 1);
  assert.equal(player.stats.defense, 1);
  assert.equal(player.stats.maxHealth, 110);
  assert.equal(player.stats.healthRegen, 1.5);
  assert.equal(player.stats.maxEnergy, 42);
  assert.equal(player.stats.attackSpeed, 1.05);
  assert.equal(player.stats.movementSpeed, 1.03);
  assert.equal(player.stats.skillPower, 1.1);
  assert.equal(player.stats.energyRegen, 2.5);
  assert.equal(player.stats.maxEnergy, 42);
  assert.ok(DERIVED_STAT_LABELS.tenacity);
});

test('Poder da Habilidade inicia em 1.0 e mantém o dano original', () => {
  const player = new Player();
  assert.equal(player.stats.skillPower, DEFAULT_SKILL_POWER);
  assert.equal(10 * player.stats.skillPower, 10);
  player.attributes.innerPower = 5;
  player.setWaifuPassiveModifiers({});
  assert.equal(10 * player.stats.skillPower, 15);
});

test('passivas das waifus modificam somente os status efetivos', () => {
  const player = new Player();
  player.setWaifuPassiveModifiers({ maxHealth: { flat: 100, percent: 0 }, defense: { flat: 5, percent: 0 } });
  assert.equal(player.stats.maxHealth, 200);
  assert.equal(player.stats.defense, 5);
  assert.equal(player.baseStats.maxHealth, 100);
  player.setWaifuPassiveModifiers({});
  assert.equal(player.stats.maxHealth, 100);
  assert.equal(player.stats.defense, 0);
});

test('a alocação aceita apenas os quatro atributos e consome um ponto', () => {
  const player = new Player({ saveData: { statPoints: 1 } });
  assert.equal(player.allocateStat('attack'), false);
  assert.equal(player.allocateStat('invalid'), false);
  assert.equal(player.allocateStat('strength'), true);
  assert.equal(player.statPoints, 0);
  assert.equal(player.allocateStat('vitality'), false);
});
