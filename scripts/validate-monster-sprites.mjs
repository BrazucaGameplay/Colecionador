import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { MONSTER_DEFINITIONS } from '../src/data/monsters/index.js';

const directory = process.argv[2] || 'public/assets/monsters';
let enabledAssets = 0;

async function validateSheet(relative, pack) {
  const file = path.join(directory, relative);
  await access(file);
  const buffer = await readFile(file);
  if (buffer.toString('ascii', 1, 4) !== 'PNG') throw new Error('Spritesheet não é PNG válido: ' + relative);
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  const expectedWidth = pack.frameWidth * pack.frameCount;
  const expectedHeight = pack.frameHeight;
  if (width !== expectedWidth || height !== expectedHeight) {
    throw new Error('Dimensão inválida em ' + relative + ': esperado ' +
      expectedWidth + 'x' + expectedHeight + ', recebido ' + width + 'x' + height);
  }
}

for (const definition of Object.values(MONSTER_DEFINITIONS)) {
  if (!definition.visual?.enabled) continue;
  for (const pack of Object.values(definition.visual.animations || {})) {
    if (pack.directionFiles) {
      for (const file of Object.values(pack.directionFiles)) {
        const relative = path.posix.join(pack.path.replace(/^assets\/monsters\//, ''), file);
        await validateSheet(relative, pack);
        enabledAssets += 1;
      }
      continue;
    }
    const relative = pack.path.replace(/^assets\/monsters\//, '');
    const file = path.join(directory, relative);
    await access(file);
    if (pack.frameWidth && pack.frameHeight) {
      const buffer = await readFile(file);
      if (buffer.toString('ascii', 1, 4) !== 'PNG') throw new Error('Spritesheet não é PNG válido: ' + relative);
      const width = buffer.readUInt32BE(16);
      const height = buffer.readUInt32BE(20);
      const expectedWidth = pack.frameWidth * pack.frameCount;
      const expectedHeight = pack.frameHeight * Object.keys(pack.directionRows || {}).length;
      if (width !== expectedWidth || height !== expectedHeight) {
        throw new Error('Dimensão inválida em ' + relative + ': esperado ' +
          expectedWidth + 'x' + expectedHeight + ', recebido ' + width + 'x' + height);
      }
    }
    enabledAssets += 1;
  }
}
console.log(enabledAssets
  ? 'Assets de monstros encontrados e dimensões conferidas: ' + enabledAssets + ' imagens.'
  : 'Nenhum asset de monstro habilitado; validação de arquivos ignorada.');
