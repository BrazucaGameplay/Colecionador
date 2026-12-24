import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeProtectedState, mergeClientState } from '../backend/worker/src/progression.js';

test('coleção de skins é independente, única e protegida pelo servidor', () => {
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    skinCards: ['skin_01', 'skin_2', 'skin_2'],
    selectedSkinId: 'skin_2'
  });
  const merged = mergeClientState(state, {
    skinCards: ['skin_01'],
    selectedSkinId: 'skin_2'
  });
  assert.deepEqual(merged.skinCards, ['skin_01', 'skin_2']);
  assert.equal(merged.selectedSkinId, 'skin_2');
});

test('seleção não pode apontar para uma carta que a conta não possui', () => {
  const state = initializeProtectedState({ progressionAuthorityVersion: 1 });
  const merged = mergeClientState(state, { selectedSkinId: 'skin_2' });
  assert.equal(merged.selectedSkinId, 'skin_01');
});

test('migração transfere Skin 2 somente quando a transformação antiga estava ativa', () => {
  const state = initializeProtectedState({
    progressionAuthorityVersion: 1,
    activeWaifuSkinIds: ['slime-skin-transformation']
  });
  assert.deepEqual(state.skinCards, ['skin_01', 'skin_2']);
  assert.equal(state.selectedSkinId, 'skin_2');
  assert.equal('activeWaifuSkinIds' in state, false);
});
