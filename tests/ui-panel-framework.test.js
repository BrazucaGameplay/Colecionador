import test from 'node:test';
import assert from 'node:assert/strict';
import { applyGridLayout, resolveGridLayout } from '../src/ui/layout/GridLayout.js';
import { getPanelDefinition, getRegisteredPanelKeys } from '../src/ui/core/PanelRegistry.js';

test('registra todos os painéis HTML atualmente suportados', () => {
  assert.deepEqual(getRegisteredPanelKeys(), ['profile', 'menu', 'ranking', 'wardrobe', 'bestiary', 'waifus', 'inventory', 'shop', 'islands', 'hud-settings', 'audio-settings', 'house', 'waifu-card-details', 'demon-altar', 'statue-exchange']);
});

test('cada painel registrado define classe e rótulo acessível; a moldura é opcional', () => {
  for (const key of getRegisteredPanelKeys()) {
    const definition = getPanelDefinition(key);
    assert.ok(definition.label);
    assert.ok(definition.className);
    if (key === 'shop') assert.equal(definition.frameAsset, undefined);
    else assert.ok(definition.frameAsset);
  }
  const sharedFrame = getPanelDefinition('menu').frameAsset;
  for (const key of ['menu', 'audio-settings', 'hud-settings', 'wardrobe', 'ranking']) {
    const definition = getPanelDefinition(key);
    assert.equal(definition.frameAsset, sharedFrame);
    assert.match(definition.className, /html-game-ui__panel--standard/);
  }
});

test('painel desconhecido falha explicitamente em vez de abrir com moldura incorreta', () => {
  assert.throws(() => getPanelDefinition('unknown'), /Painel não registrado/);
});

test('grade aplica limites seguros e padrão responsivo', () => {
  assert.deepEqual(resolveGridLayout(), { minColumnWidth: 76, maxColumns: 3, gap: 10 });
  assert.deepEqual(resolveGridLayout({ minColumnWidth: 24, maxColumns: 99, gap: -5 }), {
    minColumnWidth: 48, maxColumns: 8, gap: 0
  });
});

test('aplica propriedades de grade sem depender de APIs específicas do navegador', () => {
  const attributes = {};
  const style = {};
  const element = {
    style,
    setAttribute(name, value) { attributes[name] = value; }
  };
  applyGridLayout(element, { minColumnWidth: 68, maxColumns: 3, gap: 8 });
  assert.equal(attributes['data-layout'], 'responsive-grid');
  assert.equal(style['--card-grid-min-column'], '68px');
  assert.equal(style['--card-grid-max-columns'], '3');
  assert.equal(style['--card-grid-gap'], '8px');
});
