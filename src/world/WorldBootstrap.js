import WorldNavigation from './WorldNavigation.js';
import WorldDepthManager from './WorldDepthManager.js';
import WorldCollisionManager from './WorldCollisionManager.js';
import WorldObjectManager from './WorldObjectManager.js';
import { ISLAND_SHAPE } from './IslandShape.js';
import { calculateOceanBounds } from './OceanBounds.js';
import { createIslandPortal } from './IslandPortal.js';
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
    createOceanBackground(scene, config);
    createCloudBackground(scene);
    createGround(scene, config);
    scene.islandPortal = createIslandPortal(scene, config);
    onProgress?.(0.76, 'Preparando áreas caminháveis...');
    await createIslandWalkableMask(scene, config);
    for (const obstacle of config.navigationObstacles || []) {
      if (!Number.isFinite(obstacle.x) || !Number.isFinite(obstacle.y) || !(obstacle.radiusX > 0) || !(obstacle.radiusY > 0)) {
        throw new Error('Obstáculo de navegação inválido na ilha: ' + config.id);
      }
      scene.navigation.addObstacle(obstacle.x, obstacle.y, obstacle.radiusX, obstacle.radiusY);
    }
    if (Array.isArray(config.walkableArea)) {
      const source = scene.textures.get(config.assets.terrain.key)?.getSourceImage?.();
      if (!source?.width || !source?.height) throw new Error('Não foi possível aplicar a área caminhável da masmorra.');
      const placement = config.terrainPlacement || { x: 0, y: 0, width: scene.worldWidth, height: scene.worldHeight };
      const polygon = config.walkableArea.map(([pixelX, pixelY]) => ({
        x: placement.x + pixelX * placement.width / source.width,
        y: placement.y + pixelY * placement.height / source.height
      }));
      scene.navigation.restrictWalkableArea(polygon);
    }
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

    // A estátua da Cordilheira Nefasta recebe apenas seu rótulo de descoberta.
    const statueInteraction = config.interactions?.statueExchange;
    if (config.id === 'island-02' && statueInteraction) {
      const statue = scene.worldObjects.find(object =>
        object.getData?.('worldObjectId') === statueInteraction.id
      );
      if (statue) {
        scene.islandStatueLabel = scene.add.text(
          statue.x,
          statue.y - statue.displayHeight - 34,
          'Estátua selada',
          {
            fontFamily: 'Georgia, serif',
            fontSize: '24px',
            fontStyle: 'bold',
            color: '#ffe8b0',
            stroke: '#21150d',
            strokeThickness: 6,
            align: 'center'
          }
        ).setOrigin(0.5).setDepth(statue.depth + 1);
      }
    }


    const chestInteraction = config.interactions?.inventoryChest;
    if (config.id === 'island-07' && chestInteraction) {
      const chest = scene.worldObjects.find(object => object.getData?.('worldObjectId') === chestInteraction.id);
      if (chest) {
        scene.islandChestLabel = scene.add.container(chest.x, chest.y - chest.displayHeight - 34).setDepth(chest.depth + 2);
        const title = scene.add.text(0, 0, 'BAÚ', {
          fontFamily: 'Almendra, Georgia, serif', fontSize: '24px', fontStyle: 'bold',
          color: '#ffe8a6', stroke: '#281307', strokeThickness: 6,
          backgroundColor: 'rgba(20, 12, 28, 0.88)', padding: { x: 12, y: 7 }, align: 'center'
        }).setOrigin(0.5);
        const action = scene.add.text(0, 38, 'TOQUE PARA ABRIR', {
          fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '17px', fontStyle: 'bold',
          color: '#ffffff', stroke: '#21150d', strokeThickness: 5,
          backgroundColor: 'rgba(38, 24, 12, 0.9)', padding: { x: 10, y: 5 }, align: 'center'
        }).setOrigin(0.5);
        const glow = scene.add.circle(0, -43, 22, 0xf4c76a, 0.16).setStrokeStyle(3, 0xffe0a0, 0.9);
        scene.islandChestLabel.add([glow, title, action]);
        scene.tweens.add({ targets: glow, alpha: { from: 0.48, to: 1 }, scale: { from: 0.86, to: 1.16 },
          duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    const houseInteraction = config.interactions?.house;
    if (config.id === 'island-07' && houseInteraction) {
      const house = scene.worldObjects.find(object => object.getData?.('worldObjectId') === houseInteraction.id);
      if (house) {
        scene.islandHouseLabel = scene.add.container(house.x, house.y - house.displayHeight - 48).setDepth(house.depth + 2);
        const title = scene.add.text(0, 0, 'CASA', {
          fontFamily: 'Almendra, Georgia, serif', fontSize: '34px', fontStyle: 'bold',
          color: '#ffe8a6', stroke: '#281307', strokeThickness: 7,
          backgroundColor: 'rgba(20, 12, 28, 0.9)', padding: { x: 17, y: 9 }, align: 'center'
        }).setOrigin(0.5);
        const action = scene.add.text(0, 52, 'TOQUE PARA ENTRAR', {
          fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '23px', fontStyle: 'bold',
          color: '#ffffff', stroke: '#21150d', strokeThickness: 6,
          backgroundColor: 'rgba(38, 24, 12, 0.92)', padding: { x: 15, y: 8 }, align: 'center'
        }).setOrigin(0.5);
        const glow = scene.add.circle(0, -62, 30, 0xf4c76a, 0.2).setStrokeStyle(4, 0xffe0a0, 0.95);
        scene.islandHouseLabel.add([glow, title, action]);
        scene.tweens.add({ targets: glow, alpha: { from: 0.5, to: 1 }, scale: { from: 0.86, to: 1.18 },
          duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    const cageInteraction = config.interactions?.cage;
    if (config.id === 'island-07' && cageInteraction) {
      const cage = scene.worldObjects.find(object => object.getData?.('worldObjectId') === cageInteraction.id);
      if (cage) {
        scene.islandCageLabel = scene.add.container(cage.x, cage.y - cage.displayHeight - 42).setDepth(cage.depth + 2);
        const title = scene.add.text(0, 0, 'JAULA', { fontFamily: 'Almendra, Georgia, serif', fontSize: '32px', fontStyle: 'bold', color: '#ffe8a6', stroke: '#281307', strokeThickness: 7, backgroundColor: 'rgba(20, 12, 28, 0.9)', padding: { x: 16, y: 8 }, align: 'center' }).setOrigin(0.5);
        const action = scene.add.text(0, 48, 'TOQUE PARA ENTRAR', { fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '21px', fontStyle: 'bold', color: '#ffffff', stroke: '#21150d', strokeThickness: 6, backgroundColor: 'rgba(38, 24, 12, 0.92)', padding: { x: 14, y: 7 }, align: 'center' }).setOrigin(0.5);
        const glow = scene.add.circle(0, -58, 28, 0xf4c76a, 0.2).setStrokeStyle(4, 0xffe0a0, 0.95);
        scene.islandCageLabel.add([glow, title, action]);
        scene.tweens.add({ targets: glow, alpha: { from: 0.5, to: 1 }, scale: { from: 0.86, to: 1.18 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    const bestiaryInteraction = config.interactions?.bestiary;
    if (config.id === 'island-07' && bestiaryInteraction) {
      const bestiary = scene.worldObjects.find(object => object.getData?.('worldObjectId') === bestiaryInteraction.id);
      if (bestiary) {
        scene.islandBestiaryLabel = scene.add.container(bestiary.x, bestiary.y - bestiary.displayHeight - 42).setDepth(bestiary.depth + 2);
        const title = scene.add.text(0, 0, 'BESTIÁRIO', { fontFamily: 'Almendra, Georgia, serif', fontSize: '32px', fontStyle: 'bold', color: '#ffe8a6', stroke: '#281307', strokeThickness: 7, backgroundColor: 'rgba(20, 12, 28, 0.9)', padding: { x: 16, y: 8 }, align: 'center' }).setOrigin(0.5);
        const action = scene.add.text(0, 48, 'TOQUE PARA ENTRAR', { fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '21px', fontStyle: 'bold', color: '#ffffff', stroke: '#21150d', strokeThickness: 6, backgroundColor: 'rgba(38, 24, 12, 0.92)', padding: { x: 14, y: 7 }, align: 'center' }).setOrigin(0.5);
        const glow = scene.add.circle(0, -58, 28, 0xf4c76a, 0.2).setStrokeStyle(4, 0xffe0a0, 0.95);
        scene.islandBestiaryLabel.add([glow, title, action]);
        scene.tweens.add({ targets: glow, alpha: { from: 0.5, to: 1 }, scale: { from: 0.86, to: 1.18 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    const shopInteraction = config.interactions?.shop;
    if (config.id === 'island-07' && shopInteraction) {
      const shop = scene.worldObjects.find(object => object.getData?.('worldObjectId') === shopInteraction.id);
      if (shop) {
        scene.islandShopLabel = scene.add.container(shop.x, shop.y - shop.displayHeight - 42).setDepth(shop.depth + 2);
        const title = scene.add.text(0, 0, 'LOJA', { fontFamily: 'Almendra, Georgia, serif', fontSize: '32px', fontStyle: 'bold', color: '#ffe8a6', stroke: '#281307', strokeThickness: 7, backgroundColor: 'rgba(20, 12, 28, 0.9)', padding: { x: 16, y: 8 }, align: 'center' }).setOrigin(0.5);
        const action = scene.add.text(0, 48, 'TOQUE PARA ABRIR', { fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '21px', fontStyle: 'bold', color: '#ffffff', stroke: '#21150d', strokeThickness: 6, backgroundColor: 'rgba(38, 24, 12, 0.92)', padding: { x: 14, y: 7 }, align: 'center' }).setOrigin(0.5);
        const glow = scene.add.circle(0, -58, 28, 0xf4c76a, 0.2).setStrokeStyle(4, 0xffe0a0, 0.95);
        scene.islandShopLabel.add([glow, title, action]);
        scene.tweens.add({ targets: glow, alpha: { from: 0.5, to: 1 }, scale: { from: 0.86, to: 1.18 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    // A navegabilidade por raio é armazenada sob demanda pelo próprio WorldNavigation.
    onProgress?.(0.96, 'Finalizando colisões e navegação...');

    onProgress?.(0.99, 'Preparando ponto de entrada...');
    const entryPoint = config.interactions?.islandHub?.approach || config.spawn;
    if (!Number.isFinite(entryPoint?.x) || !Number.isFinite(entryPoint?.y) ||
        entryPoint.x < 0 || entryPoint.y < 0 ||
        entryPoint.x > scene.worldWidth || entryPoint.y > scene.worldHeight) {
      throw new Error('Ponto de entrada inválido na configuração da ilha: ' + config.id);
    }
    // O ponto de aproximação do portal é o spawn oficial da ilha. Não procurar
    // outro ponto pela grade de navegação: a busca podia falhar em reentradas
    // apesar de o ponto de entrada configurado continuar sendo o mesmo.
    const spawn = { x: entryPoint.x, y: entryPoint.y };

    this.initialized = true;
    return spawn;
  }

  updateOceanBounds(viewWidth, viewHeight) {
    updateOceanBounds(this.scene, viewWidth, viewHeight, this.islandConfig);
  }

  destroy() {
    const scene = this.scene;
    if (!scene) return;
    scene.worldObjectManager?.destroy();
    scene.collisionManager?.destroy();
    scene.worldObjects = [];
    scene.islandStatueLabel?.destroy();
    scene.islandChestLabel?.destroy();
    scene.islandHouseLabel?.destroy();
    scene.islandCageLabel?.destroy();
    scene.islandBestiaryLabel?.destroy();
    scene.islandShopLabel?.destroy();
    scene.islandChestLabel = null;
    scene.islandHouseLabel = null;
    scene.islandCageLabel = null;
    scene.islandBestiaryLabel = null;
    scene.islandShopLabel = null;
    scene.islandStatueLabel = null;
    const portalAnimationKey = scene.islandPortal?.getData?.('portalAnimationKey');
    scene.islandPortal?.destroy();
    if (portalAnimationKey) scene.anims.remove(portalAnimationKey);
    scene.islandPortal = null;
    for (const ground of scene.groundObjects || []) ground.destroy();
    scene.groundObjects = [];
    scene.groundObject = null;
    scene.terrain = null;
    scene.cloudBackground?.destroy();
    scene.cloudBackground = null;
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

function createGround(scene, config) {
    const terrainKey = config.assets.terrain.key;
    const source = scene.textures.get(terrainKey)?.getSourceImage?.();
    if (!source?.width || !source?.height) throw new Error('A imagem principal da ilha não foi carregada.');
    const placement = config.terrainPlacement || { x: 0, y: 0, width: scene.worldWidth, height: scene.worldHeight };
    scene.groundObject = scene.add.image(placement.x + placement.width / 2, placement.y + placement.height / 2, terrainKey)
      .setOrigin(0.5).setDisplaySize(placement.width, placement.height).setDepth(-1000).setActive(false);
    scene.groundObjects = [scene.groundObject];
    for (const extension of config.assets.terrainExtensions || []) {
      if (!scene.textures.exists(extension.key)) throw new Error('Textura de extensão de terreno não foi carregada: ' + extension.key);
      const image = scene.add.image(extension.x + extension.width / 2, extension.y + extension.height / 2, extension.key)
        .setOrigin(0.5).setDisplaySize(extension.width, extension.height).setDepth(-999).setActive(false);
      scene.groundObjects.push(image);
    }
    scene.terrain = Object.freeze({ object: scene.groundObject, objects: Object.freeze([...scene.groundObjects]), mode: 'layered-images', textureKey: terrainKey, sourceWidth: source.width, sourceHeight: source.height });
  }

async function createIslandWalkableMask(scene, config) {
    const terrainKey = config.assets.terrain.key;
    const source = scene.textures.get(terrainKey)?.getSourceImage?.();
    if (!source?.width || !source?.height) throw new Error('Não foi possível gerar a navegação: imagem da ilha indisponível.');
    const maskWidth = Math.min(1024, source.width);
    const maskHeight = Math.ceil(maskWidth * scene.worldHeight / scene.worldWidth);
    const threshold = 160;
    const canvas = document.createElement('canvas');
    canvas.width = maskWidth; canvas.height = maskHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Não foi possível criar a máscara alfa da ilha.');
    try {
      context.clearRect(0, 0, maskWidth, maskHeight);
      context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high';
      const scaleX = maskWidth / scene.worldWidth, scaleY = maskHeight / scene.worldHeight;
      const main = config.terrainPlacement || { x: 0, y: 0, width: scene.worldWidth, height: scene.worldHeight };
      context.drawImage(source, main.x * scaleX, main.y * scaleY, main.width * scaleX, main.height * scaleY);
      for (const extension of config.assets.terrainExtensions || []) {
        const extSource = scene.textures.get(extension.key)?.getSourceImage?.();
        if (!extSource?.width || !extSource?.height) throw new Error('Não foi possível gerar a navegação da extensão: ' + extension.key);
        context.drawImage(extSource, extension.x * scaleX, extension.y * scaleY, extension.width * scaleX, extension.height * scaleY);
      }
      scene.navigation.setAlphaMask(context.getImageData(0, 0, maskWidth, maskHeight).data, maskWidth, maskHeight, threshold);
    } finally { canvas.width = 0; canvas.height = 0; }
  }

const OCEAN_BACKGROUND_MIN_ZOOM = 0.18;

function updateOceanBounds(scene, viewWidth, viewHeight, config = {}) {
    const shape = config.shape || ISLAND_SHAPE;
    scene.oceanBounds = calculateOceanBounds(viewWidth, viewHeight, shape, config.oceanBounds ? config.world : null, config.oceanBounds || null);

    // O oceano é uma camada de tela, não um retângulo finito preso à ilha.
    // O tamanho cobre o viewport inteiro no menor zoom permitido pela câmera.
    for (const background of [scene.oceanBackground, scene.cloudBackground]) {
      background?.setPosition(viewWidth / 2, viewHeight / 2)
        .setSize(viewWidth / OCEAN_BACKGROUND_MIN_ZOOM, viewHeight / OCEAN_BACKGROUND_MIN_ZOOM);
    }
  }

function createOceanBackground(scene, config = {}) {
    const texture = scene.textures.get('ocean-pattern');
    if (!texture?.getSourceImage?.()) {
      throw new Error('A textura original do oceano não foi carregada.');
    }

    updateOceanBounds(scene, scene.scale.width, scene.scale.height, config);
    scene.oceanBackground = scene.add.tileSprite(
      scene.scale.width / 2,
      scene.scale.height / 2,
      scene.scale.width / OCEAN_BACKGROUND_MIN_ZOOM,
      scene.scale.height / OCEAN_BACKGROUND_MIN_ZOOM,
      'ocean-pattern'
    ).setOrigin(0.5).setScrollFactor(0).setDepth(-1200);

    scene.oceanBackground.setTilePosition(0, 0);
  }

function createCloudBackground(scene) {
    const texture = scene.textures.get('clouds-pattern');
    if (!texture?.getSourceImage?.()) {
      throw new Error('A textura de nuvens não foi carregada.');
    }

    scene.cloudBackground = scene.add.tileSprite(
      scene.scale.width / 2,
      scene.scale.height / 2,
      scene.scale.width / OCEAN_BACKGROUND_MIN_ZOOM,
      scene.scale.height / OCEAN_BACKGROUND_MIN_ZOOM,
      'clouds-pattern'
    ).setOrigin(0.5).setScrollFactor(0).setDepth(-1100);
    scene.cloudBackground.setTilePosition(0, 0);
  }

