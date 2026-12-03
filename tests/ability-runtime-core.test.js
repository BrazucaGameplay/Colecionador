import test from 'node:test';
import assert from 'node:assert/strict';
import CombatEventBus from '../src/systems/combat/CombatEventBus.js';
import EffectScheduler from '../src/systems/abilities/EffectScheduler.js';
import DamagePipeline from '../src/systems/abilities/DamagePipeline.js';
import StatusSystem from '../src/systems/abilities/StatusSystem.js';
import TargetingResolver from '../src/systems/abilities/TargetingResolver.js';
import EffectRegistry from '../src/systems/abilities/EffectRegistry.js';
import AbilityRuntime from '../src/systems/abilities/AbilityRuntime.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import { getWaifuDefinition } from '../src/data/waifus/catalog.js';
import CombatEventPipeline, { COMBAT_EVENTS } from '../src/systems/combat/CombatEventPipeline.js';

test('CombatEventBus remove todas as assinaturas pertencentes a uma instância', () => {
  const bus = new CombatEventBus();
  const calls = [];
  bus.on('damage', () => calls.push('a'), 'card-a');
  bus.on('kill', () => calls.push('a-kill'), 'card-a');
  bus.on('damage', () => calls.push('b'), 'card-b');
  assert.equal(bus.off('card-a'), 2);
  bus.emit('damage', {});
  bus.emit('kill', {});
  assert.deepEqual(calls, ['b']);
  bus.destroy();
});

test('DamagePipeline multiplica bônus percentuais de fontes distintas', () => {
  const status = { has: () => false, getStacks: () => 0 };
  const pipeline = new DamagePipeline({ status });
  pipeline.register('mark', { mode: 'percent', value: 12 });
  pipeline.register('inheritance', { mode: 'percent', value: 8 });
  assert.equal(pipeline.compute(100, {}), 120);
  pipeline.unregister('mark');
  assert.equal(pipeline.compute(100, {}), 108);
  pipeline.destroy();
});

test('StatusSystem aplica acúmulos, renova duração e remove por origem', () => {
  const scheduler = new EffectScheduler();
  const status = new StatusSystem({
    scheduler,
    definitions: { 'test-mark': { maxStacks: 3, stackRule: 'stack', durationMs: 1000 } }
  });
  const target = { alive: true };
  status.apply(target, 'test-mark', { now: 0, sourceId: 'card-a' });
  status.apply(target, 'test-mark', { now: 500, sourceId: 'card-a' });
  assert.equal(status.getStacks(target, 'test-mark'), 2);
  assert.equal(status.removeBySource('card-a'), 1);
  assert.equal(status.has(target, 'test-mark'), false);
  status.destroy();
  scheduler.destroy();
});

test('TargetingResolver reutiliza o buffer e filtra alvos mortos ou fora do raio', () => {
  const first = { id: 'inside', x: 3, y: 4, alive: true };
  const second = { id: 'outside', x: 20, y: 0, alive: true };
  const dead = { id: 'dead', x: 0, y: 0, alive: false };
  const resolver = new TargetingResolver({
    collectEntities: output => output.push(first, second, dead)
  });
  const caster = { x: 0, y: 0, alive: true };
  const result = resolver.resolve({ type: 'area-around-caster', radius: 5 }, caster);
  assert.deepEqual(result.map(entity => entity.id), ['inside']);
  assert.equal(resolver.resolve({ type: 'self' }, caster), result);
  assert.deepEqual(result, [caster]);
  resolver.destroy();
});

test('EffectRegistry executa efeitos registrados e rejeita tipos desconhecidos', () => {
  const registry = new EffectRegistry();
  let executed = 0;
  registry.register('test-effect', () => { executed++; return true; });
  assert.equal(registry.executeAll({}, [{ type: 'test-effect' }]), true);
  assert.equal(registry.execute({}, { type: 'missing' }), false);
  assert.equal(executed, 1);
  registry.destroy();
});

test('AbilityRuntime valida energia e mantém cooldown por instância', () => {
  const card = { instanceId: 'slime-1', waifuId: 'slime-maiden' };
  const equipment = new WaifuEquipmentManager({ collection: [card] });
  equipment.equip(card.instanceId);
  const target = { id: 'target', x: 1, y: 0, alive: true, hits: 0 };
  const caster = { alive: true };
  let currentEnergy = 15;
  const energy = {
    current: () => currentEnergy,
    spend: amount => { if (currentEnergy < amount) return false; currentEnergy -= amount; return true; },
    restore: amount => { currentEnergy += amount; }
  };
  const registry = new EffectRegistry();
  registry.register('hit', context => { context.target.hits++; return true; });
  const targeting = new TargetingResolver({ collectEntities: output => output.push(target) });
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: () => ({
      activeAbility: {
        id: 'test-shot', cost: { energy: 10 }, cooldownMs: 1000,
        targeting: { type: 'current-target' }, effects: [{ type: 'hit' }]
      }
    }),
    registry, targeting,
    services: { caster, energy }
  });

  assert.equal(runtime.activate(card.instanceId, target, 0).changed, true);
  assert.equal(currentEnergy, 5);
  assert.equal(runtime.activate(card.instanceId, target, 500).reason, 'cooldown');
  assert.equal(runtime.activate(card.instanceId, target, 1000).reason, 'insufficient-energy');
  assert.equal(target.hits, 1);

  runtime.destroy();
  registry.destroy();
  equipment.destroy();
});

test('AbilityRuntime ativa a habilidade declarada no catálogo e controla custo e recarga', () => {
  const card = { instanceId: 'slime-active-1', waifuId: 'slime-maiden', name: 'Slime' };
  const equipment = new WaifuEquipmentManager({ collection: [card] });
  equipment.equip(card.instanceId);
  const target = { id: 'slime-target', alive: true };
  const caster = { alive: true };
  let energyValue = 20;
  let launches = 0;
  let launchedDamage = 0;
  const registry = new EffectRegistry();
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: getWaifuDefinition,
    getIntimacyLevel: () => 16,
    registry,
    targeting: new TargetingResolver(),
    services: {
      caster,
      energy: {
        current: () => energyValue,
        spend: amount => { if (energyValue < amount) return false; energyValue -= amount; return true; },
        restore: amount => { energyValue += amount; }
      },
      sceneAbilityExecutor: context => {
        launches++;
        launchedDamage = context.ability.damage;
        return true;
      }
    }
  });

  const slot = runtime.getActiveAbilitySlots(0)[0];
  assert.equal(slot.name, 'Gosma Azul');
  assert.equal(slot.energyCost, 10);
  assert.equal(runtime.activate(card.instanceId, target, 0).changed, true);
  assert.equal(energyValue, 10);
  assert.equal(launchedDamage, 25);
  assert.equal(runtime.getActiveAbilitySlots(500)[0].remainingMs, 9500);
  assert.equal(runtime.activate(card.instanceId, target, 500).reason, 'cooldown');
  assert.equal(runtime.activate(card.instanceId, target, 10000).changed, true);
  assert.equal(energyValue, 0);
  assert.equal(runtime.activate(card.instanceId, target, 20000).reason, 'insufficient-energy');
  assert.equal(launches, 2);

  runtime.destroy();
  registry.destroy();
  equipment.destroy();
});

test('AbilityRuntime agrega passivas de atributo e escala pela intimidade', () => {
  const cards = [
    { instanceId: 'orca-1', waifuId: 'orca' },
    { instanceId: 'azrathia-1', waifuId: 'azrathia' },
    { instanceId: 'slime-1', waifuId: 'slime-maiden' }
  ];
  const equipment = new WaifuEquipmentManager({ collection: cards });
  for (const item of cards) equipment.equip(item.instanceId);
  let applied = null;
  const registry = new EffectRegistry();
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: getWaifuDefinition,
    getIntimacyLevel: instanceId => instanceId === 'azrathia-1' ? 3 : instanceId === 'slime-1' ? 2 : 1,
    registry,
    targeting: new TargetingResolver(),
    services: { caster: { alive: true }, stats: { set: modifiers => { applied = modifiers; } } }
  });

  assert.deepEqual(applied, {
    healthRegen: { flat: 1.5, percent: 0 },
    maxHealth: { flat: 365, percent: 0 },
    defense: { flat: 14.5, percent: 0 },
    attackSpeed: { flat: 0, percent: 17 }
  });

  runtime.destroy();
  registry.destroy();
  equipment.destroy();
});

test('AbilityRuntime aplica passivas de Hécathria pelo pipeline e pelo ciclo de status', () => {
  const card = { instanceId: 'hecathria-1', waifuId: 'hecathria' };
  const equipment = new WaifuEquipmentManager({ collection: [card] });
  equipment.equip(card.instanceId);

  const bus = new CombatEventPipeline();
  const scheduler = new EffectScheduler();
  const status = new StatusSystem({
    scheduler,
    definitions: {
      'hecathria-abyssal-inheritance': { durationMs: 6000, stackRule: 'stack', maxStacks: 5 },
      'hecathria-doom-mark': { durationMs: 4000 }
    }
  });
  const damage = new DamagePipeline({ status });
  const registry = new EffectRegistry();
  const caster = {
    alive: true, energy: 0,
    restoreEnergy(amount) { this.energy += amount; },
    spendEnergy(amount) { if (this.energy < amount) return false; this.energy -= amount; return true; }
  };
  const target = { id: 'marked-target', alive: true, statusEffects: new Map() };
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: getWaifuDefinition,
    registry,
    targeting: new TargetingResolver(),
    services: {
      caster, bus, status, damage, damagePipeline: damage,
      energy: {
        current: () => caster.energy,
        restore: amount => caster.restoreEnergy(amount),
        spend: amount => caster.spendEnergy(amount)
      }
    }
  });

  bus.applyDamage({
    source: { id: 'orc' }, target: caster, amount: 200,
    apply: amount => ({ applied: amount, dead: false })
  });
  assert.equal(caster.energy, 1, 'Pacto Infernal concede 1 de energia por golpe');

  status.apply(target, 'hecathria-doom-mark', {
    now: 0, durationMs: 4000, sourceId: 'decreto'
  });
  for (let index = 0; index < 5; index++) {
    bus.emit(COMBAT_EVENTS.ACTOR_KILLED, {
      source: caster, target: { alive: false }, now: index * 1000
    });
  }
  assert.equal(status.getStacks(caster, 'hecathria-abyssal-inheritance'), 5);

  let appliedDamage = 0;
  bus.applyDamage({
    source: caster, target, amount: 100,
    apply: amount => { appliedDamage = amount; return { applied: amount, dead: false }; }
  });
  assert.equal(appliedDamage, 106, 'Marca da Condenação e Herança Abissal somam 6 de dano fixo');

  scheduler.update(10000);
  assert.equal(status.getStacks(caster, 'hecathria-abyssal-inheritance'), 0);

  runtime.destroy();
  status.destroy();
  damage.destroy();
  registry.destroy();
  bus.destroy();
  equipment.destroy();
});
