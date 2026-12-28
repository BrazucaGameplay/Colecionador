import test from 'node:test';
import assert from 'node:assert/strict';
import ShopPanel from '../src/ui/panels/ShopPanel.js';
import { getPanelDefinition } from '../src/ui/core/PanelRegistry.js';
import { createPanelFrame } from '../src/ui/frames/PanelFrame.js';
import { ISLAND_07_CONFIG } from '../src/world/islands/base/config.js';
import { installFakeDom } from './helpers/fake-dom.js';
import ItemInventoryManager from '../src/systems/items/ItemInventoryManager.js';
import { getItemDefinition } from '../src/data/items/catalog.js';

test('loja usa painel próprio de tela cheia sem moldura convencional', () => {
  const definition = getPanelDefinition('shop');
  assert.match(definition.className, /html-game-ui__panel--fullscreen/);
  assert.equal(definition.frameAsset, undefined);
  assert.equal(definition.closeable, true);

  const dom = installFakeDom();
  try {
    const frame = createPanelFrame({ key: 'shop', definition, onClose() {} });
    assert.equal(frame.art, null);
    assert.ok(frame.closeButton);
  } finally {
    dom.restore();
  }
});

test('loja apresenta a poção, compra e atualiza o saldo e a quantidade', () => {
  const dom = installFakeDom();
  try {
    const host = dom.document.createElement('div');
    let gold = 1250, quantity = 0;
    const game = {
      itemInventory: { getGold: () => gold, getQuantity: () => quantity },
      purchaseShopItem: (itemId, count) => {
        if (gold < 50 * count) return { changed: false, reason: 'insufficient-gold' };
        gold -= 50 * count;
        quantity += count;
        return { changed: true, quantity, totalCost: 50 * count, gold };
      }
    };
    const panel = new ShopPanel(game, host);
    assert.equal(panel.balanceValue.textContent, '1.250');
    assert.equal(panel.emptyState.hidden, true);
    assert.equal(panel.productNodes.get('health-potion').quantity.textContent, 'Possui: 0');
    assert.equal(panel.productNodes.has('energy-potion'), true);
    assert.equal(panel.productNodes.has('key'), true);
    assert.equal(getItemDefinition('key').shopPrice, 1000);
    panel.productNodes.get('health-potion').action.click();
    assert.equal(panel.balanceValue.textContent, '1.200');
    assert.equal(panel.productNodes.get('health-potion').quantity.textContent, 'Possui: 1');
    panel.destroy();
    assert.equal(host.children.length, 0);
  } finally {
    dom.restore();
  }
});

test('preço das poções e débito de Gold são validados pelo inventário', () => {
  assert.equal(getItemDefinition('health-potion').shopPrice, 50);
  assert.equal(getItemDefinition('maximum-quality-potion').shopPrice, 1000000);
  const manager = new ItemInventoryManager({ gold: 80 });
  assert.deepEqual(manager.spendGold(50), { changed: true, quantity: 30 });
  assert.deepEqual(manager.spendGold(50), { changed: false, reason: 'insufficient-gold' });
  assert.deepEqual(manager.spendGold(0), { changed: false, reason: 'invalid-quantity' });
});

test('interação da loja está vinculada à estrutura da Base e usa aproximação', () => {
  const interaction = ISLAND_07_CONFIG.interactions.shop;
  assert.equal(interaction.id, 'island-07-shop');
  assert.deepEqual({ x: interaction.x, y: interaction.y }, { x: 1901, y: 768 });
  assert.ok(interaction.activationRange > 0);
  assert.deepEqual(interaction.hitArea, { width: 620, height: 620, offsetY: -310 });
  assert.ok(Number.isFinite(interaction.approach.x) && Number.isFinite(interaction.approach.y));
});

test('loja vende as duas skins por 10 Gold e não vende Novato', async () => {
  const dom = installFakeDom();
  try {
    const host = dom.document.createElement('div');
    const saveManager = { data: { skinCards: ['skin_novato'] } };
    let gold = 25;
    const game = {
      saveManager,
      itemInventory: { getGold: () => gold, getQuantity: () => 0 },
      purchaseShopSkin: async skinId => {
        if (saveManager.data.skinCards.includes(skinId)) return { changed: false, reason: 'SKIN_ALREADY_OWNED' };
        if (gold < 10) return { changed: false, reason: 'INSUFFICIENT_GOLD' };
        gold -= 10;
        saveManager.data.skinCards.push(skinId);
        return { changed: true, skinId, totalCost: 10, gold };
      }
    };
    const panel = new ShopPanel(game, host);
    assert.equal(panel.skinNodes.size, 3);
    assert.equal(panel.skinNodes.has('skin_01'), true);
    assert.equal(panel.skinNodes.has('skin_2'), true);
    assert.equal(panel.skinNodes.has('skin_lobo'), true);
    assert.equal(panel.skinNodes.has('skin_novato'), false);
    assert.equal(panel.skinNodes.get('skin_01').quantity.textContent, 'Não adquirida');
    panel.skinNodes.get('skin_01').action.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(gold, 15);
    assert.equal(panel.skinNodes.get('skin_01').quantity.textContent, 'Adquirida');
    assert.equal(panel.skinNodes.get('skin_01').action.disabled, true);
    panel.destroy();
  } finally {
    dom.restore();
  }
});
