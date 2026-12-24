import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_SAVE_SCHEMA_VERSION, migrateSaveData } from '../src/systems/persistence/SaveMigrations.js';
import SaveManager from '../src/systems/persistence/SaveManager.js';
import { DEFAULT_CHARACTER_SKIN } from '../src/data/characters/CharacterSkinCatalog.js';

const storage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return { values, getItem(k) { return values.has(k) ? values.get(k) : null; }, setItem(k,v) { values.set(k,String(v)); } };
};
const logger = { warn() {} };

test('atualiza o schema sem criar IDs ou migrar aliases de habilidade', () => {
  const legacy = { score: 4, waifus: [{ waifuId: 'slime', obtainedAt: 12, rarity: 'rare' }], activeWaifuAbilityIds: ['skin-a'], unknownField: { keep: true } };
  const result = migrateSaveData(legacy);
  assert.equal(result.supported, true);
  assert.equal(result.data.schemaVersion, CURRENT_SAVE_SCHEMA_VERSION);
  assert.deepEqual(result.data.waifus, [{ waifuId: 'slime', obtainedAt: 12, rarity: 'rare' }]);
  assert.equal(result.data.activeWaifuSkinIds, undefined);
  assert.equal('activeWaifuAbilityIds' in result.data, false);
  assert.deepEqual(result.data.unknownField, { keep: true });
  assert.deepEqual(legacy.waifus[0].rarity, 'rare');
});

test('migração é idempotente e preserva IDs já existentes', () => {
  const first = migrateSaveData({ waifus: [{ waifuId: 'bear', instanceId: 'owned-1' }], activeWaifuSkinIds: ['skin-b'], activeWaifuAbilityIds: ['legacy'] });
  const second = migrateSaveData(first.data);
  assert.equal(second.changed, false);
  assert.deepEqual(second.data, first.data);
  assert.equal(second.data.waifus[0].instanceId, 'owned-1');
  assert.equal(second.data.activeWaifuSkinIds, undefined);
  assert.equal(second.data.selectedSkinId, DEFAULT_CHARACTER_SKIN);
});

test('migração remove transformação antiga e mantém Skin 2 selecionada', () => {
  const result = migrateSaveData({ schemaVersion: 6, activeWaifuSkinIds: ['slime-skin-transformation'] });
  assert.equal(result.data.schemaVersion, 7);
  assert.equal('activeWaifuSkinIds' in result.data, false);
  assert.equal(result.data.selectedSkinId, 'skin_2');
});

test('migração sem transformação antiga seleciona Novato', () => {
  const result = migrateSaveData({ schemaVersion: 6, activeWaifuSkinIds: [] });
  assert.equal(result.data.selectedSkinId, DEFAULT_CHARACTER_SKIN);
  assert.equal('activeWaifuSkinIds' in result.data, false);
});

test('save já no schema atual não sofre alterações', () => {
  const current = { schemaVersion: CURRENT_SAVE_SCHEMA_VERSION, score: 9, waifus: [{ instanceId: 'x' }] };
  const result = migrateSaveData(current);
  assert.equal(result.changed, false);
  assert.deepEqual(result.data, current);
});

test('schema futuro ou inválido é identificado sem downgrade', () => {
  for (const schemaVersion of [CURRENT_SAVE_SCHEMA_VERSION + 1, -1, 1.5, 'future']) {
    const source = { schemaVersion, score: 7, unknown: true };
    const result = migrateSaveData(source);
    assert.equal(result.supported, false);
    assert.deepEqual(result.data, source);
  }
});

test('SaveManager persiste migração e preserva o raw anterior no backup', () => {
  const raw = JSON.stringify({ score: 10, waifus: [{ waifuId: 'slime', rarity: 'common' }], activeWaifuAbilityIds: ['a'] });
  const s = storage({ save: raw });
  const manager = new SaveManager({ key: 'save', storage: s, logger });
  const loaded = manager.load();
  assert.equal(loaded.schemaVersion, CURRENT_SAVE_SCHEMA_VERSION);
  assert.equal(s.getItem('save.bak'), raw);
  assert.deepEqual(JSON.parse(s.getItem('save')), loaded);
});

test('SaveManager bloqueia escrita em schema futuro sem sobrescrever dados', () => {
  const raw = JSON.stringify({ schemaVersion: CURRENT_SAVE_SCHEMA_VERSION + 1, score: 88, futureField: true });
  const s = storage({ save: raw });
  const manager = new SaveManager({ key: 'save', storage: s, logger });
  assert.equal(manager.load().score, 88);
  assert.equal(manager.incompatible, true);
  assert.equal(manager.save({ score: 0 }), false);
  assert.equal(s.getItem('save'), raw);
});
