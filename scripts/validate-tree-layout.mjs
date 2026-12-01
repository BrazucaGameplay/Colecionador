import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const layoutPath = 'src/world/map-layout/island-01.js';
const shapePath = 'src/world/IslandShape.js';
const terrainPath = 'public/assets/world/terrain/ilha_terreno.webp';
const swampTerrainPath = 'public/assets/world/islands/island-02/terrain.webp';
const swampPortalPath = 'public/assets/world/islands/island-02/portal_pedra_525.webp';
const outputPath = 'src/world/map-layout/island-01.validated.json';
const [layout, shape, terrain, swampTerrain, swampPortal] = await Promise.all([
  readFile(layoutPath, 'utf8'),
  readFile(shapePath, 'utf8'),
  readFile(terrainPath),
  readFile(swampTerrainPath),
  readFile(swampPortalPath)
]);

function readWebPInfo(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('O terreno do Pântano das Brumas precisa ser um WebP válido.');
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (data + size > buffer.length) break;
    if (type === 'VP8X' && size >= 10) {
      return {
        width: 1 + buffer.readUIntLE(data + 4, 3),
        height: 1 + buffer.readUIntLE(data + 7, 3),
        alpha: (buffer[data] & 0x10) !== 0
      };
    }
    if (type === 'VP8L' && size >= 5 && buffer[data] === 0x2f) {
      const bits = buffer.readUInt32LE(data + 1);
      return {
        width: 1 + (bits & 0x3fff),
        height: 1 + ((bits >>> 14) & 0x3fff),
        alpha: ((bits >>> 28) & 1) !== 0
      };
    }
    offset = data + size + (size % 2);
  }
  throw new Error('Não foi possível ler dimensões e canal alfa do terreno do Pântano.');
}

const swampInfo = readWebPInfo(swampTerrain);
if (swampPortal.toString('ascii', 0, 4) !== 'RIFF' || swampPortal.toString('ascii', 8, 12) !== 'WEBP') {
  throw new Error('O portal de pedra do Pântano precisa ser um WebP válido.');
}
if (swampPortal.byteLength === 0) throw new Error('O asset do portal do Pântano está vazio.');
if (swampInfo.width !== 3072 || swampInfo.height !== 3072) {
  throw new Error('O terreno do Pântano deve medir 3072 × 3072; encontrado ' + swampInfo.width + ' × ' + swampInfo.height + '.');
}
if (!swampInfo.alpha) throw new Error('O terreno do Pântano precisa preservar o canal alfa para a máscara caminhável.');
if (swampTerrain.byteLength > 8 * 1024 * 1024) {
  throw new Error('O terreno do Pântano excede o limite de 8 MiB (' + (swampTerrain.byteLength / 1024 / 1024).toFixed(2) + ' MiB).');
}

function readNumber(source, name) {
  const match = source.match(new RegExp(name + ':\\s*(\\d+(?:\\.\\d+)?)'));
  if (!match) throw new Error('Não foi possível ler ' + name + ' de IslandShape.js');
  return Number(match[1]);
}

const centerX = readNumber(shape, 'centerX');
const centerY = readNumber(shape, 'centerY');
const boundaryRadius = readNumber(shape, 'baseRadius') - readNumber(shape, 'inset');
const treeIds = [];
const seen = new Set();
for (const line of layout.split(/\r?\n/)) {
  const idMatch = line.match(/^\s*\{ id: '([^']+)'/);
  if (!idMatch) continue;
  const id = idMatch[1];
  const x = Number(line.match(/\bx: (\d+)/)?.[1]);
  const y = Number(line.match(/\by: (\d+)/)?.[1]);
  const height = Number(line.match(/\btargetHeight: (\d+)/)?.[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(height)) {
    throw new Error('Definição incompleta da árvore: ' + id);
  }
  if (seen.has(id)) throw new Error('ID de árvore duplicado: ' + id);
  seen.add(id);
  // A silhueta usa uma elipse conservadora incluindo copa, tronco e margem.
  const radiusX = height * 0.43 + 24;
  const radiusY = height * 0.47 + 24;
  const treeCenterY = y - height * 0.52;
  for (const ring of [0.55, 0.82, 1]) {
    const count = ring === 1 ? 16 : 8;
    for (let index = 0; index < count; index++) {
      const angle = index / count * Math.PI * 2;
      const sampleX = x + Math.cos(angle) * radiusX * ring;
      const sampleY = treeCenterY + Math.sin(angle) * radiusY * ring;
      if (Math.hypot(sampleX - centerX, sampleY - centerY) > boundaryRadius) {
        throw new Error('Árvore fora da ilha: ' + id + ' (x=' + x + ', y=' + y + ')');
      }
    }
  }
  treeIds.push(id);
}
if (!treeIds.length) throw new Error('Nenhuma árvore encontrada no layout.');
const manifest = {
  validatorVersion: 1,
  treeIds,
  terrainSha256: createHash('sha256').update(terrain).digest('hex'),
  layoutSha256: createHash('sha256').update(layout).digest('hex')
};
await writeFile(outputPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('Layout de árvores validado no build: ' + treeIds.length + ' posições; Pântano validado: ' + swampInfo.width + ' × ' + swampInfo.height + ', alfa=' + swampInfo.alpha + ', terreno=' + (swampTerrain.byteLength / 1024 / 1024).toFixed(2) + ' MiB, portal WebP=' + (swampPortal.byteLength / 1024).toFixed(1) + ' KiB; hashes do terreno e do layout registrados.');
