import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuIntimacyManager from '../src/systems/waifus/WaifuIntimacyManager.js';
const cards = [{ instanceId: 'slime-1', waifuId: 'slime-maiden' }, { instanceId: 'slime-2', waifuId: 'slime-maiden' }];

test('mantém progresso independente para cada cópia', () => {
  const manager = new WaifuIntimacyManager({ collection: cards });
  manager.addIntimacy('slime-1', 1);
  assert.equal(manager.getProgress('slime-1').experience, 1);
  assert.equal(manager.getProgress('slime-2').experience, 0);
});
test('persiste e restaura nível e experiência sem contador de interações', () => {
  const manager = new WaifuIntimacyManager({ collection: cards });
  for (let i = 0; i < 100; i++) manager.addIntimacy('slime-1', 1);
  const restored = new WaifuIntimacyManager({ collection: cards, progress: manager.toSaveData() });
  assert.deepEqual(restored.getProgress('slime-1'), { level: 2, experience: 0, experienceToNextLevel: 100 });
  assert.equal('interactions' in restored.getProgress('slime-1'), false);
});
test('rejeita instância não pertencente à coleção', () => {
  const manager = new WaifuIntimacyManager({ collection: cards });
  assert.equal(manager.addIntimacy('missing', 1).reason, 'not-owned');
  assert.equal(manager.getProgress('missing'), null);
});
test('remove progresso órfão quando a carta sai da coleção', () => {
  const manager = new WaifuIntimacyManager({ collection: cards });
  manager.addIntimacy('slime-1', 1);
  manager.store.remove('slime-1');
  assert.deepEqual(manager.toSaveData(), {
    'slime-2': { level: 1, experience: 0, experienceToNextLevel: 100 }
  });
});
test('presente adiciona exatamente 1 ponto de intimidade à instância escolhida', () => {
  const manager = new WaifuIntimacyManager({ collection: cards });
  const result = manager.addIntimacy('slime-1', 1);
  assert.equal(result.changed, true);
  assert.equal(manager.getProgress('slime-1').experience, 1);
  assert.equal(manager.getProgress('slime-2').experience, 0);
  assert.equal(manager.addIntimacy('missing', 1).reason, 'not-owned');
});
test('salvamentos antigos ignoram o contador legado de interações', () => {
  const manager = new WaifuIntimacyManager({ collection: cards, progress: {
    'slime-1': { level: 3, experience: 12, experienceToNextLevel: 120, interactions: 99 }
  }});
  assert.deepEqual(manager.getProgress('slime-1'), { level: 3, experience: 12, experienceToNextLevel: 120 });
});
