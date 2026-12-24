import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import AbilityRuntime from '../src/systems/abilities/AbilityRuntime.js';
import EffectRegistry from '../src/systems/abilities/EffectRegistry.js';
import TargetingResolver from '../src/systems/abilities/TargetingResolver.js';
import { getWaifuDefinition } from '../src/data/waifus/catalog.js';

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
