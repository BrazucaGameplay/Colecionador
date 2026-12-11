import { readdir, readFile } from 'node:fs/promises';
import { ITEM_CATALOG } from '../src/data/items/catalog.js';

const ITEMS_DIRECTORY = 'public/assets/items';
const MAX_BYTES = 2 * 1024 * 1024;

function webpDimensions(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('O asset de item deve ser WebP: ' + label);
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (data + size > buffer.length) break;
    if (type === 'VP8X' && size >= 10) return { width: 1 + buffer.readUIntLE(data + 4, 3), height: 1 + buffer.readUIntLE(data + 7, 3) };
    if (type === 'VP8 ' && size >= 10 && buffer[data + 3] === 0x9d && buffer[data + 4] === 0x01 && buffer[data + 5] === 0x2a) {
      return { width: buffer.readUInt16LE(data + 6) & 0x3fff, height: buffer.readUInt16LE(data + 8) & 0x3fff };
    }
    if (type === 'VP8L' && size >= 5 && buffer[data] === 0x2f) {
      const b1 = buffer[data + 1], b2 = buffer[data + 2], b3 = buffer[data + 3], b4 = buffer[data + 4];
      return { width: 1 + b1 + ((b2 & 0x3f) << 8), height: 1 + ((b2 >> 6) & 0x03) + (b3 << 2) + ((b4 & 0x0f) << 10) };
    }
    offset = data + size + (size % 2);
  }
  throw new Error('Não foi possível ler as dimensões WebP: ' + label);
}

const entries = await readdir(ITEMS_DIRECTORY, { withFileTypes: true });
const files = entries.filter(entry => entry.isFile()).map(entry => entry.name);
if (!files.length) throw new Error('Nenhum asset de item encontrado em ' + ITEMS_DIRECTORY);

for (const fileName of files) {
  if (!/^[a-z0-9-]+\.webp$/.test(fileName)) throw new Error('Nome de asset de item inválido: ' + fileName);
  const path = ITEMS_DIRECTORY + '/' + fileName;
  const image = await readFile(path);
  if (image.length > MAX_BYTES) throw new Error('Asset de item excede 2 MiB: ' + path);
  const dimensions = webpDimensions(image, path);
  if (Math.abs(dimensions.width / dimensions.height - 2 / 3) > 0.015) {
    throw new Error('Asset de item deve respeitar proporção 2:3; encontrado ' + dimensions.width + ' × ' + dimensions.height + ' em ' + path);
  }
}

for (const item of Object.values(ITEM_CATALOG)) {
  const relative = item.iconAsset;
  if (!relative || !relative.startsWith('assets/items/') || relative.includes('..')) {
    throw new Error('Item sem caminho de arte válido: ' + item.id);
  }
  const fileName = relative.slice('assets/items/'.length);
  if (!files.includes(fileName)) throw new Error('Arte não encontrada para o item ' + item.id + ': public/' + relative);
}

console.log('Assets WebP de itens validados: ' + files.length + '.');
