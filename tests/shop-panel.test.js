import test from 'node:test';
import assert from 'node:assert/strict';
import ShopPanel from '../src/ui/panels/ShopPanel.js';
import { getPanelDefinition } from '../src/ui/core/PanelRegistry.js';
import { createPanelFrame } from '../src/ui/frames/PanelFrame.js';
import { ISLAND_07_CONFIG } from '../src/world/islands/base/config.js';
import { installFakeDom } from './helpers/fake-dom.js';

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

test('módulo da loja atualiza o saldo sem assumir catálogo ou regras de compra', () => {
  const dom = installFakeDom();
  try {
    const host = dom.document.createElement('div');
    const game = { itemInventory: { getGold: () => 1250 } };
    const panel = new ShopPanel(game, host);
    assert.equal(panel.balanceValue.textContent, '1.250');
    assert.equal(panel.emptyState.textContent, 'Nenhum produto cadastrado.');
    game.itemInventory.getGold = () => 2000;
    panel.refresh();
    assert.equal(panel.balanceValue.textContent, '2.000');
    panel.destroy();
    assert.equal(host.children.length, 0);
  } finally {
    dom.restore();
  }
});

test('interação da loja está vinculada à estrutura da Base e usa aproximação', () => {
  const interaction = ISLAND_07_CONFIG.interactions.shop;
  assert.equal(interaction.id, 'island-07-shop');
  assert.deepEqual({ x: interaction.x, y: interaction.y }, { x: 1901, y: 768 });
  assert.ok(interaction.activationRange > 0);
  assert.ok(interaction.hitArea.radiusX > 0 && interaction.hitArea.radiusY > 0);
  assert.ok(Number.isFinite(interaction.approach.x) && Number.isFinite(interaction.approach.y));
});
