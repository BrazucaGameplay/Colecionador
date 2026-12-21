import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const layoutPath = 'src/world/map-layout/island-01.js';
const shapePath = 'src/world/IslandShape.js';
const terrainPath = 'public/assets/world/terrain/terreno-floresta.webp';
const swampTerrainPath = 'public/assets/world/islands/island-02/terrain.webp';
const swampPortalPath = 'public/assets/world/islands/island-02/portal_pedra_525.webp';
const swampStructurePaths = [
  'public/assets/world/islands/island-02/montanha_pedras_525.webp',
  'public/assets/world/islands/island-02/caverna_musgo_525.webp',
  'public/assets/world/islands/island-02/portal_cranio_525.webp',
  'public/assets/world/vegetation/arvore_seca_webp_384.webp',
  'public/assets/world/islands/island-02/estatua_hq_1024x1536.webp'
];
const { ISLAND_02_LAYOUT } = await import('../src/world/map-layout/island-02.js');
const outputPath = 'src/world/map-layout/island-01.validated.json';
const [layout, shape, terrain, swampTerrain, swampPortal, ...swampStructures] = await Promise.all([
  readFile(layoutPath, 'utf8'),
  readFile(shapePath, 'utf8'),
  readFile(terrainPath),
  readFile(swampTerrainPath),
  readFile(swampPortalPath),
  ...swampStructurePaths.map(path => readFile(path))
]);

function readWebPInfo(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('O terreno do Cordilheira Nefasta precisa ser um WebP válido.');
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
  throw new Error('Não foi possível ler dimensões e canal alfa do terreno da Cordilheira.');
}

const swampInfo = readWebPInfo(swampTerrain);
if (swampPortal.toString('ascii', 0, 4) !== 'RIFF' || swampPortal.toString('ascii', 8, 12) !== 'WEBP') {
  throw new Error('O portal de pedra da Cordilheira precisa ser um WebP válido.');
}
if (swampPortal.byteLength === 0) throw new Error('O asset do portal da Cordilheira está vazio.');
const uniqueSwampAssetCount = new Set(ISLAND_02_LAYOUT.map(item => item.assetKey)).size;
if (swampStructures.length !== uniqueSwampAssetCount) {
  throw new Error('Cada asset único usado pelas estruturas da Cordilheira precisa ter um arquivo validado.');
}
for (let index = 0; index < swampStructures.length; index++) {
  const asset = swampStructures[index];
  const info = readWebPInfo(asset);
  if (!info.alpha) throw new Error('Estrutura da Cordilheira sem canal alfa: ' + swampStructurePaths[index]);
  if (asset.byteLength > 8 * 1024 * 1024) throw new Error('Estrutura da Cordilheira excede 8 MiB: ' + swampStructurePaths[index]);
}
const structureIds = new Set();
for (const item of ISLAND_02_LAYOUT) {
  if (structureIds.has(item.id)) throw new Error('ID de estrutura duplicado na Cordilheira: ' + item.id);
  structureIds.add(item.id);
  if (!Number.isFinite(item.x) || !Number.isFinite(item.y) || item.x < 0 || item.x > 3072 || item.y < 0 || item.y > 3072) {
    throw new Error('Estrutura fora do mundo da Cordilheira: ' + item.id);
  }
}
if (swampInfo.width !== 3072 || swampInfo.height !== 3072) {
  throw new Error('O terreno da Cordilheira deve medir 3072 × 3072; encontrado ' + swampInfo.width + ' × ' + swampInfo.height + '.');
}
if (!swampInfo.alpha) throw new Error('O terreno da Cordilheira precisa preservar o canal alfa para a máscara caminhável.');
if (swampTerrain.byteLength > 8 * 1024 * 1024) {
  throw new Error('O terreno da Cordilheira excede o limite de 8 MiB (' + (swampTerrain.byteLength / 1024 / 1024).toFixed(2) + ' MiB).');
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
console.log('Layout de árvores validado no build: ' + treeIds.length + ' posições; Cordilheira validada: ' + swampInfo.width + ' × ' + swampInfo.height + ', alfa=' + swampInfo.alpha + ', terreno=' + (swampTerrain.byteLength / 1024 / 1024).toFixed(2) + ' MiB, portal WebP=' + (swampPortal.byteLength / 1024).toFixed(1) + ' KiB; estruturas=' + swampStructures.length + '; hashes do terreno e do layout registrados.');
