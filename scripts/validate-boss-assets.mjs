import { readFile } from 'node:fs/promises';
import { SENTINELA_CAIDO_BOSS } from '../src/data/bosses/sentinela-caido.js';
function pngInfo(buffer, label) {
  if (buffer.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('PNG inválido: ' + label);
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20), colorType = buffer[25];
  let hasTransparency = colorType === 4 || colorType === 6, offset = 8;
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset), type = buffer.toString('ascii', offset + 4, offset + 8);
    if (type === 'tRNS') hasTransparency = true;
    offset += 12 + length; if (type === 'IEND') break;
  }
  if (!hasTransparency) throw new Error('Asset precisa de transparência alfa: ' + label);
  return { width, height };
}
const base = 'public/';
const cardPath = base + SENTINELA_CAIDO_BOSS.bestiary.cardAsset;
const card = await readFile(cardPath);
if (card[0] !== 0xff || card[1] !== 0xd8 || card[2] !== 0xff) throw new Error('Carta do Sentinela Caído precisa ser um JPEG válido: ' + cardPath);
const idlePath = base + SENTINELA_CAIDO_BOSS.assets.idle.south.path;
const idle = pngInfo(await readFile(idlePath), idlePath);
if (idle.width !== 68 || idle.height !== 68) throw new Error('Idle do Sentinela Caído deve ser 68 × 68.');
for (const [state, frames] of [['run', 8], ['combat', 16]]) {
  for (const [direction, asset] of Object.entries(SENTINELA_CAIDO_BOSS.assets[state])) {
    const path = base + asset.path, info = pngInfo(await readFile(path), path);
    if (info.height !== 68 || info.width !== frames * 68) throw new Error(state + '/' + direction + ' deve medir ' + (frames * 68) + ' × 68; encontrado ' + info.width + ' × ' + info.height);
  }
}
console.log('Carta e sprites do Sentinela Caído válidos.');