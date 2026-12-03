import test from 'node:test';
import assert from 'node:assert/strict';
import PanelNavigationHistory from '../src/ui/PanelNavigationHistory.js';

test('histórico restaura painel e página de origem', () => {
  const history = new PanelNavigationHistory();
  history.push({ key: 'profile', page: 2, waifuSlot: null });
  assert.deepEqual(history.pop(), { key: 'profile', page: 2, waifuSlot: null });
  assert.equal(history.length, 0);
});

test('histórico preserva slot e permite limpar o contexto', () => {
  const history = new PanelNavigationHistory();
  history.push({ key: 'profile', page: 2, waifuSlot: null });
  history.push({ key: 'bestiary', page: 0, waifuSlot: 1 });
  assert.deepEqual(history.pop(), { key: 'bestiary', page: 0, waifuSlot: 1 });
  history.clear();
  assert.equal(history.pop(), null);
});
