import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import { DEFAULT_SKILL_POWER } from '../src/data/player/PlayerAttributeConfig.js';

test('atributos evolutivos são separados dos status derivados', () => {
  const player = new Player({ saveData: { statPoints: 3 } });
  assert.deepEqual(player.attributes, { strength: 0, vitality: 0, agility: 0, innerPower: 0 });
  for (const attribute of ['strength', 'vitality', 'agility']) assert.equal(player.allocateStat(attribute), true);
  assert.equal(player.statPoints, 0);
  assert.deepEqual(player.attributes, { strength: 1, vitality: 1, agility: 1, innerPower: 0 });
  assert.equal(player.stats.attack, 5);
  assert.equal(player.stats.skillPower, DEFAULT_SKILL_POWER);
});

test('Poder da Habilidade começa em 1 e escala o dano sem alterar habilidades-base', () => {
  const player = new Player();
  assert.equal(player.stats.skillPower, 1);
  assert.equal(10 * player.stats.skillPower, 10);
});

test('passivas das waifus modificam status efetivos sem contaminar a base salva', () => {
  const player = new Player();
  player.setWaifuPassiveModifiers({ maxHealth: { flat: 100, percent: 0 }, defense: { flat: 5, percent: 0 } });
  assert.equal(player.stats.maxHealth, 200);
  assert.equal(player.stats.defense, 5);
  assert.equal(player.toSaveData().stats.maxHealth, 100);
  player.setWaifuPassiveModifiers({});
  assert.equal(player.stats.maxHealth, 100);
  assert.equal(player.stats.defense, 0);
});

test('saves antigos preservam status, nível, experiência e pontos', () => {
  const player = new Player({ saveData: {
    level: 8, experience: 42, statPoints: 6,
    stats: { attack: 17, defense: 4, penetration: 2, attackSpeed: 1.2, movementSpeed: 1.1, maxHealth: 180, maxEnergy: 120, healthRegen: 3, energyRegen: 4 },
    health: 90, energy: 60
  } });
  assert.equal(player.stats.attack, 17);
  assert.equal(player.stats.defense, 4);
  assert.equal(player.stats.maxHealth, 180);
  assert.equal(player.stats.skillPower, 1);
  assert.deepEqual(player.attributes, { strength: 0, vitality: 0, agility: 0, innerPower: 0 });
  assert.equal(player.level, 8);
  assert.equal(player.experience, 42);
  assert.equal(player.statPoints, 6);
  const restored = new Player({ saveData: player.toSaveData() });
  assert.deepEqual(restored.attributes, player.attributes);
  assert.deepEqual(restored.stats, player.stats);
});

test('atributos aceitam somente pontos inteiros disponíveis e mantêm alias de compatibilidade', () => {
  const player = new Player({ saveData: { statPoints: 1 } });
  assert.equal(player.allocateStat('invalid'), false);
  assert.equal(player.allocateStat('attack'), true);
  assert.equal(player.attributes.strength, 1);
  assert.equal(player.statPoints, 0);
  assert.equal(player.allocateStat('vitality'), false);
});
