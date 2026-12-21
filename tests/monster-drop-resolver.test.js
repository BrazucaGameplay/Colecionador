import test from 'node:test';
import assert from 'node:assert/strict';
import { MONSTER_DROP_TABLES, getMonsterDropTable } from '../src/data/monsters/drop-tables.js';
import { rollMonsterDrops } from '../src/systems/monsters/MonsterDropResolver.js';

function sequence(...values) {
  let index = 0;
  return () => values[index++] ?? 0.999999;
}

test('cada espécie possui tabela própria e espécie sem cadastro não herda drops', () => {
  assert.deepEqual(Object.keys(MONSTER_DROP_TABLES), ['slime', 'orc', 'ice-golem', 'goblin']);
  assert.equal(getMonsterDropTable('slime').length, 2);
  assert.deepEqual(getMonsterDropTable('wolf'), []);
});

test('Slime tem 20% de chance de conceder a carta Slime', () => {
  const drop = rollMonsterDrops('slime', { random: sequence(0.199999, 0.999999) });
  assert.equal(drop.length, 2);
  assert.deepEqual(
    { waifuId: drop[0].waifuId, name: drop[0].name, quality: drop[0].quality },
    { waifuId: 'slime-maiden', name: 'Slime', quality: 'D' }
  );
  assert.equal(rollMonsterDrops('slime', { random: sequence(0.2) }).some(entry => entry.kind === 'waifu-card'), false);
});

test('qualidades respeitam exatamente S 1%, A 2%, B 3%, C 4%, D 90%', () => {
  const cases = [
    [0.0, 'S'], [0.009999, 'S'],
    [0.01, 'A'], [0.029999, 'A'],
    [0.03, 'B'], [0.059999, 'B'],
    [0.06, 'C'], [0.099999, 'C'],
    [0.10, 'D'], [0.999999, 'D']
  ];
  for (const [ticket, expected] of cases) {
    const [drop] = rollMonsterDrops('slime', { random: sequence(0, ticket) });
    assert.equal(drop.quality, expected);
  }
});

test('Slime tem 30% de chance de conceder uma Rosa', () => {
  const [drop] = rollMonsterDrops('slime', { random: sequence(0.9, 0.299999) });
  assert.deepEqual(drop, { kind: 'item', dropId: 'slime-rose', itemId: 'rose', name: 'Rosa' });
  assert.equal(rollMonsterDrops('slime', { random: sequence(0.9, 0.3) }).some(entry => entry.itemId === 'rose'), false);
});

test('qualidade só é sorteada quando a carta cai', () => {
  let calls = 0;
  const random = () => { calls++; return 0.5; };
  assert.equal(rollMonsterDrops('slime', { random }).some(entry => entry.kind === 'waifu-card'), false);
  assert.equal(calls, 2);
});

test('rejeita fonte aleatória fora do intervalo válido', () => {
  assert.throws(() => rollMonsterDrops('slime', { random: () => 1 }), RangeError);
});

test('o drop carrega somente a qualidade variável, sem metadado de raridade', () => {
  const expected = ['S', 'A', 'B', 'C', 'D'];
  const tickets = [0, 0.01, 0.03, 0.06, 0.1];
  for (let index = 0; index < tickets.length; index++) {
    const [item] = rollMonsterDrops('slime', { random: sequence(0, tickets[index]) });
    assert.equal(Object.hasOwn(item, 'rarity'), false);
    assert.equal(item.quality, expected[index]);
  }
});


test('cada espécie concede Gold fixo e proporcional ao porte', () => {
  const expected = { slime: 5, goblin: 10, orc: 15, 'lobo-invernal': 25, 'ice-golem': 40 };
  for (const [speciesId, amount] of Object.entries(expected)) {
    const gold = rollMonsterDrops(speciesId, { random: () => 0.999999 }).find(entry => entry.kind === 'gold');
    assert.deepEqual(gold, { kind: 'gold', dropId: speciesId + '-gold', amount });
  }
  assert.equal(rollMonsterDrops('unknown-species').some(entry => entry.kind === 'gold'), false);
});
