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


test('habilidade manual da Slime alterna Skin 2 e Skin 1 sem cooldown', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')] });
  equipment.equip('slime');
  const skinChanges = [];
  const savedStates = [];
  const transitionOrder = [];
  const abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => {
      skinChanges.push(skinId);
      transitionOrder.push('skin:' + skinId);
      return { changed: true };
    },
    onStateChange: ids => {
      savedStates.push(ids);
      transitionOrder.push('state:' + (ids.length ? 'active' : 'inactive'));
    }
  });
  assert.equal(abilities.canActivateManualAbility('slime-skin-transformation'), true);
  assert.equal(abilities.isManualAbilityActive('slime-skin-transformation'), false);
  assert.deepEqual(abilities.toggleManualAbility('slime-skin-transformation'), {
    changed: true, active: true, abilityId: 'slime-skin-transformation', skinId: 'skin_2'
  });
  assert.equal(abilities.isManualAbilityActive('slime-skin-transformation'), true);
  assert.equal(abilities.toggleManualAbility('slime-skin-transformation').active, false);
  assert.equal(abilities.isManualAbilityActive('slime-skin-transformation'), false);
  assert.deepEqual(skinChanges, ['skin_2', 'skin_01']);
  assert.deepEqual(savedStates, [['slime-skin-transformation'], []]);
  assert.deepEqual(transitionOrder, [
    'skin:skin_2', 'state:active',
    'skin:skin_01', 'state:inactive'
  ], 'a UI/save notification must observe the committed visual transition');
});

test('remover a carta Slime encerra a transformação e salva estado desativado', () => {
  let abilities;
  const skins = [];
  const savedStates = [];
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime'), card('wolf', 'wolf-maiden')],
    onChange: () => abilities?.reconcileEquipment()
  });
  equipment.equip('slime');
  abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => { skins.push(skinId); return { changed: true }; },
    onStateChange: ids => savedStates.push(ids)
  });
  assert.equal(abilities.toggleManualAbility('slime-skin-transformation').active, true);
  equipment.unequip(0);
  assert.equal(abilities.isManualAbilityActive('slime-skin-transformation'), false);
  assert.deepEqual(skins, ['skin_2', 'skin_01']);
  assert.deepEqual(savedStates, [['slime-skin-transformation'], []]);
});

test('transformação ativa é restaurada somente se a carta Slime continuar equipada', () => {
  const equipped = new WaifuEquipmentManager({ collection: [card('slime')], equippedIds: ['slime'] });
  const skins = [];
  const restored = new WaifuAbilitySystem({
    equipment: equipped,
    activeManualAbilityIds: ['slime-skin-transformation'],
    onSkinChange: ({ skinId }) => { skins.push(skinId); return { changed: true }; }
  });
  assert.deepEqual(restored.restoreManualAbilities(), {
    restored: ['slime-skin-transformation'], discarded: []
  });
  assert.deepEqual(skins, ['skin_2']);

  const notEquipped = new WaifuEquipmentManager({ collection: [card('slime')] });
  const discarded = new WaifuAbilitySystem({
    equipment: notEquipped,
    activeManualAbilityIds: ['slime-skin-transformation'],
    onSkinChange: ({ skinId }) => { skins.push(skinId); return { changed: true }; }
  });
  assert.deepEqual(discarded.restoreManualAbilities(), {
    restored: [], discarded: ['slime-skin-transformation']
  });
  assert.deepEqual(discarded.getActiveManualAbilityIds(), []);
});

test('mudança de coleção que invalida carta equipada também reconcilia transformação', () => {
  let abilities;
  const skins = [];
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime')],
    equippedIds: ['slime'],
    onChange: () => abilities?.reconcileEquipment()
  });
  abilities = new WaifuAbilitySystem({
    equipment,
    activeManualAbilityIds: ['slime-skin-transformation'],
    onSkinChange: ({ skinId }) => { skins.push(skinId); return { changed: true }; }
  });
  abilities.restoreManualAbilities();
  equipment.setCollection([]);
  assert.equal(abilities.isManualAbilityActive('slime-skin-transformation'), false);
  assert.deepEqual(skins, ['skin_2', 'skin_01']);
});
