import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import MovementIntentResolver from '../src/systems/gameplay/MovementIntentResolver.js';
import NavigationService from '../src/systems/movement/NavigationService.js';
import MovementEngine from '../src/systems/movement/MovementEngine.js';
import CombatDirector from '../src/systems/combat/CombatDirector.js';
import CombatResolver from '../src/systems/combat/CombatResolver.js';

function setup() {
  const player = new Player({ x: 0, y: 0, speed: 100 });
  const world = {
    width: 1000, height: 1000,
    findNearestWalkablePoint: (x, y) => ({ x, y }),
    findPath: (_x, _y, x, y) => [{ x, y }],
    isAreaWalkable: () => true
  };
  const intents = new MovementIntentResolver();
  const movement = new MovementEngine({ navigation: new NavigationService(world), intents });
  movement.registerActor(player, { id: 'player', radius: 10 });
  const target = { id: 'slime-1', x: 300, y: 0, alive: true };
  const attacks = [];
  const director = new CombatDirector({ player, movement, intents, getTargets: () => [target] });
  const resolver = new CombatResolver({ player, getTargets: () => [target], getAttackers: () => [], onPlayerAttack: (...args) => attacks.push(args) });
  return { player, movement, intents, target, attacks, director, resolver };
}

test('diretor emite intenção de perseguição e o motor calcula uma rota', () => {
  const f = setup();
  f.director.update(0);
  f.resolver.setTarget(f.director.targetId);
  f.movement.update(16.67);
  assert.equal(f.intents.resolve('player')?.kind, 'pursuit');
  assert.ok(f.movement.states.get('player').route.length > 0);
  assert.ok(f.player.x > 0);
  assert.equal(f.attacks.length, 0);
});

test('ataque ocorre no alcance e respeita cooldown lógico', () => {
  const f = setup();
  f.target.x = 100;
  f.director.update(0);
  f.resolver.setTarget(f.director.targetId);
  f.resolver.update(0);
  f.resolver.update(200);
  assert.equal(f.attacks.length, 1);
  assert.equal(f.attacks[0][4], 1000);
  f.resolver.update(999);
  assert.equal(f.attacks.length, 1);
  f.resolver.update(1000);
  assert.equal(f.attacks.length, 2);
});

test('HUD recebe a recarga real do autoataque após cada golpe', () => {
  const f = setup();
  f.target.x = 100;
  f.director.update(0);
  f.resolver.setTarget(f.director.targetId);
  assert.deepEqual(f.resolver.getPlayerAttackCooldown(0), {
    remainingMs: 0, durationMs: 0, progress: 1, ready: true
  });
  f.resolver.update(0);
  assert.equal(f.resolver.getPlayerAttackCooldown(0).remainingMs, 1000);
  assert.equal(f.resolver.getPlayerAttackCooldown(0).progress, 0);
  assert.equal(f.resolver.getPlayerAttackCooldown(500).remainingMs, 500);
  assert.equal(f.resolver.getPlayerAttackCooldown(500).progress, 0.5);
  assert.equal(f.resolver.getPlayerAttackCooldown(1000).ready, true);
});

test('intenção manual tem prioridade sobre perseguição automática', () => {
  const f = setup();
  assert.equal(f.movement.setManualDestination(800, 800), true);
  f.director.update(0);
  assert.equal(f.movement.hasManualDestination, true);
  assert.equal(f.intents.resolve('player').kind, 'manual');
  assert.equal(f.director.target, null);
});

test('alvo morto não recebe novos ataques', () => {
  const f = setup();
  f.target.x = 50;
  f.director.update(0);
  f.resolver.setTarget(f.director.targetId);
  f.resolver.update(0);
  f.target.alive = false;
  f.resolver.update(600);
  assert.equal(f.attacks.length, 1);
});

test('motor não repete A* a cada tick para a mesma intenção inalcançável', () => {
  const f = setup();
  let calls = 0;
  f.movement.navigation.findPath = () => { calls += 1; return []; };
  f.director.update(0);
  f.movement.update(16.67);
  f.movement.update(16.67);
  f.movement.update(16.67);
  assert.equal(calls, 1);
});

test('diretor descarta alvo inalcançável e seleciona alternativa', () => {
  const f = setup();
  const alternative = { id: 'slime-2', x: 320, y: 0, alive: true };
  let targets = [f.target, alternative];
  f.director.getTargets = () => targets;
  f.movement.navigation.findPath = (_actor, destination) => destination.x === 320 ? [{ x: 320, y: 0 }] : [];
  f.director.update(0);
  f.movement.update(16.67);
  f.director.update(16.67);
  assert.equal(f.director.target, null);
  f.director.update(17);
  assert.equal(f.director.target, alternative);
  assert.equal(f.intents.resolve('player')?.kind, 'pursuit');
});

test('resolvedor mantém a intenção de maior prioridade', () => {
  const intents = new MovementIntentResolver();
  intents.submit('player', { kind: 'pursuit', x: 10, y: 10 });
  intents.submit('player', { kind: 'manual', x: 20, y: 20 });
  assert.equal(intents.resolve('player').kind, 'manual');
});


test('habilidade automática tem prioridade e adia o autoataque no mesmo ciclo', () => {
  const f = setup();
  f.target.x = 100;
  const order = [];
  f.resolver.onPlayerAbility = () => { order.push('ability'); return true; };
  f.resolver.onPlayerAttack = () => order.push('basic-attack');
  f.director.update(0);
  f.resolver.setTarget(f.director.targetId);
  f.resolver.update(0);
  assert.deepEqual(order, ['ability']);
  assert.equal(f.player.isInCombat(0), true);
  f.resolver.onPlayerAbility = () => false;
  f.resolver.update(1);
  assert.deepEqual(order, ['ability', 'basic-attack']);
});
