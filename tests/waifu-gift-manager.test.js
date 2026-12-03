import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuGiftManager from '../src/systems/waifus/WaifuGiftManager.js';
import WaifuIntimacyManager from '../src/systems/waifus/WaifuIntimacyManager.js';
import ItemInventoryManager from '../src/systems/items/ItemInventoryManager.js';

const collection = [{ instanceId: 'slime-1', waifuId: 'slime-maiden' }];

function setup({ inventoryItems = { rose: 1 }, intimacy = null, onItemUsed = () => {} } = {}) {
  const inventory = new ItemInventoryManager({ items: inventoryItems });
  const progress = intimacy || new WaifuIntimacyManager({ collection });
  const gifts = new WaifuGiftManager({ inventory, intimacy: progress, onItemUsed });
  return { inventory, intimacy: progress, gifts };
}

test('consome o presente e concede a EXP à instância escolhida', () => {
  const events = [];
  const { inventory, intimacy, gifts } = setup({ onItemUsed: payload => events.push(payload) });
  const result = gifts.giveGift('slime-1', 'rose');
  assert.equal(result.changed, true);
  assert.equal(inventory.getQuantity('rose'), 0);
  assert.equal(intimacy.getProgress('slime-1').experience, 1);
  assert.deepEqual(events, [{ itemId: 'rose', instanceId: 'slime-1', experience: 1 }]);
});

test('rejeita item que não é presente sem consumir inventário', () => {
  const { inventory, gifts } = setup();
  assert.equal(gifts.giveGift('slime-1', 'unknown-item').reason, 'not-a-gift');
  assert.equal(inventory.getQuantity('rose'), 1);
});

test('rejeita carta que não pertence à coleção sem consumir presente', () => {
  const { inventory, gifts } = setup();
  assert.equal(gifts.giveGift('missing', 'rose').reason, 'not-owned');
  assert.equal(inventory.getQuantity('rose'), 1);
});

test('retorna falha de inventário quando não há presente suficiente', () => {
  const { inventory, gifts } = setup({ inventoryItems: {} });
  assert.equal(gifts.giveGift('slime-1', 'rose').reason, 'insufficient-items');
  assert.equal(inventory.getQuantity('rose'), 0);
});

test('devolve o presente se a concessão de intimidade falhar', () => {
  const intimacy = {
    getProgress: () => ({ level: 1 }),
    addIntimacy: () => ({ changed: false, reason: 'invalid-amount' })
  };
  const { inventory, gifts } = setup({ intimacy });
  assert.equal(gifts.giveGift('slime-1', 'rose').reason, 'invalid-amount');
  assert.equal(inventory.getQuantity('rose'), 1);
});
