import test from 'node:test';
import assert from 'node:assert/strict';
import { getBestiaryCatalog, getBestiaryEntries } from '../src/data/bestiary/index.js';
import { BOSS_DEFINITIONS, getBossDefinition } from '../src/data/bosses/index.js';

test('bestiário separa catálogo de espécies comuns e catálogo de Boss únicos', () => {
  const catalog = getBestiaryCatalog();
  assert.ok(Array.isArray(catalog.monsters));
  assert.ok(Array.isArray(catalog.bosses));
  assert.ok(catalog.monsters.some(entry => entry.id === 'slime' && entry.category === 'monster' && entry.rarity === 'Comum'));
  assert.ok(catalog.monsters.every(entry => ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'].includes(entry.rarity)));
  assert.equal(catalog.bosses.length, 3);
  assert.deepEqual(catalog.bosses.map(entry => entry.id), ['sentinela-caido', 'guardiao-da-floresta', 'gigante-de-gelo-anciao']);
  assert.equal(catalog.bosses[0].id, 'sentinela-caido');
  assert.equal(catalog.bosses[0].category, 'boss');
  assert.equal(BOSS_DEFINITIONS['sentinela-caido'], getBossDefinition('sentinela-caido'));
  assert.equal(getBossDefinition('not-registered'), null);
});

test('consulta do bestiário retorna uma entrada por definição, não por instância', () => {
  const monsters = getBestiaryEntries('monsters');
  const all = getBestiaryEntries('all');
  assert.equal(monsters.filter(entry => entry.id === 'slime').length, 1);
  assert.equal(all.length, monsters.length + 3);
  assert.equal(getBestiaryEntries('unknown').length, 0);
  assert.equal(getBestiaryEntries('bosses').length, 3);
});


test('Slime é a primeira carta conectada; imagens arquivadas não viram registros automaticamente', () => {
  const catalog = getBestiaryCatalog();
  assert.equal(catalog.monsters.length, 5);
  assert.deepEqual(catalog.monsters.map(entry => entry.id), ['slime', 'orc', 'goblin', 'goblin-xama', 'ice-golem']);
  const shaman = catalog.monsters.find(entry => entry.id === 'goblin-xama');
  assert.equal(shaman.name, 'Goblin Xamã');
  assert.equal(shaman.cardAsset, 'assets/cards/monsters/globin-xama/globin_xama_630x945.webp');
  assert.match(shaman.description, /rituais.*energia roxa/);
  assert.equal(catalog.monsters[0].cardAsset, 'assets/cards/monsters/slime/slime.webp');
  assert.equal(catalog.bosses.length, 3);
  assert.equal(catalog.bosses[0].name, 'Sentinela Caído');
  assert.match(catalog.bosses[0].description, /Impacto Sísmico/);
  assert.equal(catalog.bosses[0].cardAsset, 'assets/cards/bosses/sentinela_caido.jpg');
  assert.equal(catalog.bosses[0].definition.name, 'Sentinela Caído');
});
