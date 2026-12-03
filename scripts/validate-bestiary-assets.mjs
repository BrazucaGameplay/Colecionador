import { readFile } from 'node:fs/promises';

const cardPaths = [
  { path: 'public/assets/cards/monsters/orc/orc.jpg', label: 'Orc' },
  { path: 'public/assets/cards/monsters/slime/slime.jpg', label: 'Slime' },
  { path: 'public/assets/cards/monsters/goblin/goblin.jpg', label: 'Goblin' }
];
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

for (const item of cardPaths) {
  const card = await readFile(item.path);
  if (card.length > MAX_BYTES) throw new Error('Carta excede 1 MiB: ' + item.path);
  const dimensions = jpegDimensions(card, item.path);
  if (Math.abs(dimensions.width / dimensions.height - 2 / 3) > 0.015) {
    throw new Error('Carta do ' + item.label + ' deve respeitar proporção 2:3; encontrado ' + dimensions.width + ' × ' + dimensions.height);
  }
  console.log('Carta JPG do ' + item.label + ' válida: ' + dimensions.width + ' × ' + dimensions.height + '.');
}
