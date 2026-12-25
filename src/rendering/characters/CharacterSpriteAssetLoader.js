import { ANIMATION_SPEED_MULTIPLIER } from '../../core/config/animation.js';
import { getCharacterAnimationsForSkin } from '../../data/characters/CharacterAnimationCatalog.js';
import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const CHARACTER_ATLAS_CACHE_VERSION = '20261225-lobo-skin-v1';
const uniqueEntries = animations => [...new Map(Object.values(animations).map(item => [item.key, item])).values()];

function queueSkinAssets(loader, skinId) {
  const skin = CHARACTER_SKINS[skinId];
  if (!skin?.selectable || skin.status !== 'ready') return false;
  for (const item of uniqueEntries(getCharacterAnimationsForSkin(skin) || {})) {
    if (!loader.cache?.json?.exists(item.key + '-meta')) loader.json(item.key + '-meta', BASE + item.path + '.json?v=' + CHARACTER_ATLAS_CACHE_VERSION);
    if (!loader.scene?.textures?.exists?.(item.key)) loader.image(item.key, BASE + (item.imagePath || item.path + '.png') + '?v=' + CHARACTER_ATLAS_CACHE_VERSION);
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

function runtimeDirection(name, fallbackIndex) {
  const value = String(name || '').toLowerCase();
  const mapping = {
    s: 0, sul: 0, south: 0,
    se: 1, sudeste: 1, southeast: 1,
    e: 2, leste: 2, east: 2,
    ne: 3, nordeste: 3, northeast: 3,
    n: 4, norte: 4, north: 4,
    nw: 5, noroeste: 5, northwest: 5,
    w: 6, oeste: 6, west: 6,
    sw: 7, sudoeste: 7, southwest: 7
  };
  return Object.hasOwn(mapping, value) ? mapping[value] : Number(fallbackIndex);
}

function prepareContactSheetTexture(scene, item, texture, metadata) {
  if (!item.contactSheet) return texture;
  const source = texture.getSourceImage?.();
  const width = Number(metadata.meta?.size?.w) || 2048;
  const height = Number(metadata.meta?.size?.h) || 2048;
  const frameSize = Number(metadata.meta?.grab3d?.frameSize) || 256;
  const directions = metadata.meta?.grab3d?.directions || [];
  const clip = metadata.meta?.grab3d?.clips?.[0];
  const framesPerDirection = Number(clip?.frames) || 8;
  if (!source || source.width !== width || !Number.isFinite(source.height) ||
      directions.length !== 8 || framesPerDirection !== 8 ||
      source.height % directions.length !== 0) {
    throw new Error('Contact sheet Novato inválido: ' + item.file);
  }
  const sourceRowHeight = source.height / directions.length;
  if (sourceRowHeight < frameSize) throw new Error('Altura de linha inválida no contact sheet: ' + item.file);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  for (let row = 0; row < directions.length; row++) {
    for (let column = 0; column < framesPerDirection; column++) {
      context.drawImage(
        source,
        column * frameSize, row * sourceRowHeight, frameSize, frameSize,
        column * frameSize, row * frameSize, frameSize, frameSize
      );
    }
  }
  const pixels = context.getImageData(0, 0, width, height);
  const data = pixels.data;
  const backgroundIndex = ((frameSize - 6) * width + frameSize - 6) * 4;
  const background = [data[backgroundIndex], data[backgroundIndex + 1], data[backgroundIndex + 2]];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      if (Math.floor(x / frameSize) === 0 && x % frameSize < 32) {
        data[offset + 3] = 0;
        continue;
      }
      const dr = data[offset] - background[0];
      const dg = data[offset + 1] - background[1];
      const db = data[offset + 2] - background[2];
      const distance = Math.sqrt(dr * dr + dg * dg + db * db);
      data[offset + 3] = Math.round(Math.max(0, Math.min(1, (distance - 10) / 15)) * 255);
    }
  }
  context.putImageData(pixels, 0, 0);
  scene.textures.remove(item.key);
  const processed = scene.textures.createCanvas(item.key, width, height);
  processed.getContext().drawImage(canvas, 0, 0);
  processed.refresh();
  return processed;
}

function registerGrab3DAtlas(scene, skin, item, metadata, texture) {
  const directions = metadata.meta?.grab3d?.directions?.map(direction => direction.name);
  const clip = metadata.meta?.grab3d?.clips?.[0];
  const frameSize = Number(metadata.meta?.grab3d?.frameSize);
  const framesPerDirection = Number(clip?.frames);
  const atlasFrames = metadata.frames;
  const animationGroups = metadata.animations;
  const atlasWidth = Number(metadata.meta?.size?.w);
  const atlasHeight = Number(metadata.meta?.size?.h);
  if (!Array.isArray(directions) || directions.length !== 8 || !clip?.name ||
      !Number.isFinite(clip.fps) || clip.fps <= 0 || !Number.isInteger(frameSize) ||
      !Number.isInteger(framesPerDirection) || framesPerDirection < 1 ||
      !atlasFrames || !animationGroups ||
      Object.keys(atlasFrames).length !== directions.length * framesPerDirection ||
      !Number.isFinite(atlasWidth) || !Number.isFinite(atlasHeight)) {
    throw new Error('Metadados Grab3D incompletos: ' + skin.id + '/' + item.file);
  }
  const pivotValues = new Set();
  for (const directionName of directions) {
    const names = animationGroups[clip.name + '_' + directionName];
    if (!Array.isArray(names) || names.length !== framesPerDirection) {
      throw new Error('Sequência/direção inválida: ' + item.file + '/' + directionName);
    }
    const frames = [];
    for (const name of names) {
      const record = atlasFrames[name];
      const rect = record?.frame;
      if (!rect || rect.w !== frameSize || rect.h !== frameSize ||
          rect.x < 0 || rect.y < 0 ||
          rect.x + rect.w > atlasWidth ||
          rect.y + rect.h > atlasHeight) {
        throw new Error('Quadro fora do atlas: ' + item.file + '/' + name);
      }
      pivotValues.add(record.pivot?.y);
      if (!texture.has(name)) texture.add(name, 0, rect.x, rect.y, rect.w, rect.h);
      frames.push({ key: item.key, frame: name });
    }
    const direction = runtimeDirection(directionName, directions.indexOf(directionName));
    if (!Number.isInteger(direction) || direction < 0 || direction > 7) {
      throw new Error('Direção Grab3D desconhecida: ' + directionName);
    }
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

function registerGridAtlas(scene, skin, item, metadata, texture) {
  const records = metadata.frames;
  const grid = metadata.grid || {};
  const directions = metadata.directions || [];
  const directionCount = directions.length || Number(grid.rows) || 8;
  const framesPerDirection = Number(grid.cols) || Number(metadata.frameCount) ||
    (directionCount ? records.length / directionCount : 0);
  const frameWidth = Number(grid.cell_w) || Number(metadata.frameSize?.width) || Number(records[0]?.rect?.w) || Number(records[0]?.width);
  const frameHeight = Number(grid.cell_h) || Number(metadata.frameSize?.height) || Number(records[0]?.rect?.h) || Number(records[0]?.height);
  const atlasWidth = Number(metadata.image?.w) || Number(metadata.image?.width) || Number(grid.cols) * frameWidth;
  const atlasHeight = Number(metadata.image?.h) || Number(metadata.image?.height) || Number(grid.rows) * frameHeight;
  if (!Array.isArray(records) || !records.length || directionCount !== 8 ||
      !Number.isInteger(framesPerDirection) || framesPerDirection < 1 ||
      ![frameWidth, frameHeight, atlasWidth, atlasHeight].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('Metadados de grade inválidos: ' + skin.id + '/' + item.file);
  }
  const groups = new Map();
  for (const record of records) {
    const directionIndex = Number(record.direction_index ?? record.direction);
    const directionName = typeof record.direction === 'string'
      ? record.direction
      : directions.find(entry => Number(entry.index) === directionIndex)?.name;
    const direction = runtimeDirection(directionName, directionIndex);
    const frameIndex = Number(record.frame_index ?? record.frame);
    const rect = record.rect || {
      x: record.x, y: record.y, w: record.width, h: record.height
    };
    if (!Number.isInteger(direction) || direction < 0 || direction > 7 ||
        !Number.isInteger(frameIndex) || frameIndex < 0 || frameIndex >= framesPerDirection ||
        !rect || rect.w !== frameWidth || rect.h !== frameHeight ||
        rect.x < 0 || rect.y < 0 || rect.x + rect.w > atlasWidth || rect.y + rect.h > atlasHeight) {
      throw new Error('Quadro de grade inválido: ' + item.file);
    }
    const frameName = 'd' + direction + '-f' + frameIndex;
    if (!texture.has(frameName)) texture.add(frameName, 0, rect.x, rect.y, rect.w, rect.h);
    if (!groups.has(direction)) groups.set(direction, []);
    groups.get(direction).push({ frame: frameName, index: frameIndex });
  }
  if (groups.size !== 8) throw new Error('O atlas deve conter oito direções: ' + item.file);
  const firstPivot = records[0]?.pivot || metadata.pivot;
  const pivotY = Number(firstPivot?.y ?? metadata.pivot?.y);
  const normalizedPivot = pivotY <= 1 ? pivotY : pivotY / frameHeight;
  if (!Number.isFinite(normalizedPivot) || normalizedPivot <= 0 || normalizedPivot > 1) {
    throw new Error('Pivô inválido: ' + item.file);
  }
  const fps = Number(metadata.fps) > 0
    ? Number(metadata.fps)
    : Number(metadata.animation_duration_s) > 0
      ? framesPerDirection / Number(metadata.animation_duration_s)
      : 12;
  for (const [direction, frames] of groups) {
    if (frames.length !== framesPerDirection ||
        new Set(frames.map(frame => frame.index)).size !== framesPerDirection) {
      throw new Error('Direção incompleta: ' + item.file + '/d' + direction);
    }
    frames.sort((a, b) => a.index - b.index);
    const key = item.key + '-d' + direction;
    if (!scene.anims.exists(key)) scene.anims.create({
      key, frames: frames.map(({ frame }) => ({ key: item.key, frame })),
      frameRate: fps * ANIMATION_SPEED_MULTIPLIER, repeat: item.loop ? -1 : 0
    });
  }
  scene.playerAtlasPivots.set(item.key, normalizedPivot);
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

function registerNamedAtlas(scene, skin, item, metadata, texture) {
  const records = metadata.frames;
  const entries = Object.entries(records || {});
  const atlasWidth = Number(metadata.meta?.size?.w);
  const atlasHeight = Number(metadata.meta?.size?.h);
  const directions = skin.directionOrder || metadata.meta?.directions || metadata.meta?.animation?.directions || [];
  const animations = metadata.animations || {};
  const expectedFrames = Number(
    metadata.meta?.animation?.framesPerDirection ||
    metadata.meta?.grid?.columns ||
    metadata.meta?.layout?.split?.('x')?.[1] ||
    (entries.length / directions.length)
  );
  if (!entries.length || directions.length !== 8 ||
      !Number.isInteger(expectedFrames) || expectedFrames < 1 ||
      !Number.isFinite(atlasWidth) || !Number.isFinite(atlasHeight)) {
    throw new Error('Atlas nomeado incompleto: ' + skin.id + '/' + item.file);
  }

  const fps = Number(item.fps ?? metadata.meta?.fps ?? metadata.meta?.animation?.fps ?? metadata.fps ?? 12);
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('FPS inválido: ' + item.file);
  const pivotValues = new Set();
  for (let directionIndex = 0; directionIndex < directions.length; directionIndex++) {
    const directionName = String(directions[directionIndex]);
    const direction = runtimeDirection(directionName, directionIndex);
    if (!Number.isInteger(direction) || direction < 0 || direction > 7) {
      throw new Error('Direção desconhecida: ' + item.file + '/' + directionName);
    }
    let names = Object.entries(animations).find(([name]) => name.endsWith('_' + directionName))?.[1];
    if (!Array.isArray(names)) {
      const prefix = 'dir_' + directionIndex + '_frame_';
      names = entries
        .filter(([name]) => name.startsWith(prefix))
        .sort((a, b) => Number(a[0].slice(prefix.length)) - Number(b[0].slice(prefix.length)))
        .map(([name]) => name);
    }
    if (!Array.isArray(names) || names.length !== expectedFrames) {
      throw new Error('Sequência/direção incompleta: ' + item.file + '/' + directionName);
    }
    const frames = [];
    for (const name of names) {
      const record = records[name];
      const rect = record?.frame || record?.rect;
      if (!rect || ![rect.x, rect.y, rect.w, rect.h].every(Number.isFinite) ||
          rect.x < 0 || rect.y < 0 || rect.w < 1 || rect.h < 1 ||
          rect.x + rect.w > atlasWidth || rect.y + rect.h > atlasHeight) {
        throw new Error('Quadro fora do atlas: ' + item.file + '/' + name);
      }
      const pivotY = Number(record.pivot?.y ?? item.pivotY ?? skin.pivotY);
      if (!Number.isFinite(pivotY) || pivotY <= 0 || pivotY > 1) throw new Error('Pivô inválido: ' + item.file);
      pivotValues.add(pivotY);
      if (!texture.has(name)) texture.add(name, 0, rect.x, rect.y, rect.w, rect.h);
      frames.push({ key: item.key, frame: name });
    }
    const key = item.key + '-d' + direction;
    if (!scene.anims.exists(key)) scene.anims.create({
      key, frames, frameRate: fps * ANIMATION_SPEED_MULTIPLIER, repeat: item.loop ? -1 : 0
    });
  }
  if (pivotValues.size !== 1) throw new Error('O pivô deve ser único por atlas: ' + item.file);
  scene.playerAtlasPivots.set(item.key, [...pivotValues][0]);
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
      let texture = scene.textures.get(item.key);
      if (!metadata || !texture) {
        console.warn('[CharacterAnimations] Pacote indisponível:', skin.id, item.id);
        complete = false;
        continue;
      }
      try {
        if (metadata.meta?.grab3d) {
          texture = prepareContactSheetTexture(scene, item, texture, metadata);
          registerGrab3DAtlas(scene, skin, item, metadata, texture);
        } else if (!Array.isArray(metadata.frames) && metadata.frames && typeof metadata.frames === 'object') {
          registerNamedAtlas(scene, skin, item, metadata, texture);
        } else if (Array.isArray(metadata.frames) && metadata.frames.some(record => record?.rect)) {
          registerGridAtlas(scene, skin, item, metadata, texture);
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
