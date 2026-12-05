import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { MONSTER_DEFINITIONS } from '../src/data/monsters/index.js';

const directory = process.argv[2] || 'public/assets/monsters';
let enabledAssets = 0;

function imageDimensions(buffer, relative) {
  if (buffer.toString('ascii', 1, 4) === 'PNG') {
    return { format: 'PNG', width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }

  if (buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP') {
    let offset = 12;
    while (offset + 8 <= buffer.length) {
      const type = buffer.toString('ascii', offset, offset + 4);
      const size = buffer.readUInt32LE(offset + 4);
      const data = offset + 8;
      if (data + size > buffer.length) break;

      if (type === 'VP8X' && size >= 10) {
        return {
          format: 'WebP',
          width: 1 + buffer.readUIntLE(data + 4, 3),
          height: 1 + buffer.readUIntLE(data + 7, 3)
        };
      }
      if (type === 'VP8 ' && size >= 10 &&
          buffer[data + 3] === 0x9d && buffer[data + 4] === 0x01 && buffer[data + 5] === 0x2a) {
        return {
          format: 'WebP',
          width: buffer.readUInt16LE(data + 6) & 0x3fff,
          height: buffer.readUInt16LE(data + 8) & 0x3fff
        };
      }
      if (type === 'VP8L' && size >= 5 && buffer[data] === 0x2f) {
        const b1 = buffer[data + 1], b2 = buffer[data + 2];
        const b3 = buffer[data + 3], b4 = buffer[data + 4];
        return {
          format: 'WebP',
          width: 1 + b1 + ((b2 & 0x3f) << 8),
          height: 1 + ((b2 >> 6) & 0x03) + (b3 << 2) + ((b4 & 0x0f) << 10)
        };
      }
      offset = data + size + (size % 2);
    }
  }
  throw new Error('Formato de imagem inválido ou não suportado: ' + relative);
}

async function validateSheet(relative, pack) {
  const file = path.join(directory, relative);
  await access(file);
  const dimensions = imageDimensions(await readFile(file), relative);
  const expectedWidth = pack.frameWidth * pack.frameCount;
  const expectedRows = pack.sheetRows || (pack.directionRows ? Object.keys(pack.directionRows).length : 1);
  const expectedHeight = pack.frameHeight * expectedRows;
  if (dimensions.width !== expectedWidth || dimensions.height !== expectedHeight) {
    throw new Error('Dimensão inválida em ' + relative + ': esperado ' +
      expectedWidth + 'x' + expectedHeight + ', recebido ' +
      dimensions.width + 'x' + dimensions.height);
  }
}

for (const definition of Object.values(MONSTER_DEFINITIONS)) {
  if (!definition.visual?.enabled) continue;
  const animations = Object.values(definition.visual.animations || {});
  for (const pack of animations) {
    if (pack.staticFrame) {
      const sourcePack = animations.find(candidate =>
        candidate !== pack &&
        candidate.key === pack.key &&
        typeof candidate.path === 'string' &&
        candidate.frameWidth > 0 &&
        candidate.frameHeight > 0 &&
        candidate.frameCount > 0
      );
      if (!sourcePack) {
        throw new Error('Quadro estático sem spritesheet de origem: ' + definition.id + '/' + pack.id);
      }
      if (pack.frameCount !== sourcePack.frameCount) {
        throw new Error('Quantidade de quadros incompatível no estado estático: ' + definition.id + '/' + pack.id);
      }
      const sourceRows = sourcePack.sheetRows ||
        (sourcePack.directionRows ? Math.max(...Object.values(sourcePack.directionRows)) + 1 : 1);
      for (const [direction, row] of Object.entries(pack.directionRows || {})) {
        if (!Number.isInteger(row) || row < 0 || row >= sourceRows) {
          throw new Error('Linha direcional inválida no estado estático: ' + definition.id + '/' + direction);
        }
      }
      const relative = sourcePack.path.replace(/^assets\\/monsters\\//, '');
      await validateSheet(relative, sourcePack);
      continue;
    }
    if (pack.directionFiles) {
      if (typeof pack.path !== 'string') {
        throw new Error('Caminho ausente no pacote direcional: ' + definition.id + '/' + pack.id);
      }
      for (const file of Object.values(pack.directionFiles)) {
        const relative = path.posix.join(pack.path.replace(/^assets\\/monsters\\//, ''), file);
        await validateSheet(relative, pack);
        enabledAssets += 1;
      }
      continue;
    }
    if (typeof pack.path !== 'string') {
      throw new Error('Caminho ausente no pacote de animação: ' + definition.id + '/' + pack.id);
    }
    const relative = pack.path.replace(/^assets\\/monsters\\//, '');
    const file = path.join(directory, relative);
    await access(file);
    if (pack.frameWidth && pack.frameHeight) await validateSheet(relative, pack);
    else imageDimensions(await readFile(file), relative);
    enabledAssets += 1;
  }
}
console.log(enabledAssets
  ? 'Assets de monstros encontrados e dimensões conferidas: ' + enabledAssets + ' imagens.'
  : 'Nenhum asset de monstro habilitado; validação de arquivos ignorada.');
