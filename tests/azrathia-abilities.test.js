import test from 'node:test';
import assert from 'node:assert/strict';
import { getWaifuDefinition } from '../src/data/waifus/catalog.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import { aggregatePassiveAbilities } from '../src/systems/abilities/PassiveModifierAggregator.js';
import AbilityRuntime from '../src/systems/abilities/AbilityRuntime.js';
import EffectRegistry from '../src/systems/abilities/EffectRegistry.js';
import TargetingResolver from '../src/systems/abilities/TargetingResolver.js';
import Monster from '../src/entities/Monster.js';

test('Azrathia concede uma ativa e exatamente três passivas inspiradas no Sentinela Caído', () => {
  const definition = getWaifuDefinition('azrathia');
  assert.equal(definition.activeAbility.id, 'azrathia-seismic-rupture');
  assert.equal(definition.activeAbility.kind, 'area-stun');
  assert.equal(definition.activeAbility.damage, 28);
  assert.equal(definition.activeAbility.radius, 225);
  assert.equal(definition.activeAbility.stunMs, 1500);
  assert.equal(definition.activeAbility.energyCost, 25);
  assert.equal(definition.passiveAbilities.length, 3);
  assert.deepEqual(definition.passiveAbilities.map(passive => passive.name), [
    'Couraça do Sentinela', 'Fúria Ancestral', 'Resistência Colossal'
  ]);
});

test('passivas de Azrathia aplicam defesa, velocidade de ataque e vida máxima somente equipada', () => {
  const card = { instanceId: 'azrathia-1', waifuId: 'azrathia', quality: 'D', name: 'Azrathia' };
  const equipment = new WaifuEquipmentManager({ collection: [card] });
  assert.deepEqual(aggregatePassiveAbilities([], getWaifuDefinition), {});
  equipment.equip(card.instanceId);
  assert.deepEqual(aggregatePassiveAbilities(equipment.getEquipped(), getWaifuDefinition), {
    defense: { flat: 8, percent: 0 },
    attackSpeed: { flat: 0, percent: 15 },
    maxHealth: { flat: 100, percent: 0 }
  });
});

test('Ruptura Sísmica aparece no slot equipado e respeita o contrato do AbilityRuntime', () => {
  const card = { instanceId: 'azrathia-2', waifuId: 'azrathia', quality: 'A', name: 'Azrathia' };
  const equipment = new WaifuEquipmentManager({ collection: [card] });
  equipment.equip(card.instanceId);
  const launched = [];
  let energy = 50;
  const registry = new EffectRegistry();
  const target = { id: 'sentinela-caido', x: 20, y: 0, alive: true };
  const caster = { alive: true, x: 0, y: 0 };
  registry.register('azrathia-rupture', context => { launched.push(context); return true; });
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: getWaifuDefinition,
    registry,
    targeting: new TargetingResolver({ collectEntities: output => output.push(target) }),
    services: {
      caster,
      energy: {
        current: () => energy,
        spend: amount => { if (energy < amount) return false; energy -= amount; return true; },
        restore: amount => { energy += amount; }
      },
      sceneAbilityExecutor: context => { launched.push(context); return true; }
    }
  });
  const slot = runtime.getActiveAbilitySlots(0)[0];
  assert.equal(slot.name, 'Ruptura Sísmica');
  assert.equal(slot.icon, 'assets/ui/abilities/azrathia-seismic-impact.webp');
  assert.equal(slot.energyCost, 25);
  assert.equal(runtime.activate(card.instanceId, target, 0).changed, true);
  assert.equal(launched[0].ability.kind, 'area-stun');
  assert.equal(energy, 25);
  assert.equal(runtime.activate(card.instanceId, target, 1000).reason, 'cooldown');
  runtime.destroy();
  registry.destroy();
  equipment.destroy();
});

test('atordoamento impede movimento e termina no prazo configurado', () => {
  const monster = new Monster({
    id: 'sentinela-caido-test', speciesId: 'sentinela-caido', x: 0, y: 0,
    definition: { id: 'sentinela-caido', category: 'boss', stats: { maxHealth: 400 } },
    spawnZoneId: 'test-zone'
  });
  monster.setMoving(true);
  assert.equal(monster.applyStun(1000, 1500), true);
  assert.equal(monster.moving, false);
  assert.equal(monster.isStunned(2499), true);
  assert.equal(monster.isStunned(2500), false);
  monster.restore();
  assert.equal(monster.isStunned(3000), false);
});
