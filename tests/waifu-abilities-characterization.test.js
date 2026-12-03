import test from 'node:test';
import assert from 'node:assert/strict';
import { WAIFU_CATALOG, getWaifuDefinition } from '../src/data/waifus/catalog.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../src/systems/waifus/WaifuAbilitySystem.js';
import { aggregatePassiveAbilities } from '../src/systems/abilities/PassiveModifierAggregator.js';
import EffectScheduler from '../src/systems/abilities/EffectScheduler.js';
import EffectRuntime from '../src/systems/abilities/EffectRuntime.js';
import CombatEventPipeline, { COMBAT_EVENTS } from '../src/systems/combat/CombatEventPipeline.js';

const card = (waifuId, instanceId = waifuId) => ({
  waifuId, instanceId, name: getWaifuDefinition(waifuId).name
});

test('as quatro cartas mantêm os parâmetros atuais das habilidades ativas', () => {
  const expected = {
    hecathria: ['area-damage-over-time', 10000, 30],
    orca: ['heal-over-time', 15000, 0],
    azrathia: ['area-stun', 12000, 25],
    'slime-maiden': ['projectile', 10000, 10]
  };

  assert.equal(WAIFU_CATALOG.length, 4);
  for (const [waifuId, [kind, cooldownMs, energyCost]] of Object.entries(expected)) {
    const ability = getWaifuDefinition(waifuId).activeAbility;
    assert.equal(ability.kind, kind);
    assert.equal(ability.cooldownMs, cooldownMs);
    if (waifuId === 'hecathria') {
      assert.equal(ability.damagePerTick, 3);
      assert.equal(ability.durationMs, 8000);
      assert.equal(ability.tickIntervalMs, 1000);
      assert.equal(ability.targeting.type, 'area-around-caster');
      assert.equal(ability.effects[0].type, 'damage-over-time');
    }
    assert.equal(ability.energyCost, energyCost);
  }
});

test('escalonamento atual das habilidades ativas usa o nível de intimidade da instância', () => {
  const equipment = new WaifuEquipmentManager({
    collection: [card('azrathia', 'azrathia-1'), card('slime-maiden', 'slime-1')]
  });
  equipment.equip('azrathia-1');
  equipment.equip('slime-1');
  const abilities = new WaifuAbilitySystem({
    equipment,
    getIntimacyLevel: instanceId => instanceId === 'azrathia-1' ? 4 : 3
  });

  assert.equal(abilities.buildActiveAbility(card('azrathia', 'azrathia-1')).damage, 34);
  assert.equal(abilities.buildActiveAbility(card('slime-maiden', 'slime-1')).damage, 12);
  abilities.destroy();
  equipment.destroy();
});

test('passivas de atributo atuais agregam os valores e incrementos conhecidos', () => {
  const cards = [card('orca', 'orca-1'), card('azrathia', 'azrathia-1'), card('slime-maiden', 'slime-1')];
  const result = aggregatePassiveAbilities(cards, getWaifuDefinition, id => id === 'azrathia-1' ? 3 : id === 'slime-1' ? 2 : 1);

  assert.deepEqual(result, {
    healthRegen: { flat: 1.5, percent: 0 },
    maxHealth: { flat: 365, percent: 0 },
    defense: { flat: 14.5, percent: 0 },
    attackSpeed: { flat: 0, percent: 17 }
  });
});

test('ativação mantém recarga por instância e não inicia recarga quando o executor rejeita', () => {
  const equipment = new WaifuEquipmentManager({ collection: [card('slime-maiden', 'slime-1')] });
  equipment.equip('slime-1');
  const attempts = [];
  let accepted = false;
  const abilities = new WaifuAbilitySystem({
    equipment,
    onProjectile: payload => { attempts.push(payload); return accepted; }
  });
  const target = { id: 'slime-target', alive: true };

  assert.equal(abilities.activateAbility('slime-1', target, 100).reason, 'activation-rejected');
  accepted = true;
  assert.equal(abilities.activateAbility('slime-1', target, 100).changed, true);
  assert.equal(abilities.activateAbility('slime-1', target, 200).reason, 'cooldown');
  assert.equal(attempts.length, 2);
  assert.equal(abilities.activateAbility('missing', target, 20000).reason, 'not-equipped');

  abilities.destroy();
  equipment.destroy();
});

test('status temporário expira pelo relógio da simulação e executa onExpire uma vez', () => {
  const scheduler = new EffectScheduler();
  const runtime = new EffectRuntime({ scheduler });
  const entity = { alive: true, statusEffects: new Map() };
  const expirations = [];
  const status = runtime.applyStatus(entity, {
    id: 'characterization-status',
    durationMs: 1000,
    now: 250,
    onExpire: (_entity, expired, reason) => expirations.push([expired.id, reason])
  });

  assert.equal(entity.statusEffects.get(status.id), status);
  scheduler.update(1249);
  assert.equal(entity.statusEffects.has(status.id), true);
  scheduler.update(1250);
  assert.equal(entity.statusEffects.has(status.id), false);
  assert.deepEqual(expirations, [['characterization-status', 'expired']]);

  runtime.destroy();
  scheduler.destroy();
});

test('efeito periódico aplica os ticks previstos e termina no prazo', () => {
  const scheduler = new EffectScheduler();
  const runtime = new EffectRuntime({ scheduler });
  const target = { alive: true, health: 0, restoreHealth(amount) { this.health += amount; } };
  let expired = 0;

  runtime.applyPeriodic({
    target, id: 'characterization-periodic', now: 0,
    durationMs: 3000, intervalMs: 1000,
    onTick: (entity, elapsedTicks) => entity.restoreHealth(10 * elapsedTicks),
    onExpire: () => { expired++; }
  });

  scheduler.update(1000);
  scheduler.update(2000);
  scheduler.update(3000);
  assert.equal(target.health, 30);
  assert.equal(expired, 1);

  runtime.destroy();
  scheduler.destroy();
});

test('pipeline despacha modificadores antes do dano aplicado e da eliminação', () => {
  const pipeline = new CombatEventPipeline();
  const order = [];
  const target = { alive: true };
  pipeline.on(COMBAT_EVENTS.BEFORE_DAMAGE, event => {
    order.push('before');
    event.amount *= 2;
  });
  pipeline.on(COMBAT_EVENTS.DAMAGE_APPLIED, event => order.push(['applied', event.applied]));
  pipeline.on(COMBAT_EVENTS.ACTOR_KILLED, () => order.push('killed'));

  const result = pipeline.applyDamage({
    source: { id: 'player' }, target, amount: 10, now: 500,
    apply: amount => ({ applied: amount, dead: true })
  });

  assert.equal(result.applied, 20);
  assert.deepEqual(order, ['before', ['applied', 20], 'killed']);
  pipeline.destroy();
});
