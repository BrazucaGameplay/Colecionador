import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const directory = process.argv[2] || 'public/assets/characters/sprites/skin_2';
const entries = await readdir(directory);
const portraitName = 'perfilSkin1.webp';
const portrait = await readFile(path.join(directory, portraitName));
if (portrait.toString('ascii', 0, 4) !== 'RIFF' || portrait.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Retrato da Skin 02 deve ser um WebP válido: ' + portraitName);
if (entries.some(name => ['perfil.png', 'perfil.webp', 'perfilskin2.webp'].includes(name))) throw new Error('Retrato legado encontrado; use somente ' + portraitName + '.');
const skin01Directory = path.resolve(directory, '../skin_01');
const skin01Portrait = await readFile(path.join(skin01Directory, portraitName));
if (skin01Portrait.toString('ascii', 0, 4) !== 'RIFF' || skin01Portrait.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Retrato da Skin 01 deve ser um WebP válido: ' + portraitName);

const expected = ['combate.json', 'correndo.json', 'morte.json', 'parado.json'];
const files = entries.filter(name => name.endsWith('.json')).sort();
if (JSON.stringify(files) !== JSON.stringify(expected)) throw new Error('Skin 02 deve conter os quatro metadados Grab3D: ' + files.join(', '));
for (const file of expected) {
  const stem = file.slice(0, -5);
  const png = await readFile(path.join(directory, stem + '.png'));
  if (png.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('PNG inválido: ' + stem);
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  const meta = JSON.parse(await readFile(path.join(directory, file), 'utf8'));
  if (meta.meta?.app !== 'Grab3D Sprite Sheet Generator') throw new Error('Origem/formato Grab3D inválido: ' + file);
  if (meta.meta.size?.w !== width || meta.meta.size?.h !== height) throw new Error('Dimensões do PNG divergem dos metadados: ' + file);
  if (width !== 4608 || height !== 3072 || meta.meta.grab3d?.frameSize !== 384) throw new Error('Atlas deve medir 4608x3072 com células 384x384: ' + file);
  const directions = meta.meta.grab3d.directions?.map(item => item.name) || [];
  const clip = meta.meta.grab3d.clips?.[0];
  if (directions.length !== 8 || !clip?.name || !Number.isFinite(clip.fps) || clip.fps <= 0) throw new Error('Direções/FPS inválidos: ' + file);
  if (Object.keys(meta.frames || {}).length !== 96 || Object.keys(meta.animations || {}).length !== 8) throw new Error('Quantidade de quadros/sequências inválida: ' + file);
  const pivots = new Set();
  for (const direction of directions) {
    const names = meta.animations[clip.name + '_' + direction];
    if (!Array.isArray(names) || names.length !== 12) throw new Error('Sequência incompleta: ' + file + '/' + direction);
    for (const name of names) {
      const record = meta.frames[name];
      const frame = record?.frame;
      if (!frame || frame.w !== 384 || frame.h !== 384 || frame.x < 0 || frame.y < 0 || frame.x + frame.w > width || frame.y + frame.h > height) throw new Error('Retângulo de quadro inválido: ' + file + '/' + name);
      pivots.add(record.pivot?.y);
    }
  }
  if (pivots.size !== 1 || !Number.isFinite([...pivots][0])) throw new Error('Pivô deve ser único por atlas: ' + file);
}
console.log('Skin 02 validada: quatro atlas Grab3D, 8 direções e 12 quadros por direção, sem normalização por quadro.');


const novatoDirectory = 'public/assets/characters/sprites/skin-novato';
const novatoCardDirectory = 'public/assets/cards/skin';
const novatoAssets = {
  idle: { basename: 'parado_8x8_256', image: 'parado_8x8_contact.jpg', format: 'grab3d' },
  running: { basename: 'corrida_8x8_256', image: 'corrida_8x8_256.png', format: 'grid' },
  combat: { basename: 'novato_combate_8x8_256_nitidez', image: 'novato_combate_8x8_256_nitidez.png', format: 'grab3d' },
  dying: { basename: 'morte_8x8_256', image: 'morte_8x8_256.png', format: 'grid' }
};
const novatoCardBytes = await readFile(path.join(novatoCardDirectory, 'novato_carta.webp'));
const novatoPortraitBytes = await readFile(path.join(novatoCardDirectory, 'novato_perfil.webp'));
for (const [name, bytes] of [['carta', novatoCardBytes], ['retrato', novatoPortraitBytes]]) {
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Asset WebP inválido da skin Novato: ' + name);
}
function jpegDimensions(bytes) {
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) { offset += 1; continue; }
    const marker = bytes[offset + 1]; offset += 2;
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) break;
    const length = bytes.readUInt16BE(offset);
    if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) return { height: bytes.readUInt16BE(offset + 3), width: bytes.readUInt16BE(offset + 5) };
    if (length < 2) break;
    offset += length;
  }
  throw new Error('Não foi possível ler as dimensões do contact sheet Novato.');
}
for (const [animation, definition] of Object.entries(novatoAssets)) {
  const metadata = JSON.parse(await readFile(path.join(novatoDirectory, definition.basename + '.json'), 'utf8'));
  const image = await readFile(path.join(novatoDirectory, definition.image));
  if (definition.image.endsWith('.jpg')) {
    if (image[0] !== 0xff || image[1] !== 0xd8) throw new Error('Contact sheet JPEG inválido: ' + definition.image);
    const size = jpegDimensions(image);
    if (size.width !== 2048 || size.height !== 2080) throw new Error('Dimensões inesperadas do contact sheet Novato.');
  } else if (image.toString('hex', 0, 8) !== '89504e470d0a1a0a' || image.readUInt32BE(16) !== 2048 || image.readUInt32BE(20) !== 2048) {
    throw new Error('Atlas PNG inválido ou com dimensões inesperadas: ' + definition.image);
  }
  if (definition.format === 'grab3d') {
    const grab = metadata.meta?.grab3d, clip = grab?.clips?.[0], directions = grab?.directions?.map(entry => entry.name) || [];
    if (!grab || grab.frameSize !== 256 || clip?.frames !== 8 || !Number.isFinite(clip.fps) || directions.length !== 8 || Object.keys(metadata.frames || {}).length !== 64) throw new Error('Metadados Grab3D inválidos da skin Novato: ' + animation);
    for (const direction of directions) {
      const frames = metadata.animations?.[clip.name + '_' + direction];
      if (!Array.isArray(frames) || frames.length !== 8) throw new Error('Sequência direcional incompleta: ' + animation + '/' + direction);
      for (const name of frames) {
        const rect = metadata.frames[name]?.frame;
        if (!rect || rect.w !== 256 || rect.h !== 256 || rect.x < 0 || rect.y < 0 || rect.x + rect.w > 2048 || rect.y + rect.h > 2048) throw new Error('Quadro Grab3D inválido: ' + animation + '/' + name);
      }
    }
  } else {
    if (metadata.grid?.rows !== 8 || metadata.grid?.cols !== 8 || metadata.grid?.cell_w !== 256 || metadata.grid?.cell_h !== 256 || metadata.frames?.length !== 64 || metadata.directions?.length !== 8) throw new Error('Metadados de grade inválidos da skin Novato: ' + animation);
    for (const record of metadata.frames) {
      const rect = record.rect;
      if (!rect || rect.w !== 256 || rect.h !== 256 || rect.x < 0 || rect.y < 0 || rect.x + rect.w > 2048 || rect.y + rect.h > 2048 || !Number.isFinite(record.pivot?.y)) throw new Error('Quadro de grade inválido: ' + animation);
    }
  }
}
console.log('Skin Novato validada: carta, retrato e quatro animações direcionais.');


const loboSpriteDirectory = 'public/assets/characters/sprites/skin-lobo';
const loboCardDirectory = 'public/assets/cards/skin';
for (const file of ['lobo-512x768.webp', 'lobo-perfil-1200x1575.webp']) {
  const bytes = await readFile(path.join(loboCardDirectory, file));
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Asset WebP inválido da skin Lobo Invernal: ' + file);
  }
}
const loboAtlasDefinitions = [
  { id: 'idle', json: 'lobo-parado-8x8-256.json', image: 'lobo-parado-8x8-256.png', width: 2048, height: 2048, frameHeight: 256 },
  { id: 'running', json: 'runfast-8x8-256-nitidez.json', image: 'lobo-corrida-8x8-2048.png', width: 2048, height: 2048, frameHeight: 256 },
  { id: 'combat', json: 'lobo-combate-8x8-256.json', image: 'lobo-combate-8x8-256.webp', width: 2048, height: 2048, frameHeight: 256 },
  { id: 'dying', json: 'lobo-morte-8x8.json', image: 'lobo-morte-8x8.png', width: 2048, height: 2040, frameHeight: 255 }
];
for (const definition of loboAtlasDefinitions) {
  const metadata = JSON.parse(await readFile(path.join(loboSpriteDirectory, definition.json), 'utf8'));
  const image = await readFile(path.join(loboSpriteDirectory, definition.image));
  if (definition.image.endsWith('.png')) {
    if (image.toString('hex', 0, 8) !== '89504e470d0a1a0a' ||
        image.readUInt32BE(16) !== definition.width ||
        image.readUInt32BE(20) !== definition.height) {
      throw new Error('Atlas PNG inválido da skin Lobo Invernal: ' + definition.image);
    }
  } else if (image.toString('ascii', 0, 4) !== 'RIFF' || image.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Atlas WebP inválido da skin Lobo Invernal: ' + definition.image);
  }
  if (metadata.meta?.size?.w !== definition.width ||
      metadata.meta?.size?.h !== definition.height ||
      !metadata.frames || Array.isArray(metadata.frames) ||
      Object.keys(metadata.frames).length !== 64) {
    throw new Error('Metadados/dimensões inválidos da skin Lobo Invernal: ' + definition.json);
  }
  const groups = new Map();
  if (definition.id === 'idle') {
    for (const [name, record] of Object.entries(metadata.frames)) {
      const match = /^dir_(\d+)_frame_(\d+)$/.exec(name);
      if (!match) throw new Error('Nome de quadro parado inválido: ' + name);
      const direction = Number(match[1]);
      if (direction < 0 || direction > 7) throw new Error('Direção parada inválida: ' + name);
      if (!groups.has(direction)) groups.set(direction, []);
      groups.get(direction).push({ index: Number(match[2]), record });
    }
  } else {
    const directionOrder = ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE'];
    const animations = Object.entries(metadata.animations || {});
    if (animations.length !== 8) throw new Error('O atlas deve declarar oito sequências: ' + definition.id);
    for (const [groupName, names] of animations) {
      const directionName = groupName.match(/_(S|SW|W|NW|N|NE|E|SE)$/)?.[1];
      const direction = directionOrder.indexOf(directionName);
      if (direction < 0 || groups.has(direction) || !Array.isArray(names)) {
        throw new Error('Grupo direcional inválido: ' + groupName);
      }
      groups.set(direction, names.map((name, index) => ({ index, record: metadata.frames[name] })));
    }
  }
  if (groups.size !== 8) throw new Error('A skin Lobo Invernal precisa de oito direções: ' + definition.id);
  for (const [direction, frames] of groups) {
    if (frames.length !== 8 || new Set(frames.map(frame => frame.index)).size !== 8) {
      throw new Error('A sequência deve ter oito quadros: ' + definition.id + '/d' + direction);
    }
    for (const { record } of frames) {
      const rect = record?.frame || record?.rect;
      if (!rect || rect.w !== 256 || rect.h !== definition.frameHeight ||
          rect.x < 0 || rect.y < 0 ||
          rect.x + rect.w > definition.width || rect.y + rect.h > definition.height) {
        throw new Error('Quadro fora do atlas da skin Lobo Invernal: ' + definition.id);
      }
    }
  }
}
console.log('Skin Lobo Invernal validada: carta, retrato e quatro atlas com oito direções.');


// Cartas finais das skins já animadas Skin 01 e Skin 02.
const skinCardAssets = ['skin-flamejante-690x1035-q90.webp', 'skin-slime-690x1035-q90.webp'];
for (const file of skinCardAssets) {
  const bytes = await readFile(path.join('public/assets/cards/skin', file));
  if (bytes.length < 1024 || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Carta de skin WebP inválida ou ausente: ' + file);
  }
}
console.log('Cartas Skin Flamejante e Skin Slime validadas.');
