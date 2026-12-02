import { readFile } from 'node:fs/promises';

const cardPath = 'public/assets/cards/monsters/ogre/card.jpg';
const profilePath = 'public/assets/cards/monsters/ogre/ogro_clava.webp';
const MAX_BYTES = 1024 * 1024;

function jpegDimensions(buffer, label) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) throw new Error('JPEG inválido: ' + label);
  let offset = 2;
  while (offset + 4 < buffer.length) {
    if (buffer[offset] !== 0xff) { offset++; continue; }
    const marker = buffer[offset + 1];
    offset += 2;
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > buffer.length) break;
    const length = buffer.readUInt16BE(offset);
    if (length < 2 || offset + length > buffer.length) break;
    if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
      return { width: buffer.readUInt16BE(offset + 5), height: buffer.readUInt16BE(offset + 3) };
    }
    offset += length;
  }
  throw new Error('Não foi possível ler as dimensões JPEG: ' + label);
}

function webpDimensions(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('WebP inválido: ' + label);
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (data + size > buffer.length) break;
    if (type === 'VP8X' && size >= 10) {
      return { width: 1 + buffer.readUIntLE(data + 4, 3), height: 1 + buffer.readUIntLE(data + 7, 3) };
    }
    if (type === 'VP8 ' && size >= 10 && buffer[data + 3] === 0x9d && buffer[data + 4] === 0x01 && buffer[data + 5] === 0x2a) {
      return { width: buffer.readUInt16LE(data + 6) & 0x3fff, height: buffer.readUInt16LE(data + 8) & 0x3fff };
    }
    if (type === 'VP8L' && size >= 5 && buffer[data] === 0x2f) {
      const bits = buffer.readUInt32LE(data + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    offset = data + size + (size % 2);
  }
  throw new Error('Não foi possível ler as dimensões WebP: ' + label);
}

function assertAspect(dimensions, ratio, label) {
  const actual = dimensions.width / dimensions.height;
  if (Math.abs(actual - ratio) > 0.015) {
    throw new Error(label + ' deve respeitar proporção ' + ratio + '; encontrado ' + dimensions.width + ' × ' + dimensions.height);
  }
}

const card = await readFile(cardPath);
if (card.length > MAX_BYTES) throw new Error('Carta excede 1 MiB: ' + cardPath);
assertAspect(jpegDimensions(card, cardPath), 2 / 3, cardPath);

const profile = await readFile(profilePath);
if (profile.length > MAX_BYTES) throw new Error('Retrato excede 1 MiB: ' + profilePath);
assertAspect(webpDimensions(profile, profilePath), 16 / 21, profilePath);

console.log('Carta 2:3 e retrato de perfil 16:21 do Ogro da Clava válidos.');
