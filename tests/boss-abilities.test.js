import test from 'node:test';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import Monster from '../src/entities/Monster.js';
import BossAbilitySystem from '../src/systems/bosses/BossAbilitySystem.js';
import EffectScheduler from '../src/systems/abilities/EffectScheduler.js';
import EffectRuntime from '../src/systems/abilities/EffectRuntime.js';
import CombatEventPipeline from '../src/systems/combat/CombatEventPipeline.js';
import MovementIntentResolver from '../src/systems/gameplay/MovementIntentResolver.js';
import NavigationService from '../src/systems/movement/NavigationService.js';
import MovementEngine from '../src/systems/movement/MovementEngine.js';
import CombatResolver from '../src/systems/combat/CombatResolver.js';
import { getBossDefinition } from '../src/data/bosses/index.js';
function createEffectRuntime() {
  return new EffectRuntime({ pipeline: new CombatEventPipeline(), scheduler: new EffectScheduler() });
}
function createScene() {
  const circles = [], beams = [];
  return { circles, beams, tweens: { add(config) { config.onComplete?.(); } }, add: { graphics() {
    const beam = { commands: [], destroyed: false, lineStyle(width, color, alpha) { this.commands.push({ type: 'lineStyle', width, color, alpha }); return this; }, beginPath() { this.commands.push({ type: 'beginPath' }); return this; }, moveTo(x, y) { this.commands.push({ type: 'moveTo', x, y }); return this; }, lineTo(x, y) { this.commands.push({ type: 'lineTo', x, y }); return this; }, strokePath() { this.commands.push({ type: 'strokePath' }); return this; }, setDepth() { return this; }, destroy() { this.destroyed = true; } };
    beams.push(beam); return beam;
  }, circle(x, y, radius) {
    const circle = { x, y, radius, fillColor: arguments[3], fillAlpha: arguments[4], destroyed: false, setStrokeStyle(lineWidth, color, alpha) { this.strokeStyle = { lineWidth, color, alpha }; return this; }, setDepth() { return this; },
      setPosition(nx, ny) { this.x = nx; this.y = ny; return this; }, destroy() { this.destroyed = true; } };
    circles.push(circle); return circle;
  } } };
}
test('Sentinela Caído sinaliza Impacto Sísmico em vermelho, fica parado e atordoa por 3 segundos', () => {
  const scene = createScene(), player = new Player({ x: 100, y: 0 });
  const boss = new Monster({ id: 'boss-sentinela-caido-test', speciesId: 'sentinela-caido', x: 0, y: 0, definition: getBossDefinition('sentinela-caido'), spawnZoneId: 'test' });
  const manager = { entries: new Map([[boss.id, { entity: boss }]]) };
  const movement = { unregistered: [], unregisterActor(id) { this.unregistered.push(id); } };
  const effectRuntime = createEffectRuntime();
  const abilities = new BossAbilitySystem(scene, { manager, player, movement, effectRuntime });
  abilities.update(0); assert.equal(boss.isCasting, true); assert.equal(scene.circles[0].radius, 225);
  assert.equal(scene.circles[0].fillColor, 0xef4444); assert.equal(scene.circles[0].strokeStyle.color, 0xdc2626);
  assert.deepEqual(movement.unregistered, [boss.id]);
  abilities.update(1999); assert.equal(player.isStunned(1999), false);
  abilities.update(2000); assert.equal(boss.isCasting, false);
  assert.equal(player.isStunned(2000), true); assert.equal(player.isStunned(4999), true);
  assert.equal(player.isStunned(5000), false); assert.equal(scene.circles[0].destroyed, true);
  abilities.destroy(); effectRuntime.destroy();
});
test('Impacto Sísmico não atordoa quem sai do raio durante a preparação', () => {
  const scene = createScene(), player = new Player({ x: 100, y: 0 });
  const boss = new Monster({ id: 'boss-sentinela-caido-test', speciesId: 'sentinela-caido', x: 0, y: 0, definition: getBossDefinition('sentinela-caido'), spawnZoneId: 'test' });
  const effectRuntime = createEffectRuntime();
  const abilities = new BossAbilitySystem(scene, { manager: { entries: new Map([[boss.id, { entity: boss }]]) }, player, movement: { unregisterActor() {} }, effectRuntime });
  abilities.update(0); player.setPosition(226, 0); abilities.update(2000);
  assert.equal(player.isStunned(2000), false); abilities.destroy(); effectRuntime.destroy();
});
test('Fúria aumenta a velocidade de ataque somente abaixo de 40% da vida', () => {
  const boss = new Monster({ id: 'boss-sentinela-caido-test', speciesId: 'sentinela-caido', x: 0, y: 0, definition: getBossDefinition('sentinela-caido'), spawnZoneId: 'test' });
  boss.health = 160; assert.equal(boss.effectiveAttackSpeed, 1);
  boss.health = 159; assert.equal(boss.effectiveAttackSpeed, 1.5);
  boss.restore(); assert.equal(boss.effectiveAttackSpeed, 1);
});
test('stun bloqueia movimento e ataque do jogador durante sua duração', () => {
  const player = new Player({ x: 0, y: 0 }), intents = new MovementIntentResolver();
  const world = { findNearestWalkablePoint: (x, y) => ({ x, y }), findPath: (_a, _b, x, y) => [{ x, y }], isAreaWalkable: () => true };
  const movement = new MovementEngine({ navigation: new NavigationService(world), intents });
  movement.registerActor(player, { id: 'player', radius: 10 }); movement.setManualDestination(100, 0);
  player.applyStun(0, 3000); movement.update(100, 1000);
  assert.equal(player.x, 0); assert.equal(player.moving, false);
  const target = { id: 'enemy', x: 50, y: 0, alive: true };
  const combat = new CombatResolver({ player, getTargets: () => [target], getAttackers: () => [], onPlayerAttack: () => assert.fail('jogador atordoado não deve atacar') });
  combat.setTarget(target.id); combat.update(1000);
  assert.equal(player.isStunned(2999), true); assert.equal(player.isStunned(3000), false);
  combat.destroy(); movement.destroy();
});

test('Vigia do Pântano dispara o laser roxo e causa dano a cada 3 segundos', () => {
  const scene = createScene();
  const player = new Player({ x: 100, y: 0 });
  const boss = new Monster({
    id: 'boss-guardiao-do-pantano-test',
    speciesId: 'guardiao-do-pantano',
    x: 0, y: 0,
    definition: getBossDefinition('guardiao-do-pantano'),
    spawnZoneId: 'test'
  });
  const manager = { entries: new Map([[boss.id, { entity: boss, renderer: { sprite: { displayHeight: 700 } } }]]) };
  const effectRuntime = createEffectRuntime();
  const abilities = new BossAbilitySystem(scene, { manager, player, movement: { unregisterActor() {} }, effectRuntime });

  assert.equal(boss.definition.basicAttack.kind, 'eye-laser');
  assert.equal(boss.definition.basicAttack.cooldownMs, 3000);
  abilities.update(0);
  const healthAfterFirstShot = player.health;
  assert.ok(healthAfterFirstShot < player.maxHealth);
  assert.equal(scene.beams.length, 1);
  assert.ok(scene.beams[0].commands.some(command => command.type === 'lineStyle' && command.color === 0xa855f7));
  assert.ok(scene.beams[0].commands.some(command => command.type === 'lineStyle' && command.width === 72));

  abilities.update(2999);
  assert.equal(player.health, healthAfterFirstShot);
  abilities.update(3000);
  assert.ok(player.health < healthAfterFirstShot);
  const healthAfterSecondShot = player.health;

  player.setPosition(100000, 0);
  abilities.update(6000);
  assert.equal(player.health, healthAfterSecondShot);

  abilities.destroy();
  effectRuntime.destroy();
});
