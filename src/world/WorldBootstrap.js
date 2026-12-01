import WorldNavigation from './WorldNavigation.js';
import WorldDepthManager from './WorldDepthManager.js';
import WorldCollisionManager from './WorldCollisionManager.js';
import WorldObjectManager from './WorldObjectManager.js';
import { ISLAND_SHAPE } from './IslandShape.js';
import { calculateOceanBounds } from './OceanBounds.js';
import { createIslandPortal } from './IslandPortal.js';
import {
  getTerrainContentHash,
  readWalkableGrid,
  writeWalkableGrid,
  WALKABLE_GRID_ALGORITHM_VERSION
} from './WalkableGridCache.js';

const ISLAND_DIAMETER = 4096;

export default class WorldBootstrap {
  constructor(scene, { islandConfig } = {}) {
    if (!scene) throw new TypeError('WorldBootstrap precisa de uma cena.');
    if (!islandConfig?.id || !islandConfig.world || !islandConfig.assets?.terrain) throw new TypeError('WorldBootstrap precisa de uma configuração de ilha válida.');
    this.scene = scene;
    this.islandConfig = islandConfig;
    this.initialized = false;
  }

  async initialize({ onProgress } = {}) {
    const scene = this.scene;
    if (this.initialized) throw new Error('WorldBootstrap já foi inicializado.');

    const config = this.islandConfig;
    scene.islandId = config.id;
    scene.worldWidth = config.world.width || ISLAND_DIAMETER;
    scene.worldHeight = config.world.height || ISLAND_DIAMETER;
    scene.navigation = new WorldNavigation(scene.worldWidth, scene.worldHeight);

    onProgress?.(0.71, 'Montando o terreno da ilha...');
    createOceanBackground(scene, config.shape || ISLAND_SHAPE);
    createGround(scene, config.assets.terrain.key);
    scene.islandPortal = createIslandPortal(scene, config);
    onProgress?.(0.76, 'Preparando áreas caminháveis...');
    await createIslandWalkableMask(scene, config);
    onProgress?.(0.87, 'Instalando árvores e estruturas...');

    scene.depthManager = new WorldDepthManager();
    scene.collisionManager = new WorldCollisionManager(scene.navigation);
    scene.worldObjectManager = new WorldObjectManager(scene, {
      depthManager: scene.depthManager,
      collisionManager: scene.collisionManager
    });

    const validatedTreeIds = new Set(config.validatedTreeIds || config.treeLayout.map(item => item.id));
    const validatedTreeLayout = config.treeLayout.filter(definition => validatedTreeIds.has(definition.id))
      .map(definition => ({ ...definition, assetKey: config.treeKeyMap?.[definition.assetKey] || definition.assetKey }));
    const structureLayout = config.structureLayout || [];
    scene.worldObjects = scene.worldObjectManager.create([...validatedTreeLayout, ...structureLayout]);
    // Troncos são estáticos: consolida a grade de bloqueio uma única vez após registrá-los.
    scene.navigation.rebuildBlockedGrid();
    onProgress?.(0.96, 'Finalizando colisões e navegação...');

    onProgress?.(0.99, 'Preparando ponto de entrada...');
    const spawn = scene.navigation.findNearestWalkablePoint(
      config.spawn?.x ?? scene.worldWidth / 2,
      config.spawn?.y ?? scene.worldHeight / 2
    );
    if (!spawn) throw new Error('Não foi encontrado um ponto caminhável para iniciar o jogador.');

    this.initialized = true;
    return spawn;
  }

  updateOceanBounds(viewWidth, viewHeight) {
    updateOceanBounds(this.scene, viewWidth, viewHeight, this.islandConfig?.shape || ISLAND_SHAPE);
  }

  destroy() {
    const scene = this.scene;
    if (!scene) return;
    scene.worldObjectManager?.destroy();
    scene.collisionManager?.destroy();
    scene.worldObjects = [];
    scene.islandPortal?.destroy();
    scene.islandPortal = null;
    scene.groundObject?.destroy();
    scene.groundObject = null;
    scene.terrain = null;
    scene.oceanBackground?.destroy();
    scene.oceanBackground = null;
    scene.worldObjectManager = null;
    scene.collisionManager = null;
    scene.depthManager = null;
    scene.navigation = null;
    this.initialized = false;
    this.scene = null;
  }
}

function createGround(scene, terrainKey) {
    const texture = scene.textures.get(terrainKey);
    const source = texture?.getSourceImage?.();
    if (!source?.width || !source?.height) {
      throw new Error('A imagem principal da ilha não foi carregada.');
    }

    // Um único Image estático representa todo o terreno; a textura original
    // permanece na resolução WebP e é dimensionada apenas no espaço do mundo.
    scene.groundObject = scene.add.image(
      scene.worldWidth / 2,
      scene.worldHeight / 2,
      terrainKey
    ).setOrigin(0.5).setDisplaySize(scene.worldWidth, scene.worldHeight).setDepth(-1000).setActive(false);

    scene.terrain = Object.freeze({
      object: scene.groundObject,
      mode: 'single-image',
      textureKey: terrainKey,
      sourceWidth: source.width,
      sourceHeight: source.height
    });
  }

async function createIslandWalkableMask(scene, config) {
    const terrainKey = config.assets.terrain.key;
    const source = scene.textures.get(terrainKey)?.getSourceImage?.();
    if (!source?.width || !source?.height) {
      throw new Error('Não foi possível gerar a navegação: imagem da ilha indisponível.');
    }

    const maskSize = Math.min(1024, source.width, source.height);
    const threshold = 160;
    const terrainUrl = import.meta.env.BASE_URL + config.assets.terrain.path;
    const terrainHash = await getTerrainContentHash(terrainUrl);
    const cacheId = terrainHash
      ? [
          'island-walkable',
          config.id,
          'island-geometry-v1',
          'grid-algorithm-' + WALKABLE_GRID_ALGORITHM_VERSION,
          scene.worldWidth + 'x' + scene.worldHeight,
          scene.navigation.cols + 'x' + scene.navigation.rows,
          'cell-24',
          'mask-' + maskSize,
          'alpha-' + threshold,
          'inset-14',
          terrainHash
        ].join(':')
      : null;

    if (cacheId) {
      const cachedGrid = await readWalkableGrid(cacheId, scene.navigation.cols * scene.navigation.rows);
      if (cachedGrid) {
        scene.navigation.setWalkableGrid(cachedGrid);
        scene.walkableGridCacheStatus = 'hit';
        return;
      }
    }

    // Cache ausente/inválido: gera a máscara exatamente pelo processo atual.
    const canvas = document.createElement('canvas');
    canvas.width = maskSize;
    canvas.height = maskSize;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Não foi possível criar a máscara alfa da ilha.');

    try {
      context.clearRect(0, 0, maskSize, maskSize);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, maskSize, maskSize);
      const pixels = context.getImageData(0, 0, maskSize, maskSize).data;
      scene.navigation.setAlphaMask(pixels, maskSize, maskSize, threshold);
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }

    scene.walkableGridCacheStatus = 'rebuilt';
    scene.walkableGridCacheSaved = cacheId
      ? await writeWalkableGrid(cacheId, scene.navigation.walkableGrid)
      : false;
  }

function updateOceanBounds(scene, viewWidth, viewHeight, shape = ISLAND_SHAPE) {
    scene.oceanBounds = calculateOceanBounds(viewWidth, viewHeight);
    if (scene.oceanBackground) {
      scene.oceanBackground
        .setPosition(shape.centerX, shape.centerY)
        .setSize(scene.oceanBounds.width, scene.oceanBounds.height);
    }
  }

function createOceanBackground(scene, shape = ISLAND_SHAPE) {
    const texture = scene.textures.get('ocean-pattern');
    if (!texture?.getSourceImage?.()) {
      throw new Error('A textura original do oceano não foi carregada.');
    }

    // O mundo jogável continua em 4096 x 4096. Só a área visual do oceano
    // é expandida para preencher a proporção do viewport, sem bordas pretas.
    updateOceanBounds(scene, scene.scale.width, scene.scale.height, shape);
    scene.oceanBackground = scene.add.tileSprite(
      shape.centerX,
      shape.centerY,
      scene.oceanBounds.width,
      scene.oceanBounds.height,
      'ocean-pattern'
    ).setOrigin(0.5).setDepth(-1200);

    scene.oceanBackground.setTilePosition(0, 0);
  }

