import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../src/data/characters/CharacterSkinCatalog.js';
import { getCharacterAnimationsForSkin } from '../src/data/characters/CharacterAnimationCatalog.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, 'public/assets/characters/sprites/skin-novato');
const cardDirectory = path.join(root, 'public/assets/cards/skin');

test('Novato é a skin inicial e possui carta e retrato WebP próprios', async () => {
  assert.equal(DEFAULT_CHARACTER_SKIN, 'skin_novato');
  assert.equal(CHARACTER_SKINS.skin_novato.shopPrice, undefined);
  assert.equal(CHARACTER_SKINS.skin_01.shopPrice, 10);
  assert.equal(CHARACTER_SKINS.skin_2.shopPrice, 10);
  for (const file of ['novato_carta.webp', 'novato_perfil.webp']) {
    const bytes = await readFile(path.join(cardDirectory, file));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
});

test('quatro animações Novato usam os metadados e atlas correspondentes', async () => {
  const animations = getCharacterAnimationsForSkin(CHARACTER_SKINS.skin_novato);
  assert.deepEqual(Object.keys(animations), ['idle', 'running', 'combat', 'dying']);
  const definitions = [
    ['idle', 'parado_8x8_256', 'parado_8x8_256.png', 'grab3d'],
    ['running', 'corrida_8x8_256', 'corrida_8x8_256.png', 'grid'],
    ['combat', 'novato_combate_8x8_256_nitidez', 'novato_combate_8x8_256_nitidez.png', 'grab3d'],
    ['dying', 'morte_8x8_256', 'morte_8x8_256.png', 'grid']
  ];
  for (const [id, basename, image, format] of definitions) {
    const metadata = JSON.parse(await readFile(path.join(directory, basename + '.json'), 'utf8'));
    const bytes = await readFile(path.join(directory, image));
    if (image.endsWith('.jpg')) {
      assert.equal(bytes[0], 0xff);
      assert.equal(bytes[1], 0xd8);
      assert.equal(animations[id].contactSheet, true);
    } else {
      assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
      assert.equal(bytes.readUInt32BE(16), 2048);
      assert.equal(bytes.readUInt32BE(20), 2048);
      assert.equal(animations[id].contactSheet, false);
    }
    if (format === 'grab3d') {
      const grab = metadata.meta.grab3d;
      const clip = grab.clips[0];
      assert.equal(grab.frameSize, 256);
      assert.equal(clip.frames, 8);
      assert.equal(metadata.meta.size.w, 2048);
      assert.equal(metadata.meta.size.h, 2048);
      assert.equal(Object.keys(metadata.frames).length, 64);
      assert.equal(grab.directions.length, 8);
      for (const direction of grab.directions) {
        const names = metadata.animations[clip.name + '_' + direction.name];
        assert.equal(names.length, 8);
        for (const name of names) {
          const frame = metadata.frames[name].frame;
          assert.deepEqual({ w: frame.w, h: frame.h }, { w: 256, h: 256 });
        }
      }
    } else {
      assert.equal(metadata.grid.rows, 8);
      assert.equal(metadata.grid.cols, 8);
      assert.equal(metadata.frames.length, 64);
      assert.equal(metadata.directions.length, 8);
      for (const frame of metadata.frames) {
        assert.deepEqual({ w: frame.rect.w, h: frame.rect.h }, { w: 256, h: 256 });
      }
    }
  }
});
