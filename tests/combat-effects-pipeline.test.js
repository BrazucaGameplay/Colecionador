import test from 'node:test';
import assert from 'node:assert/strict';
import CombatEventBus from '../src/systems/combat/CombatEventBus.js';
import CombatEventPipeline, { COMBAT_EVENTS } from '../src/systems/combat/CombatEventPipeline.js';
import EffectScheduler from '../src/systems/abilities/EffectScheduler.js';
import EffectRuntime from '../src/systems/abilities/EffectRuntime.js';
import CombatResolver from '../src/systems/combat/CombatResolver.js';

test('CombatEventBus permite cancelar inscrição e encerra listeners', () => {
  const bus = new CombatEventBus();
  let calls = 0;
  const off = bus.on('hit', () => calls++);
  bus.emit('hit', {});
  off();
  bus.emit('hit', {});
  assert.equal(calls, 1);
  bus.destroy();
  assert.equal(bus.destroyed, true);
});

test('pipeline publica dano aplicado e morte em ordem, preservando o resultado do domínio', () => {
  const pipeline = new CombatEventPipeline();
  const target = { alive: true };
  const events = [];
  pipeline.on(COMBAT_EVENTS.BEFORE_DAMAGE, event => { event.amount += 2; });
  pipeline.on(COMBAT_EVENTS.DAMAGE_APPLIED, event => events.push(['damage', event.applied]));
  pipeline.on(COMBAT_EVENTS.ACTOR_KILLED, () => events.push(['death']));
  const result = pipeline.applyDamage({
    target, amount: 3, now: 10,
    apply: amount => { target.alive = false; return { applied: amount, dead: true }; }
  });
  assert.deepEqual(result, { applied: 5, dead: true });
  assert.deepEqual(events, [['damage', 5], ['death']]);
});

test('pipeline permite cancelar dano antes de alterar o alvo', () => {
  const pipeline = new CombatEventPipeline();
  const target = { alive: true };
  pipeline.on(COMBAT_EVENTS.BEFORE_DAMAGE, event => { event.cancelled = true; });
  let applied = false;
  const result = pipeline.applyDamage({ target, amount: 10, apply: () => { applied = true; } });
  assert.equal(result.cancelled, true);
  assert.equal(applied, false);
});

test('EffectScheduler processa ticks perdidos e expira uma única vez', () => {
  const scheduler = new EffectScheduler();
  const ticks = [];
  const expired = [];
  scheduler.schedule({
    now: 0, durationMs: 100, intervalMs: 20,
    onTick: (_effect, count, now) => ticks.push([count, now]),
    onExpire: (_effect, reason) => expired.push(reason)
  });
  scheduler.update(65);
  scheduler.update(100);
  scheduler.update(120);
  assert.deepEqual(ticks, [[3, 65], [2, 100]]);
  assert.deepEqual(expired, ['expired']);
  scheduler.destroy();
});

test('EffectRuntime mantém status por entidade e limita acúmulos', () => {
  const pipeline = new CombatEventPipeline();
  const scheduler = new EffectScheduler();
  const runtime = new EffectRuntime({ pipeline, scheduler });
  const target = { alive: true, applyStun(now, durationMs) { this.stunnedUntil = now + durationMs; } };
  const status = runtime.applyStatus(target, { id: 'stun', durationMs: 50, now: 0 });
  assert.equal(target.stunnedUntil, 50);
  assert.equal(target.statusEffects.get('stun'), status);
  assert.equal(runtime.addStack(target, 'ruin', 3, 4), 3);
  assert.equal(runtime.addStack(target, 'ruin', 3, 4), 4);
  scheduler.update(50);
  assert.equal(target.statusEffects.has('stun'), false);
  runtime.destroy();
  scheduler.destroy();
  pipeline.destroy();
});

test('CombatResolver publica o dano recebido pelo jogador no pipeline', () => {
  const pipeline = new CombatEventPipeline();
  const player = {
    alive: true, x: 0, y: 0, health: 100,
    isStunned: () => false,
    markCombat() {},
    takeDamage(amount, _now, _penetration) {
      this.health -= amount;
      return { applied: amount, health: this.health, dead: this.health <= 0 };
    }
  };
  const monster = {
    id: 'attacker', alive: true, x: 1, y: 0, stats: { attack: 7, penetration: 0 },
    nextMonsterAttackAt: 0, markCombat() {}, setFacing() {}
  };
  let applied = 0;
  pipeline.on(COMBAT_EVENTS.DAMAGE_APPLIED, event => { applied = event.applied; });
  const resolver = new CombatResolver({
    player, getTargets: () => [], getAttackers: () => [{ entity: monster, mode: 'combat' }],
    eventPipeline: pipeline
  });
  resolver.update(100);
  assert.equal(applied, 7);
  assert.equal(player.health, 93);
  resolver.destroy();
  pipeline.destroy();
});

test('EffectRuntime restaura vida sem ultrapassar o máximo', () => {
  const runtime = new EffectRuntime({});
  const player = {
    alive: true, health: 90, maxHealth: 100,
    restoreHealth(amount) { this.health = Math.min(this.maxHealth, this.health + amount); }
  };
  assert.equal(runtime.restoreHealth(player, 25), 10);
  assert.equal(player.health, 100);
  runtime.destroy();
});


test('EffectRuntime preserva a maior duração em atordoamentos sobrepostos', () => {
  const pipeline = new CombatEventPipeline();
  const scheduler = new EffectScheduler();
  const runtime = new EffectRuntime({ pipeline, scheduler });
  const target = {
    alive: true, stunnedUntil: 0,
    applyStun(now, durationMs) { this.stunnedUntil = Math.max(this.stunnedUntil, now + durationMs); }
  };
  runtime.applyStatus(target, { id: 'stun', durationMs: 3000, now: 0 });
  const refreshed = runtime.applyStatus(target, { id: 'stun', durationMs: 1000, now: 1000 });
  assert.equal(refreshed.endsAt, 3000);
  scheduler.update(2000);
  assert.equal(target.statusEffects.get('stun'), refreshed);
  assert.equal(target.stunnedUntil, 3000);
  scheduler.update(3000);
  assert.equal(target.statusEffects.has('stun'), false);
  runtime.destroy(); scheduler.destroy(); pipeline.destroy();
});

test('EffectRuntime centraliza atordoamento e efeitos periódicos no scheduler', () => {
  const pipeline = new CombatEventPipeline();
  const scheduler = new EffectScheduler();
  const runtime = new EffectRuntime({ pipeline, scheduler });
  const target = {
    alive: true, health: 10, stunnedUntil: 0,
    applyStun(now, durationMs) { this.stunnedUntil = Math.max(this.stunnedUntil, now + durationMs); },
    restoreHealth(amount) { this.health += amount; }
  };
  const events = [];
  pipeline.on(COMBAT_EVENTS.EFFECT_STARTED, event => events.push(['start', event.effect.id]));
  pipeline.on(COMBAT_EVENTS.EFFECT_ENDED, event => events.push(['end', event.effect.id]));
  runtime.applyStatus(target, { id: 'stun', durationMs: 100, now: 0 });
  runtime.applyPeriodic({
    target, id: 'regen', durationMs: 200, intervalMs: 100, now: 0,
    onTick: (actor, count) => runtime.restoreHealth(actor, count * 5)
  });
  scheduler.update(100);
  scheduler.update(200);
  assert.equal(target.stunnedUntil, 100);
  assert.equal(target.health, 20);
  assert.deepEqual(events, [['start', 'stun'], ['start', 'regen'], ['end', 'stun'], ['end', 'regen']]);
  runtime.destroy(); scheduler.destroy(); pipeline.destroy();
});
