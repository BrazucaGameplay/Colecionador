import { access, readFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getIslandCatalog, getIslandDefinition } from '../src/world/islands/IslandCatalog.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = resolve(projectRoot, 'public');

const WORLD_BACKGROUND_TEXTURE = 'assets/world/terrain/textura_nuvens_seamless_512.webp';
const worldBackgroundPath = await requireAsset({ path: WORLD_BACKGROUND_TEXTURE }, 'world', 'fundo de nuvens');
const worldBackgroundInfo = readWebpInfo(await readFile(worldBackgroundPath), 'public/' + WORLD_BACKGROUND_TEXTURE);
if (worldBackgroundInfo.width !== 512 || worldBackgroundInfo.height !== 512) {
  throw new Error('A textura de fundo de nuvens deve medir 512 × 512: ' + WORLD_BACKGROUND_TEXTURE);
}

const ISLAND_TELEPORT_ICONS = Object.freeze({
  'island-07': 'assets/ui/ícones_planetas/base-624x156.webp',
  'island-01': 'assets/ui/ícones_planetas/floresta-dos-novatos-624x156.webp',
  'island-02': 'assets/ui/ícones_planetas/cordilheira-nefasta-624x156.webp',
  'island-03': 'assets/ui/ícones_planetas/pantano-do-vigia-624x156.webp',
  'island-04': 'assets/ui/ícones_planetas/glacial-boss-624x156.webp',
  'island-05': 'assets/ui/ícones_planetas/masmorra-glacial-tharion-624x156-1.webp',
  'island-06': 'assets/ui/ícones_planetas/bosque-do-guardiao-624x156.webp'
});

function readPngInfo(buffer, label) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(signature)) throw new Error('Asset não é um PNG válido: ' + label);
  const colorType = buffer[25];
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), hasAlpha: colorType === 4 || colorType === 6 };
}

function readWebpInfo(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Asset não é um WebP válido: ' + label);
  }
  const chunk = buffer.toString('ascii', 12, 16);
  const dataOffset = 20;
  let width, height, hasAlpha;
  if (chunk === 'VP8X' && buffer.length >= dataOffset + 10) {
    width = 1 + buffer.readUIntLE(dataOffset + 4, 3);
    height = 1 + buffer.readUIntLE(dataOffset + 7, 3);
    hasAlpha = Boolean(buffer[dataOffset] & 0x10);
  } else if (chunk === 'VP8L' && buffer.length >= dataOffset + 5 && buffer[dataOffset] === 0x2f) {
    const b0 = buffer[dataOffset + 1], b1 = buffer[dataOffset + 2], b2 = buffer[dataOffset + 3], b3 = buffer[dataOffset + 4];
    width = 1 + b0 + ((b1 & 0x3f) << 8);
    height = 1 + ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
    hasAlpha = Boolean(b3 & 0x10);
  } else if (chunk === 'VP8 ' && buffer.length >= dataOffset + 10 &&
      buffer[dataOffset + 3] === 0x9d && buffer[dataOffset + 4] === 0x01 && buffer[dataOffset + 5] === 0x2a) {
    width = buffer.readUInt16LE(dataOffset + 6) & 0x3fff;
    height = buffer.readUInt16LE(dataOffset + 8) & 0x3fff;
    hasAlpha = false;
  } else throw new Error('Cabeçalho WebP não suportado: ' + label);
  return { width, height, hasAlpha };
}

function isPointInsidePolygon(x, y, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    const intersects = ((yi > y) !== (yj > y)) &&
      (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersects) inside = !inside;
  }
  return inside;
}

async function requireAsset(asset, islandId, label) {
  if (!asset?.path || !asset.path.startsWith('assets/')) throw new Error('Caminho de asset inválido em ' + islandId + ' (' + label + ').');
  const absolutePath = resolve(publicRoot, asset.path);
  if (!absolutePath.startsWith(publicRoot + sep)) throw new Error('Caminho de asset fora de public em ' + islandId + ': ' + asset.path);
  try { await access(absolutePath); } catch { throw new Error('Asset ausente em ' + islandId + ' (' + label + '): public/' + asset.path); }
  return absolutePath;
}

for (const entry of getIslandCatalog().filter(item => item.available)) {
  const iconPath = ISLAND_TELEPORT_ICONS[entry.id];
  if (!iconPath) throw new Error('Ícone de teletransporte não registrado: ' + entry.id);
  const iconAbsolutePath = await requireAsset({ path: iconPath }, entry.id, 'ícone do teletransporte');
  const iconInfo = readWebpInfo(await readFile(iconAbsolutePath), 'public/' + iconPath);
  if (iconInfo.width !== 624 || iconInfo.height !== 156) {
    throw new Error('Ícone do teletransporte deve medir 624 × 156: ' + iconPath);
  }
  const config = getIslandDefinition(entry.id);
  if (!config) throw new Error('Destino disponível sem configuração: ' + entry.id);
  const terrainPath = await requireAsset(config.assets?.terrain, entry.id, 'terreno');
  const terrain = readWebpInfo(await readFile(terrainPath), 'public/' + config.assets.terrain.path);
  if (!terrain.hasAlpha) throw new Error('Terreno precisa de canal alfa para gerar a área caminhável: ' + entry.id);

  const optionalAssets = [config.assets?.portal, ...(config.assets?.terrainExtensions || []), ...(config.assets?.structures || []), ...(config.assets?.trees || [])].filter(Boolean);
  for (const asset of optionalAssets) await requireAsset(asset, entry.id, 'asset complementar');
  if (entry.id === 'island-04') {
    const portal = config.assets?.portal;
    const portalPath = await requireAsset(portal, entry.id, 'portal animado');
    const portalInfo = readPngInfo(await readFile(portalPath), 'public/' + portal.path);
    if (portalInfo.width !== 1728 || portalInfo.height !== 192 || portal.frameWidth !== 192 || portal.frameHeight !== 192 || portal.frameCount !== 9) {
      throw new Error('O portal animado da região Glacial deve ser uma spritesheet PNG de 1728 × 192, com nove quadros de 192 × 192.');
    }
    if (config.interactions?.islandHub?.type !== 'portal') throw new Error('A região Glacial deve possuir interação configurada para o portal.');
  }

  for (const extension of config.assets?.terrainExtensions || []) {
    const absolutePath = await requireAsset(extension, entry.id, 'extensão de terreno');
    const info = readWebpInfo(await readFile(absolutePath), 'public/' + extension.path);
    if (!info.hasAlpha) throw new Error('Extensão de terreno precisa de canal alfa em ' + entry.id + ': ' + extension.path);
    if (!Number.isFinite(extension.x) || !Number.isFinite(extension.y) || !(extension.width > 0) || !(extension.height > 0) || extension.x < 0 || extension.y < 0 || extension.x + extension.width > config.world.width || extension.y + extension.height > config.world.height) {
      throw new Error('Posicionamento inválido para extensão de terreno em ' + entry.id + ': ' + extension.key);
    }
    if (entry.id === 'island-03' && (info.width !== 1084 || info.height !== 1451)) throw new Error('A extensão norte da Pântano dos Olhos deve medir 1084 × 1451: ' + extension.path);
  }

  if (entry.id === 'island-06') {
    const placement = config.terrainPlacement;
    const counts = key => (config.treeLayout || []).filter(item => item.assetKey === key).length;
    const bridge = config.interactions?.islandHub;
    if (terrain.width !== 1200 || terrain.height !== 1054 || config.world.width !== 4096 || config.world.height !== 3598 ||
        placement?.x !== 0 || placement?.y !== 0 || placement?.width !== 4096 || placement?.height !== 3598) {
      throw new Error('O Bosque do Guardião deve preservar o terreno original 1200 × 1054, proporcional ao mundo 4096 × 3598.');
    }
    if (config.assets?.portal || bridge?.type !== 'bridge' ||
        Math.hypot(bridge.approach.x - bridge.x, bridge.approach.y - bridge.y) > bridge.activationRange) {
      throw new Error('O Bosque do Guardião deve usar a ponte como saída, sem portal, com aproximação dentro do alcance.');
    }
    if (config.treeLayout?.length !== 9 || config.assets?.trees?.length !== 3 ||
        config.treeLayout.some(item => !config.validatedTreeIds.includes(item.id)) ||
        counts('tree-bosque-autumn') !== 3 || counts('tree-bosque-purple') !== 3 || counts('tree-bosque-yellow') !== 3) {
      throw new Error('O Bosque do Guardião deve possuir exatamente três árvores de cada uma das três espécies visuais.');
    }
    if (config.structureLayout?.length !== 1 || config.assets?.structures?.length !== 1 ||
        config.structureLayout[0].assetKey !== 'island-06-bosque-log' || config.assets.structures[0].key !== 'island-06-bosque-log' ||
        config.navigationObstacles?.length !== 3 || config.spawnZones?.length !== 0) {
      throw new Error('O Bosque do Guardião deve possuir um tronco, três obstáculos de água e nenhuma zona de monstros nesta etapa.');
    }
    for (const obstacle of config.navigationObstacles) {
      if (!Number.isFinite(obstacle.x) || !Number.isFinite(obstacle.y) || !(obstacle.radiusX > 0) || !(obstacle.radiusY > 0) ||
          obstacle.x - obstacle.radiusX < 0 || obstacle.y - obstacle.radiusY < 0 ||
          obstacle.x + obstacle.radiusX > config.world.width || obstacle.y + obstacle.radiusY > config.world.height) {
        throw new Error('Obstáculo de água fora dos limites da Bosque do Guardião.');
      }
    }
  }

  const layout = config.structureLayout || []
  const assetKeys = new Set((config.assets?.structures || []).map(asset => asset.key));
  const ids = new Set();
  for (const item of layout) {
    if (!item?.id || ids.has(item.id)) throw new Error('ID de estrutura ausente ou duplicado em ' + entry.id + ': ' + item?.id);
    ids.add(item.id);
    if (!assetKeys.has(item.assetKey)) throw new Error('Estrutura sem asset registrado em ' + entry.id + ': ' + item.id);
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y) || item.x < 0 || item.x > config.world.width || item.y < 0 || item.y > config.world.height) {
      throw new Error('Estrutura fora dos limites do mundo em ' + entry.id + ': ' + item.id);
    }
    if (entry.id === 'island-04') {
    const expected = new Map([
      ['island-04-fortress', 1],
      ['island-04-ice-hand', 1],
      ['island-04-snow-pine', 4],
      ['island-04-snow-log', 5],
      ['island-04-dry-bush', 5],
      ['island-04-snow-rock', 5],
      ['island-04-ice-well', 5],
      ['island-04-crystal-l3', 2]
    ]);
    if (layout.length !== 28 || assetKeys.size !== expected.size) {
      throw new Error('A região Glacial deve possuir 29 instâncias e nove assets decorativos registrados.');
    }
    const placement = config.terrainPlacement;
    if (config.world.width !== 6000 || config.world.height !== 10800 ||
        config.shape?.centerX !== 3000 || config.shape?.centerY !== 5400 ||
        placement?.x !== 0 || placement?.y !== 2400 ||
        placement?.width !== 6000 || placement?.height !== 6000 ||
        placement.y !== 2400 || placement.y + placement.height !== 8400 ||
        config.world.height - (placement.y + placement.height) !== 2400) {
      throw new Error('A região Glacial deve manter o terreno 6000 × 6000 em Y=2400, centralizado no mundo 6000 × 10800, com 2400 unidades de oceano abaixo.');
    }
    if (!config.spawn || config.spawn.y < placement.y || config.spawn.y > placement.y + placement.height ||
        layout.some(item => item.y < placement.y || item.y > placement.y + placement.height)) {
      throw new Error('Spawn e demais estruturas devem permanecer sobre a área vertical do terreno glacial.');
    }
    for (const [key, count] of expected) {
      if (!assetKeys.has(key) || layout.filter(item => item.assetKey === key).length !== count) {
        throw new Error('Quantidade de estruturas inválida na região Glacial: ' + key);
      }
    }
    const wells = layout.filter(item => item.assetKey === 'island-04-ice-well');
    if (wells.length !== 5 || wells.some(item =>
      item.targetHeight !== 460 || item.depthRole !== 'ground' || item.collision !== undefined
    )) {
      throw new Error('Os cinco poços da região Glacial devem ser decoração de chão, sem colisão e com altura visual 460.');
    }
  }

  if (entry.id === 'island-03') {
      const collision = item.collision;
      if (collision?.type !== 'rectangle' ||
          !(Number(collision.halfWidth) > 0) ||
          !(Number(collision.halfHeight) > 0) ||
          !Number.isFinite(collision.offsetY) ||
          Math.abs(collision.offsetY + item.targetHeight / 2) > 0.001 ||
          Math.abs(collision.halfWidth - item.targetHeight / 2) > 0.001 ||
          Math.abs(collision.halfHeight - item.targetHeight / 2) > 0.001) {
        throw new Error('Colisão retangular não corresponde à área visual da estrutura do Pântano dos Olhos: ' + item.id);
      }
    }
  }

  for (const asset of config.assets?.structures || []) {
    const absolutePath = await requireAsset(asset, entry.id, 'estrutura');
    const structureBytes = await readFile(absolutePath);
    const info = asset.path.toLowerCase().endsWith('.png')
      ? readPngInfo(structureBytes, 'public/' + asset.path)
      : readWebpInfo(structureBytes, 'public/' + asset.path);
    if (!info.hasAlpha) throw new Error('Estrutura sem canal alfa em ' + entry.id + ': ' + asset.path);
    if (entry.id === 'island-03' && (info.width !== 256 || info.height !== 256)) throw new Error('Os assets decorativos da Pântano dos Olhos devem medir 256 × 256: ' + asset.path);
  }


  if (entry.id === 'island-04' && config.assets.structures.some(asset => asset.path.endsWith('/dungeon_glacial.webp'))) {
    throw new Error('O asset da Dungeon Glacial deve estar fora da região Glacial após a transferência.');
  }

  if (entry.id === 'island-05') {
    const placement = config.terrainPlacement;
    const portal = config.assets?.portal;
    const portalPath = await requireAsset(portal, entry.id, 'portal animado');
    const portalInfo = readPngInfo(await readFile(portalPath), 'public/' + portal.path);
    const hub = config.interactions?.islandHub;
    if (config.assets.terrain.path !== 'assets/world/islands/island-05/terrain.webp' ||
        terrain.width !== 800 || terrain.height !== 465 ||
        config.world.width !== 5574 || config.world.height !== 3240 ||
        placement?.x !== 0 || placement?.y !== 0 ||
        placement?.width !== 5574 || placement?.height !== 3240 ||
        config.shape?.centerX !== 2787 || config.shape?.centerY !== 1620 ||
        config.shape?.coreRadius !== 1575 || config.shape?.baseRadius !== 2700 ||
        config.shape?.inset !== 36 ||
        config.spawn?.x !== 2787 || config.spawn?.y !== 2400) {
      throw new Error('A Masmorra Glacial deve manter o asset original 800 × 465 ampliado em 1,5×, no mundo 5574 × 3240.');
    }
    if (layout.length !== 0 || assetKeys.size !== 0 ||
        !portal || portalInfo.width !== 1728 || portalInfo.height !== 192 ||
        portal.frameWidth !== 192 || portal.frameHeight !== 192 || portal.frameCount !== 9 ||
        hub?.type !== 'portal' || hub.visualScale !== 3.375 ||
        hub.x !== 2787 || hub.y !== 2925 ||
        hub.approach?.x !== 2787 || hub.approach?.y !== 2625) {
      throw new Error('A Masmorra Glacial deve manter o portal animado no padrão visual da região Glacial, com spawn e aproximação proporcionais.');
    }
  }

  if (entry.id === 'island-04' && (terrain.width !== 1500 || terrain.height !== 1500)) {
    throw new Error('O terreno da região Glacial deve medir 1500 × 1500: ' + config.assets.terrain.path);
  }

  if (entry.id === 'island-03') {
    const uniqueAssetCount = new Set(layout.map(item => item.assetKey)).size;
    if (layout.length !== 15 || assetKeys.size !== 8 || uniqueAssetCount !== 8 || assetKeys.has('island-03-jaws-plant') || assetKeys.has('island-03-rock3')) {
      throw new Error('O Pântano dos Olhos deve possuir 15 instâncias, oito assets decorativos distintos e nenhuma referência à armadilha removida.');
    }
    for (const key of ['island-03-spike-plant', 'island-03-bones', 'island-03-many-eyes-plant', 'island-03-tentacle-plant']) {
      if (layout.filter(item => item.assetKey === key).length !== 2) throw new Error('O Pântano dos Olhos deve possuir duas instâncias de ' + key + '.');
    }
    if (!config.assets?.portal || config.interactions?.islandHub?.type !== 'portal') {
      throw new Error('O Pântano dos Olhos deve possuir portal carregável e ponto de interação configurado.');
    }
  }

  if (entry.id === 'island-07') {
    const placement = config.terrainPlacement;
    const polygon = config.walkableArea;
    if (terrain.width !== 1448 || terrain.height !== 1086 ||
        config.world.width !== 4096 || config.world.height !== 3072 ||
        placement?.x !== 0 || placement?.y !== 0 ||
        placement?.width !== 4096 || placement?.height !== 3072 ||
        config.shape?.centerX !== 2048 || config.shape?.centerY !== 1536 ||
        config.spawn?.x !== 2048 || config.spawn?.y !== 1536) {
      throw new Error('A Base deve preservar o terreno original 1448 × 1086, proporcional ao mundo 4096 × 3072, com spawn central.');
    }
    if (!Array.isArray(polygon) || polygon.length < 3 ||
        polygon.some(point => !Array.isArray(point) || point.length !== 2 ||
          !Number.isFinite(point[0]) || !Number.isFinite(point[1]) ||
          point[0] < 0 || point[0] > terrain.width || point[1] < 0 || point[1] > terrain.height)) {
      throw new Error('A área caminhável da Base deve ser um polígono válido dentro da arte original.');
    }
    const expectedAssets = new Map([
      ['island-07-chest', { path: 'assets/world/islands/base/bau_256px_q90.webp', width: 256, height: 233, count: 1 }],
      ['island-07-cage', { path: 'assets/world/islands/base/jaula2_256px.webp', count: 3 }],
      ['island-07-bestiary', { path: 'assets/world/islands/base/bestiario_256px.webp', count: 1 }],
      ['island-07-shop', { path: 'assets/world/islands/base/loja_356px.webp', width: 356, height: 356, count: 1 }],
      ['island-07-house', { path: 'assets/world/islands/base/casa.webp', width: 356, height: 356, count: 1 }],
      ['island-07-altar', { path: 'assets/world/islands/base/altar-sacrificio.webp', width: 624, height: 468, count: 1, frameWidth: 156, frameHeight: 156, frameCount: 12, columns: 4, rows: 3 }],
      ['island-07-quest-npc', { path: 'assets/npc/npc-mission-training-kick-12f-6x2-1086x362.png', width: 1086, height: 362, count: 1, frameWidth: 181, frameHeight: 181, frameCount: 12, columns: 6, rows: 2 }]
    ]);
    const portalInteraction = config.interactions?.islandHub;
    if (layout.length !== 9 || assetKeys.size !== expectedAssets.size ||
        config.assets?.structures?.length !== expectedAssets.size ||
        config.assets?.portal || config.assets?.trees?.length ||
        config.spawnZones?.length !== 0 ||
        portalInteraction?.id !== 'island-07-main-portal' ||
        portalInteraction?.type !== 'portal' ||
        portalInteraction?.x !== 2450 || portalInteraction?.y !== 420 ||
        portalInteraction?.radiusX !== 330 || portalInteraction?.radiusY !== 430 ||
        portalInteraction?.activationRange !== 520 ||
        portalInteraction?.approach?.x !== 2450 || portalInteraction?.approach?.y !== 850 ||
        portalInteraction?.showPortalMarker !== true) {
      throw new Error('A Base deve preservar as estruturas independentes e usar o portal incorporado ao terreno com interação configurada, sem asset de portal duplicado; o marcador textual é permitido.');
    }
    for (const [key, expected] of expectedAssets) {
      const items = layout.filter(item => item.assetKey === key);
      const asset = config.assets.structures.find(entry => entry.key === key);
      if (items.length !== expected.count || !asset || asset.path !== expected.path) {
        throw new Error('Quantidade, registro ou caminho inválido para a estrutura da Base: ' + key);
      }
      for (const item of items) {
        const shape = item.collision?.shapes?.[0];
        const validShape = shape?.type === 'ellipse'
          ? shape.radiusX > 0 && shape.radiusY > 0
          : shape?.type === 'rectangle' && shape.halfWidth > 0 && shape.halfHeight > 0;
        if (!item.id || !Number.isFinite(item.x) || !Number.isFinite(item.y) ||
            !(item.targetHeight > 0) || !Array.isArray(item.collision?.shapes) ||
            item.collision.shapes.length !== 1 || !validShape) {
          throw new Error('Definição visual ou colisão inválida para a estrutura da Base: ' + item.id);
        }
        const sourceX = item.x * terrain.width / config.world.width;
        const sourceY = item.y * terrain.height / config.world.height;
        if (!isPointInsidePolygon(sourceX, sourceY, polygon)) {
          throw new Error('A base da estrutura está fora da área caminhável da Base: ' + item.id);
        }
      }
      const structurePath = await requireAsset(asset, entry.id, key);
      const structureBytes = await readFile(structurePath);
      const info = asset.path.toLowerCase().endsWith('.png')
        ? readPngInfo(structureBytes, 'public/' + asset.path)
        : readWebpInfo(structureBytes, 'public/' + asset.path);
      if (!info.hasAlpha || (expected.width && info.width !== expected.width) ||
          (expected.height && info.height !== expected.height)) {
        throw new Error('Asset da Base deve preservar canal alfa e dimensões definidas: ' + asset.path);
      }
      if (expected.frameCount && (asset.frameWidth !== expected.frameWidth || asset.frameHeight !== expected.frameHeight ||
          asset.frameCount !== expected.frameCount || info.width !== asset.frameWidth * (expected.columns || 4) || info.height !== asset.frameHeight * (expected.rows || 3) ||
          items.some(item => item.animation?.frameCount !== expected.frameCount))) {
        throw new Error('Spritesheet do altar deve possuir 12 quadros de 156 × 156 em grade 4 × 3: ' + asset.path);
      }
    }
  }

  console.log('Terreno de ' + entry.name + ' válido: ' + terrain.width + ' × ' + terrain.height + ' WebP com alfa; ' + layout.length + ' estruturas.');
}
