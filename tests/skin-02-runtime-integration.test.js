import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { registerPlayerSpriteAnimations, attachPlayerSpriteRegistry } from '../src/rendering/characters/CharacterSpriteAssetLoader.js';
import SkinManager from '../src/rendering/characters/SkinManager.js';
import CharacterSpriteRenderer from '../src/rendering/characters/CharacterSpriteRenderer.js';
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

test('Skin 01 registra os quatro atlas legados 128x128 e fica selecionável no runtime', async () => {
  const skinDirectory = path.join(root, 'public/assets/characters/sprites/skin_01');
  const metadataByKey = new Map();
  const metadataByAnimation = new Map();
  const textureByKey = new Map();
  const createdAnimations = new Map();
  for (const [animation, basename] of Object.entries(CHARACTER_SKINS.skin_01.animations)) {
    const key = 'character-animation-' + animation;
    const metadata = JSON.parse(await readFile(path.join(skinDirectory, basename + '.json'), 'utf8'));
    assert.deepEqual(metadata.frameSize, { width: 128, height: 128 });
    metadataByKey.set(key + '-meta', metadata);
    metadataByAnimation.set(animation, metadata);
    textureByKey.set(key, {
      frames: new Set(),
      has(name) { return this.frames.has(name); },
      add(name) { this.frames.add(name); }
    });
  }
  const scene = {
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
  assert.ok(scene.characterAnimationsBySkin.has('skin_01'));
  assert.equal(createdAnimations.size, 32);
  for (const [animation, metadata] of metadataByAnimation) {
    const atlasKey = 'character-animation-' + animation;
    for (let direction = 0; direction < (metadata.directionCount || 8); direction++) {
      const config = createdAnimations.get(atlasKey + '-d' + direction);
      assert.ok(config, 'animação ausente: ' + animation + ' direção ' + direction);
      assert.equal(config.frames.length, metadata.frameCount, animation + ' direção ' + direction);
      const expectedFrames = metadata.frames
        .filter(record => Number(record.direction) === direction)
        .map(record => Number(record.frame))
        .sort((a, b) => a - b)
        .map(frameIndex => 'd' + direction + '-f' + frameIndex);
      assert.deepEqual(config.frames.map(frame => frame.frame), expectedFrames,
        'quadros devem pertencer ao JSON correto: ' + animation + ' direção ' + direction);
    }
  }
  const manager = new SkinManager({
    selectedSkin: 'skin_2',
    assetValidator: id => id === 'skin_2' || scene.characterAnimationsBySkin.has(id)
  });
  assert.equal(manager.selectSkin('skin_01').changed, true);
  assert.equal(manager.getSelectedSkin(), 'skin_01');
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
  registerPlayerSpriteAnimations(scene, ['skin_2']);
  assert.ok(scene.characterAnimationsBySkin.has('skin_2'));
  assert.equal(createdAnimations.size, 32);
  for (const config of createdAnimations.values()) assert.equal(config.frames.length, 12);
  assert.equal(createdAnimations.get('character-animation-skin_2-running-d1').frames[0].frame, 'running_SE_00');
  assert.equal(createdAnimations.get('character-animation-skin_2-running-d7').frames[0].frame, 'running_SW_00');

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


test('PNG de cada atlas existe e corresponde às dimensões declaradas', async () => {
  for (const basename of Object.values(CHARACTER_SKINS.skin_2.animations)) {
    const png = await readFile(path.join(skinDirectory, basename + '.png'));
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), 4608);
    assert.equal(png.readUInt32BE(20), 3072);
  }
});


test('troca de skin durante uma ação contínua é imediata e preserva a ação', () => {
  const animation = { key: 'skin01-combat', loop: true };
  const applied = [];
  const renderer = Object.create(CharacterSpriteRenderer.prototype);
  renderer.destroyed = false;
  renderer.skinId = 'skin_2';
  renderer.pendingSkinId = null;
  renderer.actionToken = 7;
  renderer.actionState = { activeAction: 'combat' };
  renderer.scene = {
    characterAnimationsBySkin: new Map([['skin_01', { combat: animation, idle: { key: 'skin01-idle', loop: true } }]]),
    playerAtlasPivots: new Map(),
    anims: { exists: key => key === 'skin01-combat-d0' }
  };
  renderer.sprite = {
    off() { applied.push(['off']); },
    stop() {},
    setTexture(key) { applied.push(['texture', key]); },
    setOrigin() { return this; },
    setScale(scale) { applied.push(['scale', scale]); return this; },
    play(key) { applied.push(['play', key]); }
  };
  renderer.depthManager = { apply() {} };
  renderer.baseScale = 1;
  renderer.direction = 0;
  renderer.moving = false;
  renderer.x = 0;
  renderer.y = 0;
  renderer.currentAnimation = 'combat';

  const changed = renderer.setSkin('skin_01');
  assert.deepEqual(changed, { changed: true, skinId: 'skin_01' });
  assert.equal(renderer.skinId, 'skin_01');
  assert.equal(renderer.pendingSkinId, null);
  assert.equal(renderer.currentAnimation, 'combat');
  assert.deepEqual(applied, [
    ['off'], ['texture', 'skin01-combat'], ['scale', 1.6], ['play', 'skin01-combat-d0']
  ]);
});


test('renderer troca atlas durante dying sem interromper nem substituir a ação de morte', () => {
  const applied = [];
  const animation = { key: 'skin01-dying', loop: false };
  const renderer = Object.create(CharacterSpriteRenderer.prototype);
  renderer.destroyed = false;
  renderer.skinId = 'skin_2';
  renderer.pendingSkinId = null;
  renderer.actionToken = 11;
  renderer.actionState = { activeAction: 'dying' };
  renderer.scene = {
    characterAnimationsBySkin: new Map([['skin_01', { dying: animation, idle: { key: 'skin01-idle', loop: true } }]]),
    playerAtlasPivots: new Map(),
    anims: { exists: key => key === 'skin01-dying-d0' }
  };
  renderer.sprite = {
    off() {}, stop() {},
    setTexture(key) { applied.push(['texture', key]); },
    setOrigin() { return this; },
    setScale(scale) { applied.push(['scale', scale]); return this; },
    play(key) { applied.push(['play', key]); },
    once(event, callback, context) { applied.push(['once', event, callback, context]); }
  };
  renderer.depthManager = { apply() {} };
  renderer.baseScale = 1;
  renderer.direction = 0;
  renderer.moving = false;
  renderer.x = 0;
  renderer.y = 0;
  renderer.currentAnimation = 'dying';

  const result = renderer.setSkin('skin_01');
  assert.deepEqual(result, { changed: true, skinId: 'skin_01' });
  assert.equal(renderer.actionState.activeAction, 'dying');
  assert.equal(renderer.actionToken, 11);
  assert.equal(renderer.currentAnimation, 'dying');
  assert.ok(applied.some(item => item[0] === 'play' && item[1] === 'skin01-dying-d0'));
  assert.ok(applied.some(item => item[0] === 'once' && item[1] === 'animationcomplete'));
});


test('combate da Skin 1 usa escala 1.6x e calibração da Skin 2 permanece exclusiva', () => {
  const renderer = Object.create(CharacterSpriteRenderer.prototype);
  renderer.baseScale = 1.35;

  renderer.skinId = 'skin_01';
  for (const animation of ['idle', 'running', 'dying']) {
    assert.equal(renderer.getAnimationScale(animation), 1.35, 'Skin 1 / ' + animation);
  }
  assert.equal(renderer.getAnimationScale('combat'), 2.16, 'Skin 1 / combat');

  renderer.skinId = 'skin_2';
  assert.equal(renderer.getAnimationScale('idle'), 0.675);
  assert.equal(renderer.getAnimationScale('running'), 0.675);
  assert.ok(Math.abs(renderer.getAnimationScale('combat') - 1.0125) < 1e-12);
  assert.equal(renderer.getAnimationScale('dying'), 0.675);
});

test('update aplica escala de combate dobrada na Skin 1 e calibração da Skin 2', () => {
  const createRenderer = skinId => {
    const applied = [];
    const renderer = Object.create(CharacterSpriteRenderer.prototype);
    renderer.destroyed = false;
    renderer.skinId = skinId;
    renderer.baseScale = 1.35;
    renderer.currentAnimation = 'combat';
    renderer.scene = { playerAtlasPivots: new Map() };
    renderer.sprite = {
      scaleX: 0,
      scaleY: 0,
      texture: { key: 'atlas' },
      setScale(value) {
        this.scaleX = value;
        this.scaleY = value;
        applied.push(value);
      }
    };
    return { renderer, applied };
  };

  const skin1 = createRenderer('skin_01');
  skin1.renderer.update();
  assert.deepEqual(skin1.applied, [2.16]);

  const skin2 = createRenderer('skin_2');
  skin2.renderer.update();
  assert.equal(skin2.applied.length, 1);
  assert.ok(Math.abs(skin2.applied[0] - 1.0125) < 1e-12);
});


test('Skin Flamejante e Skin Slime usam suas cartas finais no Vestiário e na Loja', async () => {
  const expected = [
    ['skin_01', 'Skin Flamejante', 'skin-flamejante-690x1035-q90.webp'],
    ['skin_2', 'Skin Slime', 'skin-slime-690x1035-q90.webp']
  ];
  for (const [id, name, file] of expected) {
    const skin = CHARACTER_SKINS[id];
    assert.equal(skin.name, name);
    assert.equal(skin.cardAsset, 'assets/cards/skin/' + file);
    assert.equal(skin.shopPrice, 10);
    const bytes = await readFile(path.join(root, 'public/assets/cards/skin', file));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length > 1024);
  }
});
