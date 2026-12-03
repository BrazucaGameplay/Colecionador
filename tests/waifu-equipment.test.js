import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../src/systems/waifus/WaifuAbilitySystem.js';
import AbilityRuntime from '../src/systems/abilities/AbilityRuntime.js';
import EffectRegistry from '../src/systems/abilities/EffectRegistry.js';
import TargetingResolver from '../src/systems/abilities/TargetingResolver.js';
import { getWaifuDefinition } from '../src/data/waifus/catalog.js';
import SkinManager from '../src/rendering/characters/SkinManager.js';
import { DEFAULT_CHARACTER_SKIN } from '../src/data/characters/CharacterSkinCatalog.js';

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

function createAbilityHarness(equipment, { energy = 20, alive = true, onLaunch = () => true } = {}) {
  let currentEnergy = energy;
  const caster = { alive };
  const registry = new EffectRegistry();
  registry.register('blue-slime-projectile', context => onLaunch(context));
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: getWaifuDefinition,
    registry,
    targeting: new TargetingResolver(),
    services: {
      caster,
      energy: {
        current: () => currentEnergy,
        spend: amount => { if (currentEnergy < amount) return false; currentEnergy -= amount; return true; },
        restore: amount => { currentEnergy += amount; }
      },
    }
  });
  return {
    runtime, registry, caster,
    get energy() { return currentEnergy; },
    set energy(value) { currentEnergy = value; },
    destroy() { runtime.destroy(); registry.destroy(); equipment.destroy(); }
  };
}

test('habilidade da carta exige acionamento manual e respeita cooldown individual', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a')] });
  equipment.equip('a');
  const launches = [];
  const harness = createAbilityHarness(equipment, { onLaunch: context => { launches.push(context); return true; } });
  const target = { id: 'slime-1', alive: true };
  const slots = harness.runtime.getActiveAbilitySlots(0);
  assert.equal(slots[0].name, 'Gosma Azul');
  assert.equal(slots.length, 3);
  assert.equal(slots[1], null);
  assert.equal(launches.length, 0, 'a habilidade não dispara sozinha');
  const cast = harness.runtime.activate('a', target, 0);
  assert.equal(cast.changed, true);
  assert.equal(launches[0].ability.id, 'blue-slime-projectile');
  assert.equal(launches[0].ability.damage, 10);
  assert.equal(launches[0].ability.cooldownMs, 10000);
  assert.equal(launches[0].ability.energyCost, 10);
  assert.equal(harness.runtime.getActiveAbilitySlots(9999)[0].remainingMs, 1);
  assert.equal(harness.runtime.activate('a', target, 9999).reason, 'cooldown');
  assert.equal(harness.runtime.activate('a', target, 10000).changed, true);
  assert.equal(launches.length, 2);
  harness.destroy();
});

test('habilidade só inicia recarga depois de executar e valida energia antes do efeito', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a')] });
  equipment.equip('a');
  let shots = 0;
  const harness = createAbilityHarness(equipment, { energy: 5, onLaunch: () => { shots++; return true; } });
  const target = { id: 'slime-1', alive: true };
  assert.equal(harness.runtime.activate('a', target, 0).reason, 'insufficient-energy');
  assert.equal(harness.energy, 5);
  assert.equal(shots, 0);
  harness.energy = 20;
  assert.equal(harness.runtime.activate('a', target, 100).changed, true);
  assert.equal(harness.energy, 10);
  assert.equal(shots, 1);
  assert.equal(harness.runtime.activate('a', target, 9999).reason, 'cooldown');
  assert.equal(harness.energy, 10);
  assert.equal(harness.runtime.activate('a', target, 10100).changed, true);
  assert.equal(harness.energy, 0);
  assert.equal(shots, 2);
  harness.destroy();
});

test('habilidade exige carta equipada, protagonista ativo e alvo válido', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('a')] });
  let shots = 0;
  const harness = createAbilityHarness(equipment, { onLaunch: () => { shots++; return true; } });
  assert.equal(harness.runtime.activate('a', { id: 'dead', alive: false }, 0).reason, 'not-equipped');
  equipment.equip('a');
  harness.runtime.reconcileEquipment();
  assert.equal(harness.runtime.activate('a', { id: 'dead', alive: false }, 0).reason, 'no-target');
  harness.caster.alive = false;
  assert.equal(harness.runtime.activate('a', { id: 'live', alive: true }, 0).reason, 'unavailable');
  harness.caster.alive = true;
  assert.equal(harness.runtime.activate('a', { id: 'live', alive: true }, 0).changed, true);
  assert.equal(shots, 1);
  harness.destroy();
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



function createSkinHarness({ loaded = ['skin_01', 'skin_2'], rejected = [] } = {}) {
  const loadedSkins = new Set(loaded);
  const rejectedSkins = new Set(rejected);
  const renderer = {
    selectedSkin: DEFAULT_CHARACTER_SKIN,
    setSkin(skinId) {
      if (rejectedSkins.has(skinId)) return { changed: false, reason: 'renderer-rejected' };
      this.selectedSkin = skinId;
      return { changed: true, skinId };
    }
  };
  const manager = new SkinManager({
    assetValidator: id => loadedSkins.has(id),
    onChange: ({ selectedSkin }) => renderer.setSkin(selectedSkin)
  });
  return { manager, renderer, loadedSkins, rejectedSkins };
}

test('transformação manual deriva a aparência do estado e alterna sem cooldown', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')] });
  equipment.equip('slime');
  const skins = createSkinHarness();
  const savedStates = [];
  const abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId),
    onStateChange: ids => savedStates.push(ids)
  });

  assert.equal(abilities.getDesiredSkin(), DEFAULT_CHARACTER_SKIN);
  assert.equal(abilities.canActivateSkin('slime-skin-transformation'), true);
  assert.deepEqual(abilities.toggleSkin('slime-skin-transformation'), {
    changed: true, active: true, skinId: 'slime-skin-transformation', appliedSkinId: 'skin_2'
  });
  assert.equal(abilities.getDesiredSkin(), 'skin_2');
  assert.equal(skins.manager.getSelectedSkin(), 'skin_2');
  assert.equal(abilities.toggleSkin('slime-skin-transformation').active, false);
  assert.equal(abilities.getDesiredSkin(), DEFAULT_CHARACTER_SKIN);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
  assert.deepEqual(savedStates, [['slime-skin-transformation'], []]);
});

test('falha ao aplicar Skin 2 não ativa a habilidade nem persiste estado divergente', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')] });
  equipment.equip('slime');
  const skins = createSkinHarness({ rejected: ['skin_2'] });
  const savedStates = [];
  const abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId),
    onStateChange: ids => savedStates.push(ids)
  });

  const result = abilities.toggleSkin('slime-skin-transformation');
  assert.equal(result.changed, false);
  assert.equal(result.reason, 'renderer-rejected');
  assert.equal(abilities.isSkinActive('slime-skin-transformation'), false);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
  assert.deepEqual(savedStates, []);
});

test('falha ao restaurar asset preserva o save e permite sincronizar depois do carregamento', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')], equippedIds: ['slime'] });
  const skins = createSkinHarness({ loaded: ['skin_01'] });
  const savedStates = [];
  const abilities = new WaifuAbilitySystem({
    equipment,
    activeSkinIds: ['slime-skin-transformation'],
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId),
    onStateChange: ids => savedStates.push(ids)
  });

  assert.deepEqual(abilities.restoreSkins(), {
    restored: [], discarded: [], pending: ['slime-skin-transformation'], reason: 'skin-not-ready'
  });
  assert.deepEqual(abilities.getActiveSkinIds(), ['slime-skin-transformation']);
  assert.deepEqual(savedStates, []);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);

  skins.loadedSkins.add('skin_2');
  assert.deepEqual(abilities.restoreSkins(), {
    restored: ['slime-skin-transformation'], discarded: [], pending: []
  });
  assert.equal(skins.manager.getSelectedSkin(), 'skin_2');
});

test('reconciliação não confirma remoção da habilidade se Skin 1 for recusada', () => {
  let abilities;
  let reconciliation;
  const skins = createSkinHarness();
  const savedStates = [];
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime')],
    equippedIds: ['slime'],
    onChange: () => { reconciliation = abilities?.reconcileEquipment(); }
  });
  abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId),
    onStateChange: ids => savedStates.push(ids)
  });
  abilities.toggleSkin('slime-skin-transformation');
  skins.rejectedSkins.add(DEFAULT_CHARACTER_SKIN);

  equipment.unequip(0);
  assert.equal(reconciliation.synchronized, false);
  assert.equal(abilities.isSkinActive('slime-skin-transformation'), true);
  assert.equal(skins.manager.getSelectedSkin(), 'skin_2');
  assert.deepEqual(savedStates, [['slime-skin-transformation']]);

  skins.rejectedSkins.delete(DEFAULT_CHARACTER_SKIN);
  const retried = abilities.retryPendingAppearanceSync(1000);
  assert.equal(retried.synchronized, true);
  assert.equal(retried.changed, true);
  assert.equal(abilities.isSkinActive('slime-skin-transformation'), false);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
  assert.deepEqual(savedStates, [['slime-skin-transformation'], []]);
});

test('restauração descarta habilidade somente quando a carta não está equipada', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')] });
  const skins = createSkinHarness();
  const abilities = new WaifuAbilitySystem({
    equipment,
    activeSkinIds: ['slime-skin-transformation'],
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId)
  });

  assert.deepEqual(abilities.restoreSkins(), {
    restored: [], discarded: ['slime-skin-transformation'], pending: []
  });
  assert.deepEqual(abilities.getActiveSkinIds(), []);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
});

test('habilidade manual não pode alternar quando o protagonista está morto', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')] });
  equipment.equip('slime');
  const skins = createSkinHarness();
  const abilities = new WaifuAbilitySystem({
    equipment,
    canToggle: () => false,
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId)
  });

  assert.equal(abilities.canToggleSkin('slime-skin-transformation'), false);
  assert.deepEqual(abilities.toggleSkin('slime-skin-transformation'), {
    changed: false, active: false, reason: 'player-unavailable'
  });
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
});

test('exceção do renderer é convertida em falha controlada sem escapar para a UI', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime')] });
  equipment.equip('slime');
  const manager = new SkinManager({
    assetValidator: () => true,
    onChange: () => { throw new Error('renderer failure'); }
  });
  const abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => manager.selectSkin(skinId)
  });

  const result = abilities.toggleSkin('slime-skin-transformation');
  assert.equal(result.changed, false);
  assert.equal(result.reason, 'renderer-error');
  assert.equal(abilities.isSkinActive('slime-skin-transformation'), false);
  assert.equal(manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
});

test('remover a carta Slime encerra a transformação e salva estado desativado', () => {
  let abilities;
  const skins = createSkinHarness();
  const savedStates = [];
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime'), card('wolf', 'wolf-maiden')],
    onChange: () => abilities?.reconcileEquipment()
  });
  equipment.equip('slime');
  abilities = new WaifuAbilitySystem({
    equipment,
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId),
    onStateChange: ids => savedStates.push(ids)
  });
  abilities.toggleSkin('slime-skin-transformation');
  equipment.unequip(0);
  assert.equal(abilities.isSkinActive('slime-skin-transformation'), false);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
  assert.deepEqual(savedStates, [['slime-skin-transformation'], []]);
});

test('mudança de coleção que invalida carta equipada também reconcilia transformação', () => {
  let abilities;
  const skins = createSkinHarness();
  const equipment = new WaifuEquipmentManager({
    collection: [card('slime')],
    equippedIds: ['slime'],
    onChange: () => abilities?.reconcileEquipment()
  });
  abilities = new WaifuAbilitySystem({
    equipment,
    activeSkinIds: ['slime-skin-transformation'],
    onSkinChange: ({ skinId }) => skins.manager.selectSkin(skinId)
  });
  abilities.restoreSkins();
  equipment.setCollection([]);
  assert.equal(abilities.isSkinActive('slime-skin-transformation'), false);
  assert.equal(skins.manager.getSelectedSkin(), DEFAULT_CHARACTER_SKIN);
});


test('só permite equipar instâncias elegíveis e remove equipamento quando deixam a Casa', () => {
  const housed = new Set(['a']);
  const equipment = new WaifuEquipmentManager({
    collection: [card('a'), card('b', 'wolf-maiden')],
    isEligible: instanceId => housed.has(instanceId)
  });
  assert.equal(equipment.equip('b').reason, 'not-eligible');
  assert.equal(equipment.equip('a').changed, true);
  housed.delete('a');
  assert.equal(equipment.reconcile(), true);
  assert.deepEqual(equipment.toSaveData(), []);
});
