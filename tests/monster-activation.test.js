import test from 'node:test';
import assert from 'node:assert/strict';
import MonsterManager from '../src/systems/monsters/MonsterManager.js';
import MonsterAIController from '../src/systems/monsters/MonsterAIController.js';
import MovementIntentResolver from '../src/systems/gameplay/MovementIntentResolver.js';
import NavigationService from '../src/systems/movement/NavigationService.js';
import MovementEngine from '../src/systems/movement/MovementEngine.js';

function makeEntry(id, x, y) {
  return {
    entity: {
      id, x, y, alive: true, speed: 60, moving: false,
      definition: { collision: { radius: 10 } },
      setMoving(value) { this.moving = Boolean(value); },
      setPosition(nx, ny) { this.x = nx; this.y = ny; },
      setFacing() {}
    },
    zone: { x, y, radius: 1000 },
    mode: 'dormant',
    renderer: {
      frameBox: { width: 20, height: 20 }, inView: null,
      setInView(visible) { this.inView = visible; }, setShadowEnabled() {}, play() {}
    }
  };
}

function setup(entries, worldView) {
  const player = { x: 0, y: 0, alive: true };
  const manager = {
    entries: new Map(entries.map(entry => [entry.entity.id, entry])),
    activeEntries: new Set(), combatEntries: new Set(), targetEntities: [],
    setEntryMode(entry, mode) {
      entry.mode = mode;
      const active = mode === 'pursuit' || mode === 'combat';
      if (active) this.activeEntries.add(entry); else this.activeEntries.delete(entry);
      if (mode === 'combat') this.combatEntries.add(entry); else this.combatEntries.delete(entry);
      const index = this.targetEntities.indexOf(entry.entity);
      if (active && index < 0) this.targetEntities.push(entry.entity);
      if (!active && index >= 0) this.targetEntities.splice(index, 1);
    }
  };
  const world = {
    width: 5000, height: 5000,
    findNearestWalkablePoint: (x, y) => ({ x, y }),
    findPath: (_sx, _sy, x, y) => [{ x, y }],
    isAreaWalkable: () => true
  };
  const intents = new MovementIntentResolver();
  const movement = new MovementEngine({ navigation: new NavigationService(world), intents });
  const ai = new MonsterAIController({ player, manager, movement, intents });
  const managerForVisibility = Object.create(MonsterManager.prototype);
  managerForVisibility.entries = manager.entries;
  managerForVisibility.visibilityCheckIntervalMs = 150;
  managerForVisibility.nextVisibilityCheckAt = 0;
  managerForVisibility.visibilityPaddingFactor = 0;
  managerForVisibility.scene = { cameras: { main: { worldView } } };
  return { player, manager, movement, intents, ai, managerForVisibility };
}

test('distância do jogador controla IA; câmera controla apenas visibilidade', () => {
  const nearPlayer = makeEntry('near-player', 600, 0);
  const farFromPlayer = makeEntry('far-from-player', 4000, 0);
  const f = setup([nearPlayer, farFromPlayer], { x: 3990, y: -20, width: 100, height: 100 });

  f.ai.update(0);
  f.managerForVisibility.updateVisibility(0);

  assert.equal(nearPlayer.mode, 'pursuit');
  assert.equal(nearPlayer.renderer.inView, false);
  assert.equal(farFromPlayer.mode, 'dormant');
  assert.equal(farFromPlayer.renderer.inView, true);
  assert.equal(f.manager.activeEntries.size, 1);
  assert.equal(f.movement.actors.has('near-player'), true);
  assert.equal(f.movement.actors.has('far-from-player'), false);
  f.ai.destroy(); f.movement.destroy();
});

test('mover ou ampliar a câmera não altera a ativação baseada na distância', () => {
  const dormant = makeEntry('dormant', 4000, 0);
  const f = setup([dormant], { x: 3900, y: -100, width: 500, height: 300 });

  f.ai.update(0);
  assert.equal(dormant.mode, 'dormant');

  f.managerForVisibility.scene.cameras.main.worldView = { x: 0, y: 0, width: 8000, height: 8000 };
  f.ai.update(250);
  f.managerForVisibility.updateVisibility(250);
  assert.equal(dormant.mode, 'dormant');
  assert.equal(dormant.renderer.inView, true);
  f.ai.destroy(); f.movement.destroy();
});
