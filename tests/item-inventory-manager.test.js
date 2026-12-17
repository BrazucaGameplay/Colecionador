import test from 'node:test';
import assert from 'node:assert/strict';
import ItemInventoryManager from '../src/systems/items/ItemInventoryManager.js';
import { getItemDefinition } from '../src/data/items/catalog.js';

test('adiciona, empilha, consome e persiste rosas', () => {
  const manager = new ItemInventoryManager();
  manager.add('rose');
  manager.add('rose', 2);
  assert.equal(manager.getQuantity('rose'), 3);
  assert.deepEqual(manager.toSaveData(), { rose: 3 });
  manager.consume('rose');
  assert.equal(manager.getQuantity('rose'), 2);
  const restored = new ItemInventoryManager({ items: manager.toSaveData() });
  assert.equal(restored.getQuantity('rose'), 2);
});

test('não permite consumir item inexistente ou quantidade indisponível', () => {
  const manager = new ItemInventoryManager();
  assert.equal(manager.consume('rose').reason, 'insufficient-items');
  assert.equal(manager.add('unknown').reason, 'unknown-item');
  assert.equal(manager.getQuantity('rose'), 0);
});

test('ignora IDs desconhecidos ao restaurar save', () => {
  const manager = new ItemInventoryManager({ items: { rose: 2, unknown: 9 } });
  assert.deepEqual(manager.toSaveData(), { rose: 2 });
});

test('Rosa tem a descrição e o efeito de presente definidos', () => {
  const rose = getItemDefinition('rose');
  assert.equal(rose.name, 'Rosa');
  assert.equal(rose.description, 'Dê de presente a uma waifu e ganhe 1 EXP de intimidade.');
  assert.equal(rose.giftExperience, 1);
});
