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


test('Poção de Vida usa a arte transparente cadastrada', () => {
  const potion = getItemDefinition('health-potion');
  assert.equal(potion.iconAsset, 'assets/items/pocao-vida.webp');
  assert.equal(potion.healthRestore, 250);
  assert.equal(potion.shopPrice, 50);
});

test('Gold é acumulado, validado e restaurado separadamente dos itens', () => {
  const manager = new ItemInventoryManager({ gold: 25 });
  assert.equal(manager.getGold(), 25);
  assert.deepEqual(manager.addGold(15), { changed: true, quantity: 40 });
  assert.deepEqual(manager.addGold(0), { changed: false, reason: 'invalid-quantity' });
  assert.deepEqual(manager.addGold(1.5), { changed: false, reason: 'invalid-quantity' });
  const restored = new ItemInventoryManager({ items: manager.toSaveData(), gold: manager.getGold() });
  assert.equal(restored.getGold(), 40);
  assert.deepEqual(restored.toSaveData(), {});
});


test('Poção de Energia usa a arte cadastrada e define restauração e preço', () => {
  const potion = getItemDefinition('energy-potion');
  assert.equal(potion.name, 'Poção de Energia');
  assert.equal(potion.iconAsset, 'assets/items/pocao-energia.webp');
  assert.equal(potion.energyRestore, 25);
  assert.equal(potion.shopPrice, 35);
  const manager = new ItemInventoryManager();
  manager.add('energy-potion', 2);
  const restored = new ItemInventoryManager({ items: manager.toSaveData() });
  assert.equal(restored.getQuantity('energy-potion'), 2);
});

test('itens sem efeito e Chave usam os assets cadastrados', () => {
  const iceHeart = getItemDefinition('ice-heart');
  const eye = getItemDefinition('swamp-watcher-eye');
  const key = getItemDefinition('key');
  const trophy = getItemDefinition('boss-trophy');
  assert.equal(iceHeart.iconAsset, 'assets/items/coracao-congelado.webp');
  assert.equal(eye.iconAsset, 'assets/items/olho-vigia-do-pantano.webp');
  assert.equal(key.iconAsset, 'assets/items/chave.webp');
  assert.equal(key.shopPrice, 1000);
  assert.equal(trophy.iconAsset, 'assets/items/trofeu-boss.webp');
  for (const item of [iceHeart, eye, trophy]) {
    assert.equal(item.healthRestore, undefined);
    assert.equal(item.energyRestore, undefined);
    assert.equal(item.giftExperience, undefined);
    assert.equal(item.shopPrice, undefined);
  }
});
