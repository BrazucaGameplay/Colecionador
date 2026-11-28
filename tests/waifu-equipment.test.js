import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../src/systems/waifus/WaifuAbilitySystem.js';

const card = (instanceId, waifuId = 'slime-maiden', quality = 'D') => ({ instanceId, waifuId, name: waifuId === 'slime-maiden' ? 'Donzela Slime' : 'Outra Waifu', quality });

test('equipamento aceita somente cartas possuídas e limita três espaços', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a'), card('b', 'monkey-maiden'), card('c', 'wolf-maiden'), card('d', 'bear-maiden')] });
  assert.equal(equipment.equip('missing').reason, 'not-owned');
  assert.equal(equipment.equip('a').changed, true);
  assert.equal(equipment.equip('b').changed, true);
  assert.equal(equipment.equip('c').changed, true);
  assert.equal(equipment.equip('d').reason, 'slots-full');
  assert.equal(equipment.getEquipped().length, 3);
  assert.equal(equipment.equip('a').reason, 'already-equipped');
});

test('equipamento remove carta e reconcilia IDs ausentes do save', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a'), card('b', 'monkey-maiden')], equippedIds: ['a', 'missing', 'b'] });
  assert.deepEqual(equipment.toSaveData(), ['a', null, 'b']);
  assert.equal(equipment.unequip(0).changed, true);
  assert.deepEqual(equipment.toSaveData(), [null, null, 'b']);
  assert.equal(equipment.getEquippedSlots()[2].instanceId, 'b');
});

test('habilidade da carta dispara automaticamente e respeita cooldown individual de dez segundos', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a')] });
  equipment.equip('a');
  const events = [];
  const abilities = new WaifuAbilitySystem({ equipment, onProjectile: event => events.push(event) });
  const target = { id: 'slime-1', alive: true };
  assert.equal(abilities.tryActivate(target, 0).length, 1);
  assert.equal(events[0].ability.id, 'blue-slime-projectile');
  assert.equal(events[0].ability.damage, 10);
  assert.equal(events[0].ability.cooldownMs, 10000);
  assert.equal(abilities.tryActivate(target, 9999).length, 0);
  assert.equal(abilities.tryActivate(target, 10000).length, 1);
  assert.equal(events.length, 2);
});

test('habilidade não dispara sem alvo vivo ou sem carta equipada', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a')] });
  let shots = 0;
  const abilities = new WaifuAbilitySystem({ equipment, onProjectile: () => { shots++; } });
  assert.deepEqual(abilities.tryActivate({ id: 'dead', alive: false }, 0), []);
  assert.deepEqual(abilities.tryActivate({ id: 'live', alive: true }, 0), []);
  equipment.equip('a');
  assert.equal(abilities.tryActivate({ id: 'live', alive: true }, 0).length, 1);
  assert.equal(shots, 1);
});


test('equipamento preserva o slot escolhido mesmo quando os anteriores estão vazios', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a'), card('b', 'monkey-maiden')] });
  assert.equal(equipment.equip('a', 2).changed, true);
  assert.deepEqual(equipment.toSaveData(), [null, null, 'a']);
  assert.equal(equipment.equip('b', 0).changed, true);
  assert.deepEqual(equipment.toSaveData(), ['b', null, 'a']);
  assert.equal(equipment.unequip(0).changed, true);
  assert.equal(equipment.getEquippedSlots()[2].instanceId, 'a');
});

test('não permite equipar duas cartas da mesma espécie mesmo com qualidades diferentes', () => {
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime-d', 'slime-maiden', 'D'), card('slime-s', 'slime-maiden', 'S'), card('wolf-a', 'wolf-maiden', 'A')]
  });
  assert.equal(equipment.equip('slime-d', 0).changed, true);
  assert.equal(equipment.equip('slime-s', 1).reason, 'species-already-equipped');
  assert.deepEqual(equipment.toSaveData(), ['slime-d']);
  assert.equal(equipment.equip('wolf-a', 1).changed, true);
  assert.deepEqual(equipment.toSaveData(), ['slime-d', 'wolf-a']);
  assert.equal(equipment.equip('slime-s', 0).changed, true, 'permite trocar a qualidade da espécie no mesmo slot');
  assert.deepEqual(equipment.toSaveData(), ['slime-s', 'wolf-a']);
});

test('reconciliação de saves antigos mantém apenas a primeira carta equipada de cada espécie', () => {
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime-d', 'slime-maiden', 'D'), card('slime-s', 'slime-maiden', 'S'), card('wolf-a', 'wolf-maiden', 'A')],
    equippedIds: ['slime-d', 'slime-s', 'wolf-a']
  });
  assert.deepEqual(equipment.toSaveData(), ['slime-d', null, 'wolf-a']);
  assert.deepEqual(equipment.getEquipped().map(item => item.instanceId), ['slime-d', 'wolf-a']);
});
