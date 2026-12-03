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
  assert.ok(Math.abs(pipeline.compute(100, {}) - 120.96) < 1e-9);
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
