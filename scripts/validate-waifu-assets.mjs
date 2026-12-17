import { readFile } from 'node:fs/promises';
import { WAIFU_CATALOG } from '../src/data/waifus/catalog.js';

function dimensions(buffer, label) {
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buffer.subarray(0, 8).equals(pngSignature) && buffer.length >= 24) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < buffer.length) {
      if (buffer[offset] !== 0xff) { offset++; continue; }
      const marker = buffer[offset + 1];
      offset += 2;
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = buffer.readUInt16BE(offset);
      if (length < 2 || offset + length > buffer.length) break;
      if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
        return { width: buffer.readUInt16BE(offset + 5), height: buffer.readUInt16BE(offset + 3) };
      }
      offset += length;
    }
    throw new Error('Não foi possível ler as dimensões JPEG: ' + label);
  }
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Carta de waifu precisa ser um JPEG, PNG original ou WebP válido: ' + label);
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (type === 'VP8X' && size >= 10) {
      return { width: 1 + buffer.readUIntLE(start + 4, 3), height: 1 + buffer.readUIntLE(start + 7, 3) };
    }
    if (type === 'VP8L' && size >= 5 && buffer[start] === 0x2f) {
      const b1 = buffer[start + 1], b2 = buffer[start + 2], b3 = buffer[start + 3], b4 = buffer[start + 4];
      return {
        width: 1 + b1 + ((b2 & 0x3f) << 8),
        height: 1 + ((b2 >> 6) | (b3 << 2) | ((b4 & 0x0f) << 10))
      };
    }
    if (type === 'VP8 ' && size >= 10 && buffer[start + 3] === 0x9d && buffer[start + 4] === 0x01 && buffer[start + 5] === 0x2a) {
      return {
        width: buffer.readUInt16LE(start + 6) & 0x3fff,
        height: buffer.readUInt16LE(start + 8) & 0x3fff
      };
    }
    offset = start + size + (size % 2);
  }
  throw new Error('Não foi possível ler as dimensões WebP: ' + label);
}

for (const waifu of WAIFU_CATALOG) {
  const path = 'public/' + waifu.cardAsset;
  const info = dimensions(await readFile(path), path);
  if (info.width * 3 !== info.height * 2) {
    throw new Error('Carta de waifu deve manter proporção 2:3: ' + path + ' (' + info.width + ' × ' + info.height + ')');
  }
}
console.log('Cartas do catálogo de waifus válidas (proporção 2:3).');


function iconDimensions(buffer, label) {
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return dimensions(buffer, label);
  }
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buffer.subarray(0, 8).equals(pngSignature) && buffer.length >= 24) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  const svg = buffer.toString('utf8');
  if (/<svg\b/i.test(svg)) {
    const width = Number(svg.match(/\bwidth=["'](\d+(?:\.\d+)?)/i)?.[1]);
    const height = Number(svg.match(/\bheight=["'](\d+(?:\.\d+)?)/i)?.[1]);
    if (Number.isFinite(width) && Number.isFinite(height)) return { width, height };
  }
  throw new Error('Ícone de habilidade precisa ser PNG, WebP ou SVG válido: ' + label);
}

for (const waifu of WAIFU_CATALOG) {
  const iconAsset = waifu.activeAbility?.iconAsset;
  if (!iconAsset) continue;
  const path = 'public/' + iconAsset;
  const buffer = await readFile(path);
  if (buffer.length > 512 * 1024) throw new Error('Ícone de habilidade excede 512 KiB: ' + path);
  const info = iconDimensions(buffer, path);
  if (info.width < 64 || info.height < 64 || info.width > 1024 || info.height > 1024) {
    throw new Error('Ícone de habilidade deve ter dimensões entre 64 e 1024 px: ' + path);
  }
}
