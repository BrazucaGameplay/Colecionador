import { access, readFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getIslandCatalog, getIslandDefinition } from '../src/world/islands/IslandCatalog.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = resolve(projectRoot, 'public');

function readWebpTerrain(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Terreno não é um WebP válido: ' + label);
  }

  const chunk = buffer.toString('ascii', 12, 16);
  const dataOffset = 20;
  let width, height, hasAlpha;

  if (chunk === 'VP8X' && buffer.length >= dataOffset + 10) {
    width = 1 + buffer.readUIntLE(dataOffset + 4, 3);
    height = 1 + buffer.readUIntLE(dataOffset + 7, 3);
    hasAlpha = Boolean(buffer[dataOffset] & 0x10);
  } else if (chunk === 'VP8L' && buffer.length >= dataOffset + 5 && buffer[dataOffset] === 0x2f) {
    const b0 = buffer[dataOffset + 1];
    const b1 = buffer[dataOffset + 2];
    const b2 = buffer[dataOffset + 3];
    const b3 = buffer[dataOffset + 4];
    width = 1 + b0 + ((b1 & 0x3f) << 8);
    height = 1 + ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
    hasAlpha = Boolean(b3 & 0x10);
  } else {
    throw new Error('Cabeçalho WebP do terreno não suportado: ' + label);
  }

  if (!hasAlpha) throw new Error('Terreno precisa de canal alfa para gerar a área caminhável: ' + label);
  return { width, height };
}

async function requireAsset(asset, islandId, label) {
  if (!asset?.path || !asset.path.startsWith('assets/')) {
    throw new Error('Caminho de asset inválido em ' + islandId + ' (' + label + ').');
  }
  const absolutePath = resolve(publicRoot, asset.path);
  if (!absolutePath.startsWith(publicRoot + sep)) {
    throw new Error('Caminho de asset fora de public em ' + islandId + ': ' + asset.path);
  }
  try {
    await access(absolutePath);
  } catch {
    throw new Error('Asset ausente em ' + islandId + ' (' + label + '): public/' + asset.path);
  }
  return absolutePath;
}

for (const entry of getIslandCatalog().filter(item => item.available)) {
  const config = getIslandDefinition(entry.id);
  if (!config) throw new Error('Ilha disponível sem configuração: ' + entry.id);
  const terrainPath = await requireAsset(config.assets?.terrain, entry.id, 'terreno');
  const terrain = await readFile(terrainPath);
  const dimensions = readWebpTerrain(terrain, 'public/' + config.assets.terrain.path);

  const optionalAssets = [
    config.assets?.portal,
    ...(config.assets?.structures || []),
    ...(config.assets?.trees || [])
  ].filter(Boolean);
  for (const asset of optionalAssets) await requireAsset(asset, entry.id, 'asset complementar');

  console.log('Terreno de ' + entry.name + ' válido: ' + dimensions.width + ' × ' + dimensions.height + ' WebP com alfa.');
}
