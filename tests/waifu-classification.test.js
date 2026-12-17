import test from 'node:test';
import assert from 'node:assert/strict';
import { WAIFU_QUALITIES, WAIFU_QUALITY_IDS, isWaifuQuality, getWaifuQuality, getWaifuCardDisplayName, getWaifuQualityMultiplier, scaleWaifuBaseValue } from '../src/data/waifus/classification.js';

test('qualidades mantêm os nomes e a ordem aprovados', () => {
  assert.deepEqual(Object.values(WAIFU_QUALITIES).map(({ id, name }) => [id, name]),
    [['D', 'Plebeia'], ['C', 'Nobre'], ['B', 'Dama'], ['A', 'Princesa'], ['S', 'Rainha']]);
});

test('somente as cinco qualidades individuais são classificadas', () => {
  assert.deepEqual(WAIFU_QUALITY_IDS, ['D', 'C', 'B', 'A', 'S']);
  assert.equal(isWaifuQuality('S'), true);
  assert.equal(isWaifuQuality('SS'), false);
  assert.equal(getWaifuQuality('unknown'), null);
});

test('cada qualidade aponta somente para seu símbolo; nenhuma moldura é selecionada por qualidade', () => {
  const expected = { D:'simbolo_qualidade_D.webp', C:'simbolo_qualidade_C.webp', B:'simbolo_qualidade_B.webp', A:'simbolo_qualidade_A.webp', S:'simbolo_qualidade_S.webp' };
  for (const [id, filename] of Object.entries(expected)) {
    assert.ok(WAIFU_QUALITIES[id].symbolAsset.endsWith(filename));
    assert.equal(Object.hasOwn(WAIFU_QUALITIES[id], 'frameAsset'), false);
  }
});

test('nome da carta combina automaticamente título da qualidade e espécie', () => {
  assert.equal(getWaifuCardDisplayName('S', 'Slime'), 'Rainha Slime');
  assert.equal(getWaifuCardDisplayName('B', 'Slime'), 'Dama Slime');
  assert.equal(getWaifuCardDisplayName('D', 'Slime'), 'Plebeia Slime');
  assert.equal(getWaifuCardDisplayName('A', 'Slime'), 'Princesa Slime');
  assert.equal(getWaifuCardDisplayName('C', 'Slime'), 'Nobre Slime');
});


test('qualidade multiplica valores-base diretamente sobre Plebeia, sem acumular percentuais', () => {
  assert.deepEqual(['D','C','B','A','S'].map(getWaifuQualityMultiplier), [1,1.1,1.12,1.15,1.2]);
  assert.deepEqual(['D','C','B','A','S'].map(quality => scaleWaifuBaseValue(100, quality)), [100,110,112,115,120]);
  assert.deepEqual(['D','C','B','A','S'].map(quality => scaleWaifuBaseValue(8, quality)), [8,8.8,8.96,9.2,9.6]);
  assert.equal(scaleWaifuBaseValue(100, 'unknown'), 100);
});
