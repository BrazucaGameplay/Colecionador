import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import { getCharacterAnimationsForSkin } from '../../data/characters/CharacterAnimationCatalog.js';
import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const CHARACTER_ATLAS_CACHE_VERSION = '20261128-grab3d-four-clips-v1';
const uniqueEntries = animations => [...new Map(Object.values(animations).map(item => [item.key, item])).values()];

function queueSkinAssets(loader, skinId) {
  const skin = CHARACTER_SKINS[skinId];
  if (!skin?.selectable || skin.status !== 'ready') return false;
  for (const item of uniqueEntries(getCharacterAnimationsForSkin(skin) || {})) {
    if (!loader.cache?.json?.exists(item.key + '-meta')) loader.json(item.key + '-meta', BASE + item.path + '.json?v=' + CHARACTER_ATLAS_CACHE_VERSION);
    if (!loader.scene?.textures?.exists?.(item.key)) loader.image(item.key, BASE + item.path + '.png?v=' + CHARACTER_ATLAS_CACHE_VERSION);
  }
  return true;
}

export function queuePlayerSpriteAssets(loader, skinIds = [DEFAULT_CHARACTER_SKIN]) {
  for (const skinId of [...new Set(skinIds)]) queueSkinAssets(loader, skinId);
}

export function loadPlayerSpriteSkin(scene, skinId) {
  if (scene.characterAnimationsBySkin?.has(skinId)) return Promise.resolve(true);
  scene.playerSkinLoadPromises ||= new Map();
  if (scene.playerSkinLoadPromises.has(skinId)) return scene.playerSkinLoadPromises.get(skinId);
  const skin = CHARACTER_SKINS[skinId];
  if (!skin?.selectable || skin.status !== 'ready') return Promise.resolve(false);
  const loader = scene.load;
  const promise = new Promise(resolve => {
    const required = uniqueEntries(getCharacterAnimationsForSkin(skin)).map(item => item.key);
    const onError = file => {
      if (required.includes(file?.key) || required.includes(String(file?.key || '').replace(/-meta$/, ''))) failed = true;
    };
    let failed = false;
    loader.on('loaderror', onError);
    loader.once('complete', () => {
      loader.off('loaderror', onError);
      if (!failed) registerPlayerSpriteAnimations(scene, [skinId]);
      resolve(!failed && scene.characterAnimationsBySkin?.has(skinId) === true);
    });
    queueSkinAssets(loader, skinId);
    if (required.every(key => scene.textures.exists(key) && scene.cache.json.exists(key + '-meta'))) {
      loader.off('loaderror', onError);
      registerPlayerSpriteAnimations(scene, [skinId]);
      resolve(scene.characterAnimationsBySkin?.has(skinId) === true);
      return;
    }
    loader.start();
  }).finally(() => scene.playerSkinLoadPromises.delete(skinId));
  scene.playerSkinLoadPromises.set(skinId, promise);
  return promise;
}

function registerGrab3DAtlas(scene, skin, item, metadata, texture) {
  const directions = metadata.meta?.grab3d?.directions?.map(direction => direction.name);
  const clip = metadata.meta?.grab3d?.clips?.[0];
  if (!Array.isArray(directions) || directions.length !== 8 || !clip?.name || !Number.isFinite(clip.fps)) {
    throw new Error('Metadados Grab3D incompletos: ' + skin.id + '/' + item.file);
  }
  const atlasFrames = metadata.frames;
  const animationGroups = metadata.animations;
  if (!atlasFrames || !animationGroups || Object.keys(atlasFrames).length !== 96) {
    throw new Error('Atlas Grab3D deve conter 96 quadros: ' + skin.id + '/' + item.file);
  }
  const pivotValues = new Set();
  const runtimeDirection = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 };
  for (const directionName of directions) {
    const names = animationGroups[clip.name + '_' + directionName];
    if (!Array.isArray(names) || names.length !== 12) {
      throw new Error('Sequência/direção inválida: ' + item.file + '/' + directionName);
    }
    const frames = [];
    for (const name of names) {
      const record = atlasFrames[name];
      const rect = record?.frame;
      if (!rect || rect.w !== 384 || rect.h !== 384 ||
          rect.x < 0 || rect.y < 0 ||
          rect.x + rect.w > metadata.meta.size.w ||
          rect.y + rect.h > metadata.meta.size.h) {
        throw new Error('Quadro fora do atlas: ' + item.file + '/' + name);
      }
      pivotValues.add(record.pivot?.y);
      if (!texture.has(name)) texture.add(name, 0, rect.x, rect.y, rect.w, rect.h);
      frames.push({ key: item.key, frame: name });
    }
    const direction = runtimeDirection[directionName];
    if (!Number.isInteger(direction)) throw new Error('Direção Grab3D desconhecida: ' + directionName);
    const key = item.key + '-d' + direction;
    if (!scene.anims.exists(key)) scene.anims.create({
      key, frames, frameRate: clip.fps * ANIMATION_SPEED_MULTIPLIER, repeat: item.loop ? -1 : 0
    });
  }
  if (pivotValues.size !== 1 || !Number.isFinite([...pivotValues][0])) {
    throw new Error('O pivô deve ser único por atlas: ' + item.file);
  }
  scene.playerAtlasPivots.set(item.key, [...pivotValues][0]);
}

function registerLegacyAtlas(scene, skin, item, metadata, texture) {
  if (!Array.isArray(metadata.frames) || !metadata.frames.length) throw new Error('Metadados legados inválidos: ' + item.file);
  const frameWidth = metadata.frameSize?.width;
  const frameHeight = metadata.frameSize?.height;
  const atlasWidth = metadata.atlas?.width;
  const atlasHeight = metadata.atlas?.height;
  if (![frameWidth, frameHeight, atlasWidth, atlasHeight, metadata.frameCount]
      .every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('Dimensões legadas inválidas: ' + item.file);
  }
  const dirs = new Map();
  for (const record of metadata.frames) {
    const direction = Number(record.direction);
    const frameIndex = Number(record.frame);
    if (!Number.isInteger(direction) || direction < 0 || direction >= (metadata.directionCount || 8) ||
        !Number.isInteger(frameIndex) || frameIndex < 0 ||
        !Number.isFinite(record.x) || !Number.isFinite(record.y) ||
        record.width !== frameWidth || record.height !== frameHeight ||
        record.x < 0 || record.y < 0 ||
        record.x + record.width > atlasWidth || record.y + record.height > atlasHeight) {
      throw new Error('Quadro legado inválido: ' + item.file);
    }
    const frameName = 'd' + direction + '-f' + frameIndex;
    if (!texture.has(frameName)) texture.add(frameName, 0, record.x, record.y, record.width, record.height);
    if (!dirs.has(direction)) dirs.set(direction, []);
    dirs.get(direction).push({ frame: frameName, index: frameIndex });
  }
  for (let direction = 0; direction < (metadata.directionCount || 8); direction++) {
    const frames = dirs.get(direction) || [];
    if (!frames.length || new Set(frames.map(frame => frame.index)).size !== frames.length ||
        frames.length !== metadata.frameCount) throw new Error('Direção legada incompleta: ' + item.file);
    frames.sort((a, b) => a.index - b.index);
    const key = item.key + '-d' + direction;
    if (!scene.anims.exists(key)) scene.anims.create({
      key, frames: frames.map(({ frame }) => ({ key: item.key, frame })),
      frameRate: (metadata.fps || 12) * ANIMATION_SPEED_MULTIPLIER, repeat: item.loop ? -1 : 0
    });
  }
  scene.playerAtlasPivots.set(item.key, metadata.pivot?.y ?? 0.9375);
}

export function registerPlayerSpriteAnimations(scene, skinIds = [DEFAULT_CHARACTER_SKIN]) {
  scene.characterAnimationsBySkin ||= new Map();
  scene.playerAtlasPivots ||= new Map();
  for (const skinId of [...new Set(skinIds)]) {
    const skin = CHARACTER_SKINS[skinId];
    if (!skin.selectable || skin.status !== 'ready') continue;
    const animations = getCharacterAnimationsForSkin(skin);
    if (!animations) continue;
    let complete = true;
    for (const item of uniqueEntries(animations)) {
      const metadata = scene.cache.json.get(item.key + '-meta');
      const texture = scene.textures.get(item.key);
      if (!metadata || !texture) {
        console.warn('[CharacterAnimations] Pacote indisponível:', skin.id, item.id);
        complete = false;
        continue;
      }
      try {
        if (metadata.meta?.app === 'Grab3D Sprite Sheet Generator') {
          registerGrab3DAtlas(scene, skin, item, metadata, texture);
        } else {
          registerLegacyAtlas(scene, skin, item, metadata, texture);
        }
      } catch (error) {
        complete = false;
        console.error('[CharacterAnimations] Falha ao registrar atlas:', skin.id, item.id, error);
      }
    }
    if (complete) scene.characterAnimationsBySkin.set(skin.id, animations);
  }
  scene.registry?.set('characterAnimationsBySkin', scene.characterAnimationsBySkin);
  scene.registry?.set('playerAtlasPivots', scene.playerAtlasPivots);
}

export function attachPlayerSpriteRegistry(scene) {
  scene.characterAnimationsBySkin = scene.registry?.get('characterAnimationsBySkin') || new Map();
  scene.playerAtlasPivots = scene.registry?.get('playerAtlasPivots') || new Map();
  return {
    characterAnimationsBySkin: scene.characterAnimationsBySkin,
    playerAtlasPivots: scene.playerAtlasPivots
  };
}
