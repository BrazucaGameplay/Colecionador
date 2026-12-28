import test from 'node:test';
import assert from 'node:assert/strict';
import { WAIFU_CATALOG, getWaifuDefinition } from '../src/data/waifus/catalog.js';
import { aggregatePassiveAbilities } from '../src/systems/abilities/PassiveModifierAggregator.js';
import EffectScheduler from '../src/systems/abilities/EffectScheduler.js';
import EffectRuntime from '../src/systems/abilities/EffectRuntime.js';
import CombatEventPipeline, { COMBAT_EVENTS } from '../src/systems/combat/CombatEventPipeline.js';

const card = (waifuId, instanceId = waifuId) => ({ waifuId, instanceId, name: getWaifuDefinition(waifuId).name });

test('as oito cartas mantêm os parâmetros atuais das habilidades ativas', () => {
  const expected = {
    hecathria: ['area-damage-over-time', 10000, 30],
    orca: ['heal-over-time', 15000, 15],
    azrathia: ['area-stun', 12000, 25],
    'slime-maiden': ['projectile', 10000, 10],
    globina: ['projectile', 12000, 12],
    yuki: ['single-target-control', 10000, 12],
    diana: ['single-target-damage', 10000, 10],
    thea: ['single-target-damage', 12000, 18]
  };

  assert.equal(WAIFU_CATALOG.length, 8);
  for (const [waifuId, [kind, cooldownMs, energyCost]] of Object.entries(expected)) {
    const ability = getWaifuDefinition(waifuId).activeAbility;
    assert.equal(ability.kind, kind, waifuId);
    assert.equal(ability.cooldownMs, cooldownMs, waifuId);
    assert.equal(ability.energyCost, energyCost, waifuId);
    assert.equal(ability.cost.energy, energyCost, waifuId);
  }

  const yuki = getWaifuDefinition('yuki').activeAbility;
  assert.equal(yuki.effects[0].type, 'damage');
  assert.equal(yuki.effects[1].status, 'yuki-frost-slow');
  assert.equal(yuki.effects[1].durationMs, 2000);

  const diana = getWaifuDefinition('diana').activeAbility;
  assert.equal(diana.damage, 20);
  assert.equal(diana.effects[0].value, 20);

  const theaDefinition = getWaifuDefinition('thea');
  const thea = theaDefinition.activeAbility;
  assert.equal(theaDefinition.passiveAbilities[0].modifiers[0].value, -30);
  assert.deepEqual(theaDefinition.passiveAbilities[0].modifiers[0].condition.sourceSpeciesIds, ['lobo-invernal', 'ice-golem', 'gigante-de-gelo-anciao', 'northern-gothic-war-chieftain']);
  assert.equal(thea.damage, 24);
  assert.equal(thea.castMs, 800);
  assert.equal(thea.effects[0].type, 'thea-ice-pillar');

  const globina = getWaifuDefinition('globina').activeAbility;
  assert.equal(globina.poisonDamagePerTick, 2);
  assert.equal(globina.poisonIntervalMs, 1000);
  assert.equal(globina.poisonDurationMs, 3000);

  const azrathia = getWaifuDefinition('azrathia').activeAbility;
  assert.equal(azrathia.damage, 28);
  assert.equal(azrathia.intimacyDamagePerLevel, 2);
  assert.equal(azrathia.stunMs, 1500);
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
