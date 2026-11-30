import test from 'node:test';
import assert from 'node:assert/strict';
import CombatSystem from '../src/systems/combat/CombatSystem.js';
import MovementSystem from '../src/systems/movement/MovementSystem.js';
import Player from '../src/entities/Player.js';

function setup() {
  const player = new Player({ x: 0, y: 0, speed: 100 });
  const navigation = {
    width: 1000, height: 1000,
    findNearestWalkablePoint: (x, y) => ({ x, y }),
    findPath: (x, y, tx, ty) => [{ x: tx, y: ty }],
    isAreaWalkable: () => true
  };
  const movement = new MovementSystem(player, navigation);
  const target = { id: 'slime-1', x: 300, y: 0, alive: true };
  const attacks = [];
  const combat = new CombatSystem({ player, movement, getTargets: () => [target], onAttack: (...args) => attacks.push(args) });
  return { player, movement, target, attacks, combat };
}

test('combate persegue alvos sem depender de renderer ou animação', () => {
  const f = setup();
  f.combat.update(0);
  assert.deepEqual(f.movement.destination, { x: 300, y: 0 });
  assert.equal(f.attacks.length, 0);
});

test('ataque ocorre no alcance e respeita cooldown lógico', () => {
  const f = setup();
  f.target.x = 100;
  f.combat.update(0);
  f.combat.update(200);
  assert.equal(f.attacks.length, 1);
  assert.equal(f.attacks[0][4], 1000);
  f.combat.update(500);
  assert.equal(f.attacks.length, 1);
  f.combat.update(999);
  assert.equal(f.attacks.length, 1);
  f.combat.update(1000);
  assert.equal(f.attacks.length, 2);
});

test('destino manual sempre prevalece sobre perseguição automática', () => {
  const f = setup();
  f.movement.setDestination(800, 800);
  const destination = f.movement.destination;
  f.combat.update(0);
  assert.equal(f.movement.destination, destination);
  assert.equal(f.movement.hasManualDestination, true);
  assert.equal(f.attacks.length, 0);
});

test('alvo morto não recebe novos ataques', () => {
  const f = setup();
  f.target.x = 50;
  f.combat.update(0);
  f.target.alive = false;
  f.combat.update(600);
  assert.equal(f.attacks.length, 1);
});


test('perseguição não recalcula A* a cada atualização do mesmo alvo', () => {
  const f = setup();
  let pathCalls = 0;
  f.movement.navigation.findPath = (x, y, tx, ty) => {
    pathCalls++;
    return [{ x: tx, y: ty }];
  };

  f.combat.update(0);
  f.combat.update(250);
  f.combat.update(500);
  f.combat.update(750);
  assert.equal(pathCalls, 1, 'o mesmo alvo não deve disparar quatro buscas de rota por segundo');

  f.target.x = 360;
  f.combat.update(1000);
  assert.equal(pathCalls, 2, 'uma mudança relevante na posição do alvo atualiza a rota');
});

test('perseguição com rota indisponível respeita intervalo antes de tentar A* novamente', () => {
  const f = setup();
  let pathCalls = 0;
  f.movement.navigation.findPath = () => {
    pathCalls++;
    return [];
  };

  f.combat.update(0);
  f.combat.update(250);
  f.combat.update(500);
  assert.equal(pathCalls, 1);

  f.combat.update(750);
  assert.equal(pathCalls, 1, 'um alvo sem rota não deve ser retentado durante a janela de bloqueio');

  f.combat.update(5000);
  assert.equal(pathCalls, 2, 'o alvo volta a ser considerado depois dos cinco segundos');
});


test('alvo sem rota é ignorado temporariamente e o combate seleciona outro monstro', () => {
  const f = setup();
  const alternative = { id: 'slime-2', x: 320, y: 0, alive: true };
  let targets = [f.target, alternative];
  f.combat.getTargets = () => targets;
  f.movement.navigation.findPath = (x, y, tx, ty) => tx === 320 ? [{ x: tx, y: ty }] : [];
  f.combat.update(0);
  assert.equal(f.combat.target, null);
  assert.equal(f.combat.unreachable.get('slime-1'), 5000);

  f.combat.update(250);
  assert.equal(f.combat.target, alternative);
  assert.deepEqual(f.movement.destination, { x: 320, y: 0 });
});

test('alvo que termina fora do alcance de ataque é marcado inalcançável', () => {
  const f = setup();
  f.combat.update(0);
  assert.ok(f.movement.destination);
  f.movement.destination = null;
  f.movement.route.length = 0;
  f.combat.update(250);
  assert.equal(f.combat.target, null);
  assert.equal(f.combat.unreachable.get('slime-1'), 5250);
});

test('limite de nós da busca é proporcional ao alcance de detecção', () => {
  const f = setup();
  let receivedMaxNodes = null;
  f.movement.navigation.findPath = (x, y, tx, ty, maxNodes) => {
    receivedMaxNodes = maxNodes;
    return [{ x: tx, y: ty }];
  };
  f.combat.update(0);
  assert.equal(receivedMaxNodes, Math.ceil((2 * f.combat.detectionRange / 24) ** 2));
});


test('sair do alcance após atacar inicia uma nova perseguição em vez de bloquear o alvo', () => {
  const f = setup();
  f.target.x = 100;
  f.combat.update(0);
  assert.equal(f.attacks.length, 1);
  assert.equal(f.combat.unreachable.has('slime-1'), false);

  f.target.x = 300;
  f.combat.update(1000);
  assert.equal(f.combat.target, f.target);
  assert.deepEqual(f.movement.destination, { x: 300, y: 0 });
  assert.equal(f.combat.unreachable.has('slime-1'), false);
});
