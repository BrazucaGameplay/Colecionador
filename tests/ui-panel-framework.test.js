import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveGridLayout } from '../src/ui/layout/GridLayout.js';
import { getPanelDefinition, getRegisteredPanelKeys } from '../src/ui/core/PanelRegistry.js';

test('registra todos os painéis HTML atualmente suportados', () => {
  assert.deepEqual(getRegisteredPanelKeys(), ['profile', 'menu', 'bestiary', 'waifus', 'inventory', 'house']);
});

test('cada painel registrado define moldura, classe e rótulo acessível', () => {
  for (const key of getRegisteredPanelKeys()) {
    const definition = getPanelDefinition(key);
    assert.ok(definition.label);
    assert.ok(definition.className);
    assert.ok(definition.frameAsset);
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
