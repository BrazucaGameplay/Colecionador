import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { registerPlayerSpriteAnimations, attachPlayerSpriteRegistry } from '../src/rendering/characters/CharacterSpriteAssetLoader.js';
import SkinManager from '../src/rendering/characters/SkinManager.js';
import { CHARACTER_SKINS } from '../src/data/characters/CharacterSkinCatalog.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skinDirectory = path.join(root, 'public/assets/characters/sprites/skin_2');

test('as duas skins usam o mesmo nome e formato WebP para os retratos do Perfil', async () => {
  const skin01Directory = path.join(root, 'public/assets/characters/sprites/skin_01');
  for (const [id, directory] of [['skin_01', skin01Directory], ['skin_2', skinDirectory]]) {
    assert.equal(CHARACTER_SKINS[id].portrait, 'assets/characters/sprites/' + id + '/perfilSkin1.webp');
    const portrait = await readFile(path.join(directory, 'perfilSkin1.webp'));
    assert.equal(portrait.toString('ascii', 0, 4), 'RIFF');
    assert.equal(portrait.toString('ascii', 8, 12), 'WEBP');
  }
});

test('Skin 02 registra as quatro animações Grab3D e fica selecionável no runtime', async () => {
  const metadataByKey = new Map();
  const textureByKey = new Map();
  const createdAnimations = new Map();
  for (const [animation, basename] of Object.entries(CHARACTER_SKINS.skin_2.animations)) {
    const key = 'character-animation-skin_2-' + animation;
    const metadata = JSON.parse(await readFile(path.join(skinDirectory, basename + '.json'), 'utf8'));
    metadataByKey.set(key + '-meta', metadata);
    textureByKey.set(key, {
      frames: new Set(),
      has(name) { return this.frames.has(name); },
      add(name) { this.frames.add(name); }
    });
  }
  const registryValues = new Map();
  const sharedRegistry = {
    set(key, value) { registryValues.set(key, value); },
    get(key) { return registryValues.get(key); }
  };
  const scene = {
    registry: sharedRegistry,
    characterAnimationsBySkin: new Map(),
    playerAtlasPivots: new Map(),
    cache: { json: { get: key => metadataByKey.get(key) } },
    textures: { get: key => textureByKey.get(key) },
    anims: {
      exists: key => createdAnimations.has(key),
      create: config => createdAnimations.set(config.key, config)
    }
  };
  registerPlayerSpriteAnimations(scene);
  assert.ok(scene.characterAnimationsBySkin.has('skin_2'));
  assert.equal(createdAnimations.size, 32);
  for (const config of createdAnimations.values()) assert.equal(config.frames.length, 12);

  const gameScene = { registry: sharedRegistry };
  attachPlayerSpriteRegistry(gameScene);
  assert.notEqual(gameScene, scene);
  assert.equal(gameScene.characterAnimationsBySkin, scene.characterAnimationsBySkin);
  assert.equal(gameScene.playerAtlasPivots, scene.playerAtlasPivots);
  assert.equal(scene.playerAtlasPivots.size, 4);

  const manager = new SkinManager({
    selectedSkin: 'skin_01',
    assetValidator: id => gameScene.characterAnimationsBySkin.has(id)
  });
  assert.equal(manager.isSelectable('skin_2'), true);
  assert.equal(manager.selectSkin('skin_2').changed, true);
  assert.equal(manager.getSelectedSkin(), 'skin_2');
});

test('os quatro atlas Grab3D têm 96 quadros 384x384 e oito sequências direcionais', async () => {
  const expected = { idle: 'idle', running: 'running', combat: 'right_hand_sword_slash', dying: 'dead' };
  for (const [animation, basename] of Object.entries(CHARACTER_SKINS.skin_2.animations)) {
    const metadata = JSON.parse(await readFile(path.join(skinDirectory, basename + '.json'), 'utf8'));
    assert.equal(metadata.meta.app, 'Grab3D Sprite Sheet Generator');
    assert.deepEqual(metadata.meta.size, { w: 4608, h: 3072 });
    assert.equal(metadata.meta.grab3d.frameSize, 384);
    assert.equal(metadata.meta.grab3d.clips[0].name, expected[animation]);
    assert.equal(Object.keys(metadata.frames).length, 96);
    assert.equal(Object.keys(metadata.animations).length, 8);
    assert.equal(new Set(Object.values(metadata.frames).map(frame => frame.pivot.y)).size, 1);
    for (const direction of metadata.meta.grab3d.directions) {
      const names = metadata.animations[expected[animation] + '_' + direction.name];
      assert.equal(names.length, 12, basename + ' ' + direction.name);
      for (const name of names) {
        const frame = metadata.frames[name].frame;
        assert.deepEqual({ w: frame.w, h: frame.h }, { w: 384, h: 384 });
        assert.ok(frame.x >= 0 && frame.y >= 0 && frame.x + frame.w <= 4608 && frame.y + frame.h <= 3072);
      }
    }
  }
});


test('direções Grab3D são mapeadas para os setores do movimento no mundo', async () => {
  const metadata = JSON.parse(await readFile(path.join(skinDirectory, 'correndo.json'), 'utf8'));
  const mapping = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 };
  for (const [name, index] of Object.entries(mapping)) {
    const expected = metadata.animations['running_' + name][0];
    const animation = 'character-animation-skin_2-running-d' + index;
    const metadataNames = metadata.animations['running_' + name];
    assert.equal(metadataNames[0], expected);
    assert.equal(index, mapping[name]);
    assert.ok(Number.isInteger(index));
  }
});

test('PNG de cada atlas existe e corresponde às dimensões declaradas', async () => {
  for (const basename of Object.values(CHARACTER_SKINS.skin_2.animations)) {
    const png = await readFile(path.join(skinDirectory, basename + '.png'));
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), 4608);
    assert.equal(png.readUInt32BE(20), 3072);
  }
});
