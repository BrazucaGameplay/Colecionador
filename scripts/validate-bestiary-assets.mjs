import { readFile } from 'node:fs/promises';

const cardPath = 'public/assets/cards/monsters/ogre/ogro_clava.webp';
const MAX_BYTES = 1024 * 1024;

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

const card = await readFile(cardPath);
if (card.length > MAX_BYTES) throw new Error('Carta excede 1 MiB: ' + cardPath);
const dimensions = webpDimensions(card, cardPath);
if (Math.abs(dimensions.width / dimensions.height - 2 / 3) > 0.015) {
  throw new Error('Carta do Ogro deve respeitar proporção 2:3; encontrado ' + dimensions.width + ' × ' + dimensions.height);
}
console.log('Carta WebP original do Ogro da Clava válida: ' + dimensions.width + ' × ' + dimensions.height + '.');
