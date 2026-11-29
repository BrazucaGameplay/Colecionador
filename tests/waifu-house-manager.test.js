import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuHouseManager, { WAIFU_HOUSE_CAPACITY } from '../src/systems/waifus/WaifuHouseManager.js';
const collection = [
  { instanceId: 'slime-D-1', waifuId: 'slime-maiden', quality: 'D', level: 1 },
  { instanceId: 'slime-A-2', waifuId: 'slime-maiden', quality: 'A', level: 3 },
  { instanceId: 'wolf-B-1', waifuId: 'wolf-maiden', quality: 'B', level: 2 }
];
test('cria doze espaços vazios disponíveis desde o início', () => {
  const house = new WaifuHouseManager({ collection });
  assert.equal(WAIFU_HOUSE_CAPACITY, 12);
  assert.deepEqual(house.toSaveData(), Array(12).fill(null));
  assert.equal(house.getSlots().length, 12);
});
test('armazena instâncias individuais e permite cópias da mesma espécie', () => {
  const house = new WaifuHouseManager({ collection });
  assert.equal(house.place('slime-D-1', 0).changed, true);
  assert.equal(house.place('slime-A-2', 1).changed, true);
  assert.equal(house.getCardAt(0).quality, 'D');
  assert.equal(house.getCardAt(1).quality, 'A');
});
test('não aceita carta não pertencente à coleção nem posição inválida', () => {
  const house = new WaifuHouseManager({ collection });
  assert.equal(house.place('missing', 0).reason, 'not-owned');
  assert.equal(house.place('slime-D-1', 12).reason, 'invalid-slot');
});
test('impede a mesma instância em dois espaços', () => {
  const house = new WaifuHouseManager({ collection });
  house.place('slime-D-1', 0);
  assert.equal(house.place('slime-D-1', 1).reason, 'already-housed');
});
test('substitui uma instância sem apagar a carta anterior da coleção', () => {
  const house = new WaifuHouseManager({ collection });
  house.place('slime-D-1', 0);
  const result = house.place('wolf-B-1', 0);
  assert.equal(result.replacedInstanceId, 'slime-D-1');
  assert.equal(house.getCardAt(0).instanceId, 'wolf-B-1');
  assert.ok(collection.some(card => card.instanceId === 'slime-D-1'));
});
test('retira a carta da Casa sem removê-la da coleção', () => {
  const house = new WaifuHouseManager({ collection });
  house.place('slime-D-1', 0);
  assert.equal(house.remove(0).instanceId, 'slime-D-1');
  assert.equal(house.getCardAt(0), null);
  assert.equal(collection.length, 3);
});
test('move e troca posições sem duplicar instâncias', () => {
  const house = new WaifuHouseManager({ collection });
  house.place('slime-D-1', 0);
  house.place('wolf-B-1', 1);
  house.move(0, 1);
  assert.equal(house.toSaveData()[0], 'wolf-B-1');
  assert.equal(house.toSaveData()[1], 'slime-D-1');
  house.move(1, 4);
  assert.equal(house.toSaveData()[1], null);
  assert.equal(house.toSaveData()[4], 'slime-D-1');
});
test('reconcilia referências inexistentes e duplicadas ao carregar', () => {
  const house = new WaifuHouseManager({ collection, slots: ['slime-D-1', 'slime-D-1', 'deleted', 'wolf-B-1'] });
  assert.deepEqual(house.toSaveData().slice(0, 4), ['slime-D-1', null, null, 'wolf-B-1']);
});
test('persiste doze referências e notifica alterações', () => {
  let notifications = 0;
  const house = new WaifuHouseManager({ collection, onChange: () => notifications++ });
  house.place('slime-D-1', 9);
  assert.equal(notifications, 1);
  assert.equal(house.toSaveData().length, 10);
  assert.equal(house.toSaveData()[9], 'slime-D-1');
});

test('expande salvamento antigo para doze posições sem perder cartas', () => {
  const house = new WaifuHouseManager({ collection, slots: ['slime-D-1', null, 'wolf-B-1'] });
  assert.equal(house.getSlots().length, 12);
  assert.deepEqual(house.toSaveData().slice(0, 3), ['slime-D-1', null, 'wolf-B-1']);
  assert.deepEqual(house.toSaveData().slice(3), Array(9).fill(null));
});
test('permite usar a décima segunda posição', () => {
  const house = new WaifuHouseManager({ collection });
  assert.equal(house.place('wolf-B-1', 11).changed, true);
  assert.equal(house.getCardAt(11).instanceId, 'wolf-B-1');
});
