import * as Phaser from 'phaser';
import Player from '../entities/Player.js';
import CharacterSpriteRenderer from '../rendering/characters/CharacterSpriteRenderer.js';
import { attachPlayerSpriteRegistry, loadPlayerSpriteSkin } from '../rendering/characters/CharacterSpriteAssetLoader.js';
import SkinManager from '../rendering/characters/SkinManager.js';
import MonsterManager from '../systems/monsters/MonsterManager.js';
import BossManager from '../systems/bosses/BossManager.js';
import NorthernGothicWarChieftainEncounter from '../world/boss-encounters/NorthernGothicWarChieftainEncounter.js';
import IslandLoader from '../world/islands/IslandLoader.js';
import { getIslandDefinition } from '../world/islands/IslandCatalog.js';
import WorldTransition, { islandRequiresAccessKey } from '../world/transitions/WorldTransition.js';
import { SAVE_KEY } from '../core/config/index.js';
import WorldBootstrap from '../world/WorldBootstrap.js';
import CameraController from '../systems/camera/CameraController.js';
import SaveManager from '../systems/persistence/SaveManager.js';
import GameSystemsBootstrap from '../core/lifecycle/GameSystemsBootstrap.js';
import WaifuEquipmentManager from '../systems/waifus/WaifuEquipmentManager.js';
import WaifuHouseManager from '../systems/waifus/WaifuHouseManager.js';
import WaifuIntimacyManager from '../systems/waifus/WaifuIntimacyManager.js';
import WaifuCollectionStore from '../systems/waifus/WaifuCollectionStore.js';
import AchievementManager from '../systems/achievements/AchievementManager.js';
import WaifuGiftManager from '../systems/waifus/WaifuGiftManager.js';
import ItemInventoryManager from '../systems/items/ItemInventoryManager.js';
import ConsumableEffectManager from '../systems/items/ConsumableEffectManager.js';
import { getItemDefinition, getItemEffects, isUsableItem } from '../data/items/catalog.js';
import { getWaifuExchange } from '../data/economy/waifu-exchanges.js';
import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../data/characters/CharacterSkinCatalog.js';
import AudioManager from '../systems/audio/AudioManager.js';
import DemonAltarSystem from '../systems/progression/DemonAltarSystem.js';


// Teste de escala: ilha circular com 4096 px de diâmetro.

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this._initializationStage = 'início da cena Game';
    this.initialize().catch(error => {
      if (this._shutdownRequested || this._initializationFailed) return;
      this.handleInitializationFailure(
        error,
        'Falha não tratada durante a inicialização da cena Game (' + this._initializationStage + ').',
        'Etapa: ' + this._initializationStage + '. Detalhe: ' + (error?.message || String(error))
      );
    });
  }

  async initialize() {
    this._initializationStage = 'carregamento do save';
    this.initialized = false;
    this._deathFlowStarted = false;
    this._shutdownRequested = false;
    this._shutdownCompleted = false;
    this._initializationFailed = false;
    this._islandTransitionPending = false;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this._onCloudSessionBlocked = event => {
      const message = event.detail?.message || 'Conexão com a nuvem perdida. O jogo foi bloqueado.';
      this.handleInitializationFailure(new Error(message), 'Sessão online interrompida.', message);
      this.scene.pause('GameUI');
    };
    this._onCloudAccountChange = event => {
      if (!event.detail?.account) {
        globalThis.colecionadorCloudSync?.blockSession(new Error('A sessão do jogo foi encerrada.'));
      }
    };
    window.addEventListener('colecionador:cloud-account', this._onCloudAccountChange);
    window.addEventListener('colecionador:cloud-session-blocked', this._onCloudSessionBlocked);
    attachPlayerSpriteRegistry(this);
    const cloudAccount = globalThis.colecionadorCloudSync;
    if (!cloudAccount?.user || !cloudAccount?.account || cloudAccount.sessionBlocked) {
      throw new Error('É necessário iniciar uma sessão e carregar o progresso da nuvem para jogar.');
    }
    this.saveManager = new SaveManager({ key: SAVE_KEY });
    this.savedProgress = this.saveManager.load(cloudAccount.account.state);
    if (this.saveManager.isNewSave) {
      this.saveManager.save({ inventoryGold: 1000 });
      this.savedProgress = { ...this.saveManager.data };
    }
    this.guaranteedCardQualityUntil = Math.max(0, Number(this.savedProgress.guaranteedCardQualityUntil) || 0);
    this.islandCoordinateVersions = { ...(this.savedProgress.islandCoordinateVersions || {}) };
    if ((Number(this.islandCoordinateVersions['island-03']) || 0) < 2) {
      const positions = { ...(this.savedProgress.islandPositions || {}) };
      const previousPosition = positions['island-03'];
      if (previousPosition && Number.isFinite(previousPosition.x) && Number.isFinite(previousPosition.y)) {
        positions['island-03'] = { ...previousPosition, y: previousPosition.y + 1400 };
      }
      this.islandCoordinateVersions['island-03'] = 2;
      this.savedProgress.islandPositions = positions;
      if (!this.saveManager.save({ islandPositions: positions, islandCoordinateVersions: this.islandCoordinateVersions })) {
        console.warn('A posição antiga do Pântano dos Olhos será migrada novamente após uma gravação bem-sucedida.');
      }
    }
    if ((Number(this.islandCoordinateVersions['island-04']) || 0) < 2) {
      const positions = { ...(this.savedProgress.islandPositions || {}) };
      const previousPosition = positions['island-04'];
      if (previousPosition && Number.isFinite(previousPosition.x) && Number.isFinite(previousPosition.y)) {
        positions['island-04'] = { ...previousPosition, y: previousPosition.y + 2400 };
      }
      this.islandCoordinateVersions['island-04'] = 2;
      this.savedProgress.islandPositions = positions;
      if (!this.saveManager.save({ islandPositions: positions, islandCoordinateVersions: this.islandCoordinateVersions })) {
        console.warn('A posição antiga da região Glacial será migrada novamente após uma gravação bem-sucedida.');
      }
    }
    // A entrada do jogo é sempre a Base. Transições internas preservam o destino no registry.
    this._initializationStage = 'seleção do mapa';
    const requestedIslandId = this.registry.get('activeIslandId') || 'island-07';
    this.islandConfig = getIslandDefinition(requestedIslandId) || getIslandDefinition('island-07');
    this.activeIslandId = this.islandConfig.id;
    this.islandLoader = new IslandLoader(this);
    try {
      await this.islandLoader.load(this.islandConfig, {
        onProgress: (progress, message) => this.notifyLoadingProgress(progress, message)
      });
    } catch (error) {
      this.handleInitializationFailure(
        error,
        'Não foi possível carregar o destino ativo.',
        'Falha ao carregar o destino. Recarregue o jogo.'
      );
      return;
    }
    if (this._shutdownRequested) return;
    this._initializationStage = 'inicialização de áudio e sistemas de coleção';
    this.audioManager = new AudioManager(this);
    this.audioManager.setRegion(this.islandConfig.audioRegionId || this.activeIslandId);
    this.worldTransition = new WorldTransition(this);
    this.score = Math.max(0, Number(this.savedProgress.score) || 0);
    this.waifuCollectionStore = new WaifuCollectionStore({
      collection: this.savedProgress.waifus,
      intimacyProgress: this.savedProgress.waifuIntimacy,
      onChange: () => {
        this.abilityRuntime?.reconcileEquipment();
        this.persistProgress();
        this.events.emit('waifu:collection-updated');
      }
    });
    this.waifuCollection = this.waifuCollectionStore.collection;
    this.waifuHouse = new WaifuHouseManager({
      collection: this.waifuCollection,
      slots: this.savedProgress.waifuHouseSlots,
      command: (type, payload) => this.executeProgressionCommand(type, payload),
      onChange: () => {
        const equipmentChanged = this.waifuEquipment?.reconcile();
        if (equipmentChanged) this.waifuEquipment.notifyChange();
        else this.persistProgress();
      }
    });

    this.waifuEquipment = new WaifuEquipmentManager({
      collection: this.waifuCollection,
      equippedIds: this.savedProgress.equippedWaifuIds,
      isEligible: instanceId => this.waifuHouse?.getSlots().some(slot => slot.instanceId === instanceId) === true,
      onChange: () => {
        this.abilityRuntime?.reconcileEquipment();
        this.persistProgress();
      }
    });

    this.waifuIntimacy = new WaifuIntimacyManager({ store: this.waifuCollectionStore });
    this.itemInventory = new ItemInventoryManager({ items: this.savedProgress.inventoryItems, gold: this.savedProgress.inventoryGold, onChange: () => this.persistProgress() });
    this.demonAltarSystem = new DemonAltarSystem({
      collectionStore: this.waifuCollectionStore,
      house: this.waifuHouse,
      inventory: this.itemInventory,
      command: (type, payload) => this.executeProgressionCommand(type, payload),
      canUse: () => this.activeIslandId === 'island-07' && this.player?.alive === true,
    });
    this.quickPotionSlots = Array.isArray(this.savedProgress.quickPotionSlots)
      ? Array.from({ length: 3 }, (_, index) => {
        const itemId = this.savedProgress.quickPotionSlots[index];
        const item = getItemDefinition(itemId);
        return isUsableItem(item) ? itemId : null;
      })
      : [null, null, null];
    this.quickPotionAutoEnabled = Array.isArray(this.savedProgress.quickPotionAutoEnabled)
      ? Array.from({ length: 3 }, (_, index) => this.savedProgress.quickPotionAutoEnabled[index] !== false)
      : [true, true, true];
    this.nextPotionUseAt = 0;
    this.waifuGifts = new WaifuGiftManager({
      command: (type, payload) => this.executeProgressionCommand(type, payload),
      onItemUsed: payload => this.events.emit('item:used', payload)
    });

    this._initializationStage = 'montagem do mundo';
    this.worldBootstrap = new WorldBootstrap(this, { islandConfig: this.islandConfig });
    let defaultSpawn;
    try {
      defaultSpawn = await this.worldBootstrap.initialize({
        onProgress: (progress, message) => this.notifyLoadingProgress(progress, message)
      });
    } catch (error) {
      this.handleInitializationFailure(
        error,
        'Não foi possível montar o mundo do destino.',
        'Falha ao preparar o mapa e suas estruturas. Recarregue o jogo.'
      );
      return;
    }
    if (this._shutdownRequested) return;
    // Toda entrada começa no ponto de aproximação do portal; posições anteriores nunca definem o spawn.
    const playerSpawn = defaultSpawn;

    // Logical player state remains independent of its visual renderer.
    this._initializationStage = 'criação do estado do jogador';
    this.player = new Player({ x: playerSpawn.x, y: playerSpawn.y, speed: 440, saveData: this.savedProgress.player });
    this.achievementManager = new AchievementManager({
      collectionStore: this.waifuCollectionStore,
      earnedIds: this.savedProgress.achievements,
      onUnlock: achievement => this.events.emit("achievement:unlocked", achievement),
      onChange: () => this.persistProgress()
    });
    this._initializationStage = 'inicialização dos efeitos consumíveis';
    this.consumableEffects = new ConsumableEffectManager({ player: this.player, activeEffects: this.savedProgress.activeConsumableEffects, onChange: () => this.persistProgress() });
    this._initializationStage = 'criação do renderer do personagem';
    const initialCharacterSkinId = this.registry.get('initialCharacterSkinId') || this.savedProgress.selectedSkinId || DEFAULT_CHARACTER_SKIN;
    this.characterRenderer = new CharacterSpriteRenderer(this, {
      x: playerSpawn.x,
      y: playerSpawn.y,
      depthManager: this.depthManager,
      skinId: initialCharacterSkinId
    });
    this._initializationStage = 'configuração do gerenciador de skins';
    // SkinManager usa DEFAULT_CHARACTER_SKIN como única fonte da aparência básica.
    this.skinManager = new SkinManager({
      selectedSkin: initialCharacterSkinId,
      assetValidator: id => this.characterRenderer?.isSkinLoaded(id) ?? false,
      onLoadSkin: skinId => loadPlayerSpriteSkin(this, skinId),
      onChange: ({ selectedSkin }) => {
        const result = this.characterRenderer?.setSkin(selectedSkin);
        if (!result?.changed) return result || { changed: false, reason: 'renderer-unavailable' };
        this.uiScene?.htmlUI?.refresh?.();
        return result;
      }
    });
    this._initializationStage = 'criação do gerenciador de monstros';
    this.monsterManager = new MonsterManager(this, {
      navigation: this.navigation,
      player: this.player,
      depthManager: this.depthManager,
      spawnZones: this.islandConfig.spawnZones,
      definitions: this.islandLoader.monsterDefinitions,
      onKill: ({ monster, experience = 0 } = {}) => {
        this.score += 1;
        this.progression.award(this.player, experience);
        void this.claimReward("monster", monster?.definition?.id);
        this.persistProgress();
      }
    });

    this._initializationStage = 'criação do gerenciador de chefes';
    const bossEncounter = this.islandLoader.bossEncounters?.[0] || null;
    this.bossManager = bossEncounter ? new BossManager(this, {
      navigation: this.navigation,
      player: this.player,
      depthManager: this.depthManager,
      encounter: bossEncounter,
      definition: this.islandLoader.bossDefinitions[bossEncounter.bossId],
      onKill: ({ monster, experience = 0 } = {}) => {
        this.progression.award(this.player, experience);
        void this.claimReward("boss", monster?.definition?.id);
        this.persistProgress();
      }
    }) : null;

    if (this.activeIslandId === 'island-05') {
      this._initializationStage = 'inicialização do chefe da Masmorra Glacial';
      this.northernGothicWarChieftainEncounter = new NorthernGothicWarChieftainEncounter(this, {
        player: this.player,
        navigation: this.navigation,
        spawnPoint: { x: 2787, y: 1000 },
        onKill: monster => {
          this.score += 1;
          void this.claimReward("boss", monster?.id);
          this.persistProgress();
        }
      });
      try {
        await this.northernGothicWarChieftainEncounter.initialize();
      } catch (error) {
        this.northernGothicWarChieftainEncounter.destroy();
        this.northernGothicWarChieftainEncounter = null;
        this.handleInitializationFailure(
          error,
          'Não foi possível carregar o Northern Gothic War Chieftain.',
          'Falha ao carregar o chefe da Masmorra Glacial. Recarregue o jogo.'
        );
        return;
      }
      if (this._shutdownRequested) return;
    }

    this._initializationStage = 'configuração da câmera';
    this.cameraController = new CameraController(this);
    this.camera = this.cameraController.initialize(this.characterRenderer.sprite);

    if (import.meta.env.DEV && this.activeIslandId === 'island-07' && new URLSearchParams(window.location.search).get('layoutEditor') === '1') {
      const { default: IslandLayoutEditor } = await import('../devtools/island-layout-editor.js');
      this.layoutEditor = new IslandLayoutEditor(this);
    }

    this._initializationStage = 'inicialização dos sistemas de gameplay';
    this.gameSystemsBootstrap = new GameSystemsBootstrap(this);
    try {
      this.gameSystemsBootstrap.initialize({
        player: this.player,
        characterRenderer: this.characterRenderer,
        camera: this.camera,
        cameraController: this.cameraController,
        monsterManager: this.monsterManager,
        bossManager: this.bossManager,
        northernGothicWarChieftainEncounter: this.northernGothicWarChieftainEncounter,
        showLevelUpNotice: level => this.showLevelUpNotice(level),
        waifuEquipment: this.waifuEquipment,
        getIntimacyLevel: instanceId => this.waifuIntimacy?.getProgress(instanceId)?.level || 1
      });
    } catch (error) {
      this.handleInitializationFailure(
        error,
        'Não foi possível inicializar os sistemas de gameplay.',
        'Falha ao inicializar os sistemas do jogo. Recarregue o jogo.'
      );
      return;
    }

    if (this.registry.get('respawnAtFullHealth') === true) {
      this.player.alive = true;
      this.player.health = this.player.maxHealth;
      this.player.energy = this.player.maxEnergy;
      this.registry.remove('respawnAtFullHealth');
    }

    // Game permanece ativo enquanto a interface é exibida em cena própria.
    this._initializationStage = 'abertura da interface';
    this.scene.launch('GameUI');

    this._cooldown = 0;
    this.initialized = true;
    this.persistProgress();
    this.flushProgress();
    if (this.activeIslandId === 'island-01') {
      const quest = globalThis.colecionadorCloudSync?.account?.state?.quests?.['visit-novice-forest'];
      if (quest?.accepted && !quest.visited) {
        void this.executeProgressionCommand('quest.visit', { questId: 'visit-novice-forest' });
      }
    }
    if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('e2e')) {
      const scene = this;
      const trackedCombatEntries = new Map();
      window.__colecionadorE2E = {
        openPanel(key) {
          scene.uiScene?.openPanel(key);
        },
        startCombat(distance = 240) {
          let entry = [...scene.monsterManager.entries.values()].find(item => item.entity.alive);
          for (let attempt = 0; !entry && attempt < 8; attempt++) {
            scene.monsterManager.spawner.update(scene.time.now + (attempt + 1) * 1000);
            entry = [...scene.monsterManager.entries.values()].find(item => item.entity.alive);
          }
          if (!entry) throw new Error('Nenhum monstro vivo disponível para o teste de combate.');
          trackedCombatEntries.set(entry.entity.id, entry);
          const point = scene.navigation.findNearestWalkablePoint(
            scene.player.x + distance, scene.player.y, 18
          );
          if (!point) throw new Error('Não foi encontrado um ponto caminhável para o monstro de teste.');
          entry.entity.setPosition(point.x, point.y);
          entry.renderer?.setTransform(point.x, point.y);
          const now = scene.time.now;
          scene.monsterManager.setEntryMode(entry, 'pursuit', now);
          scene.combatDirector.unreachable.delete(entry.entity.id);
          scene.combatDirector.target = null;
          scene.combatDirector.targetId = null;
          scene.combatDirector.nextSelectionAt = 0;
          return {
            id: entry.entity.id,
            initialHealth: entry.entity.health,
            playerX: scene.player.x,
            playerY: scene.player.y,
            targetX: point.x,
            targetY: point.y
          };
        },
        getAudioState() {
          return {
            locked: Boolean(scene.sound?.locked),
            contextState: scene.sound?.context?.state ?? null,
            ambientKey: scene.audioManager?.currentAmbient?.key ?? null,
            ambientPlaying: scene.audioManager?.currentAmbient?.isPlaying ?? false
          };
        },
        getCombatState(id) {
          const entry = scene.monsterManager.entries.get(id) || trackedCombatEntries.get(id);
          if (!entry?.entity) return null;
          return {
            health: entry.entity.health,
            alive: entry.entity.alive,
            mode: entry.mode,
            targetId: scene.combatDirector.targetId,
            playerX: scene.player.x,
            playerY: scene.player.y,
            targetX: entry.entity.x,
            targetY: entry.entity.y,
            distance: Math.hypot(entry.entity.x - scene.player.x, entry.entity.y - scene.player.y),
            moving: scene.player.moving,
            destination: scene.movementEngine.destination ? { ...scene.movementEngine.destination } : null,
            routeLength: scene.movementEngine.route.length,
            inCombat: scene.player.isInCombat(scene.time.now),
            combatUpdateMs: scene.performanceMonitor?.lastUpdateMs ?? null
          };
        }
      };
    }

  }

  showLoadingScreen(message = 'Carregando o próximo destino...') {
    window.dispatchEvent(new CustomEvent('colecionador:loading-show', { detail: { message } }));
  }

  notifyLoadingProgress(progress, message) {
    window.dispatchEvent(new CustomEvent('colecionador:loading-progress', { detail: { progress, message } }));
  }

  isInteractionHit(interaction, worldX, worldY, objectId = interaction?.targetObjectId || interaction?.id) {
    if (!interaction || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;

    const target = this.worldObjects?.find(object => object.getData?.('worldObjectId') === objectId) ||
      (interaction === this.islandConfig?.interactions?.islandHub
        ? this.islandPortal?.getData?.('portalHitTarget') || null
        : null);

    // Áreas explícitas prevalecem sobre os limites visuais estreitos do sprite.
    const hitArea = interaction.hitArea || {};
    const hitOffsetX = Number(hitArea.offsetX) || 0;
    const hitOffsetY = Number(hitArea.offsetY) || 0;
    if (Number(hitArea.width) > 0 && Number(hitArea.height) > 0) {
      const dx = worldX - interaction.x - hitOffsetX;
      const dy = worldY - interaction.y - hitOffsetY;
      return Math.abs(dx) <= hitArea.width / 2 && Math.abs(dy) <= hitArea.height / 2;
    }

    // Sem área explícita, estruturas usam os limites visuais do sprite.
    if (target?.getBounds) {
      const bounds = target.getBounds();
      if (bounds.width > 0 && bounds.height > 0) {
        const padding = Math.max(0, Math.min(0.35, Number(interaction.touchPadding) || 0.12));
        return worldX >= bounds.x - bounds.width * padding &&
          worldX <= bounds.right + bounds.width * padding &&
          worldY >= bounds.y - bounds.height * padding &&
          worldY <= bounds.bottom + bounds.height * padding;
      }
    }

    const dx = worldX - interaction.x - hitOffsetX;
    const dy = worldY - interaction.y - hitOffsetY;
    const radiusX = Number(hitArea.radiusX ?? interaction.radiusX) || 0;
    const radiusY = Number(hitArea.radiusY ?? interaction.radiusY) || radiusX;
    if (radiusX > 0 && radiusY > 0) return (dx * dx) / (radiusX * radiusX) + (dy * dy) / (radiusY * radiusY) <= 1;
    return false;
  }

  tryInteractWithIslandHub(worldX, worldY) {
    const interaction = this.islandConfig?.interactions?.islandHub;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    // A Base abre a seleção de destinos; somente ilhas com entrada por chave
    // exigem confirmação no painel antes de retornar.
    if (this.activeIslandId === 'island-07' || islandRequiresAccessKey(this.activeIslandId)) {
      this.uiScene?.openPanel('islands');
    } else {
      this.worldTransition?.travelTo('island-07');
    }
    return true;
  }
  tryInteractWithStatueExchange(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-02' ? this.islandConfig?.interactions?.statueExchange : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('statue-exchange');
    return true;
  }

  tryInteractWithDemonAltar(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.demonAltar : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const point = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (point) this.gameplayCommands?.enqueue({ type: 'move-player', x: point.x, y: point.y });
      return true;
    }
    this.uiScene?.openPanel('demon-altar');
    return true;
  }

  tryInteractWithHouse(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.house : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('house');
    return true;
  }

  tryInteractWithCage(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.cage : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('waifus');
    return true;
  }

  tryInteractWithBestiary(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.bestiary : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('bestiary');
    return true;
  }

  tryInteractWithQuestNpc(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.questNpc : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('quest-dialogue');
    return true;
  }

  tryInteractWithShop(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.shop : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('shop');
    return true;
  }

  tryInteractWithInventoryChest(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.inventoryChest : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    if (!this.isInteractionHit(interaction, worldX, worldY)) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('inventory');
    return true;
  }

  getStatueExchangeState() {
    const exchange = getWaifuExchange('cordilheira-wizard-statue');
    const price = exchange?.price || 0;
    const balance = this.itemInventory?.getQuantity(exchange?.currencyItemId) || 0;
    const available = Boolean(exchange) && this.activeIslandId === 'island-02' && this.player?.alive === true;
    return { price, balance, pending: this._statueExchangePending === true,
      canPurchase: available && !this._statueExchangePending && balance >= price };
  }

  async purchaseHecathriaFromStatue() {
    if (this.activeIslandId !== "island-02" || !this.player?.alive) return { changed: false, reason: "unavailable" };
    if (this._statueExchangePending) return { changed: false, reason: "pending" };
    this._statueExchangePending = true;
    try {
      return await this.executeProgressionCommand("waifu.exchange", { exchangeId: "cordilheira-wizard-statue" });
    } finally {
      this._statueExchangePending = false;
    }
  }

  activateWaifuAbility(instanceId) {
    if (!this.player?.alive) return { changed: false, reason: 'player-unavailable' };
    const now = this.gameplaySimulation?.getTime?.() ?? 0;
    const target = this.combatDirector?.target?.alive
      ? this.combatDirector.target
      : this.combatDirector?.selectTarget(now);
    if (!this.abilityRuntime) return { changed: false, reason: 'ability-runtime-unavailable' };
    return this.abilityRuntime.activate(instanceId, target, now);
  }

  async purchaseShopItem(itemId, quantity = 1) {
    const item = getItemDefinition(itemId);
    if (!item || !Number.isSafeInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 99) {
      return { changed: false, reason: "invalid-purchase" };
    }
    return this.executeProgressionCommand("inventory.purchase", { itemId, quantity: Number(quantity) });
  }

  async purchaseShopSkin(skinId) {
    const skin = CHARACTER_SKINS[skinId];
    if (!skin?.selectable || skin.status !== 'ready' || !Number.isSafeInteger(skin.shopPrice) || skin.shopPrice < 1) {
      return { changed: false, reason: 'invalid-purchase' };
    }
    return this.executeProgressionCommand('skin.purchase', { skinId });
  }

  getQuickPotionSlots() {
    const source = Array.from({ length: 3 }, (_, index) => this.quickPotionSlots?.[index] || null);
    const reserved = new Map();
    let changed = false;
    const slots = source.map(itemId => {
      if (!itemId) return null;
      const quantity = this.itemInventory?.getQuantity(itemId) || 0;
      const used = reserved.get(itemId) || 0;
      if (used >= quantity) {
        changed = true;
        return null;
      }
      reserved.set(itemId, used + 1);
      return itemId;
    });
    if (changed) this.quickPotionSlots = slots;
    return [...slots];
  }

  getQuickPotionAvailableQuantity(itemId, slotIndex = -1) {
    if (!itemId) return 0;
    const quantity = this.itemInventory?.getQuantity(itemId) || 0;
    const reserved = this.getQuickPotionSlots().reduce((count, equippedId, index) =>
      index !== slotIndex && equippedId === itemId ? count + 1 : count, 0);
    return Math.max(0, quantity - reserved);
  }

  getQuickPotionAutoEnabled() {
    return [...(this.quickPotionAutoEnabled || [true, true, true])];
  }

  setQuickPotionAutoEnabled(index, enabled) {
    if (!Number.isInteger(index) || index < 0 || index > 2) return { changed: false, reason: 'invalid-slot' };
    if (!Array.isArray(this.quickPotionAutoEnabled)) this.quickPotionAutoEnabled = [true, true, true];
    const value = enabled === true;
    if (this.quickPotionAutoEnabled[index] === value) return { changed: false, reason: 'unchanged' };
    this.quickPotionAutoEnabled[index] = value;
    this.persistProgress();
    this.uiScene?.htmlUI?.refreshCombatControls?.();
    return { changed: true, enabled: value, slots: this.getQuickPotionAutoEnabled() };
  }

  getQuickPotionCooldown(now = this.gameplaySimulation?.getTime?.() ?? 0) {
    const remainingMs = Math.max(0, this.nextPotionUseAt - Number(now || 0));
    return { remainingMs, cooldownMs: 5000, progress: Math.max(0, Math.min(1, 1 - remainingMs / 5000)), ready: remainingMs <= 0 };
  }

  async tryUseAutomaticPotion(now = this.gameplaySimulation?.getTime?.() ?? 0) {
    if (this._automaticPotionPending) return false;
    const player = this.player;
    if (!player?.alive || !this.getQuickPotionCooldown(now).ready) return false;
    const slots = this.getQuickPotionSlots();
    const enabled = this.getQuickPotionAutoEnabled();
    const healthLow = player.health <= player.maxHealth * 0.7;
    const energyLow = player.energy <= player.maxEnergy * 0.3;
    this._automaticPotionPending = true;
    try {
      for (let index = 0; index < slots.length; index += 1) {
        if (!enabled[index] || !slots[index] || (this.itemInventory?.getQuantity(slots[index]) || 0) < 1) continue;
        const item = getItemDefinition(slots[index]);
        const shouldRestore = getItemEffects(item).some(effect =>
          effect?.type === "restore-resource" &&
          ((effect.resource === "health" && healthLow) || (effect.resource === "energy" && energyLow))
        );
        if (!shouldRestore) continue;
        const result = await this.useItem(slots[index]);
        if (!result.changed) {
          if (!["insufficient-items", "cooldown", "pending"].includes(result.reason)) this.nextPotionUseAt = now + 1000;
          continue;
        }
        this.uiScene?.htmlUI?.refreshCombatControls?.();
        return true;
      }
      return false;
    } finally {
      this._automaticPotionPending = false;
    }
  }


  setQuickPotionSlot(index, itemId) {
    if (!Number.isInteger(index) || index < 0 || index > 2) return { changed: false, reason: 'invalid-slot' };
    const item = itemId ? getItemDefinition(itemId) : null;
    if (itemId && !isUsableItem(item)) {
      return { changed: false, reason: 'item-not-usable' };
    }
    if (!Array.isArray(this.quickPotionSlots)) this.quickPotionSlots = [null, null, null];
    if (this.quickPotionSlots[index] === (itemId || null)) return { changed: false, reason: 'unchanged' };
    if (itemId && this.getQuickPotionAvailableQuantity(itemId, index) < 1) {
      return { changed: false, reason: 'insufficient-items' };
    }
    this.quickPotionSlots[index] = itemId || null;
    this.persistProgress();
    this.uiScene?.htmlUI?.refresh?.();
    return { changed: true, slots: this.getQuickPotionSlots() };
  }

  async useItem(itemId) {
    if (this._itemUsePending) return { changed: false, reason: "pending" };
    this._itemUsePending = true;
    try {
    const item = getItemDefinition(itemId);
    const player = this.player;
    const effects = getItemEffects(item);
    if (!isUsableItem(item)) return { changed: false, reason: "item-not-usable" };
    if (!player?.alive) return { changed: false, reason: "player-unavailable" };
    const now = this.gameplaySimulation?.getTime?.() ?? 0;
    const cooldown = this.getQuickPotionCooldown(now);
    if (!cooldown.ready) return { changed: false, reason: "cooldown", remainingMs: cooldown.remainingMs };
    if ((this.itemInventory?.getQuantity(itemId) || 0) < 1) return { changed: false, reason: "insufficient-items" };

    const canRestore = effects.some(effect =>
      effect?.type === "restore-resource" && Number.isFinite(effect.amount) && effect.amount > 0 &&
      ((effect.resource === "health" && player.health < player.maxHealth) ||
       (effect.resource === "energy" && player.energy < player.maxEnergy))
    );
    const hasTimedEffect = effects.some(effect => effect?.type === "modify-stat" && Number.isFinite(effect.durationMs) && effect.durationMs > 0);
    const hasQualityEffect = effects.some(effect => effect?.type === "guarantee-next-card-quality");
    if (!canRestore && !hasTimedEffect && !hasQualityEffect) return { changed: false, reason: "no-effect" };

    const consumed = await this.executeProgressionCommand("inventory.consume", { itemId, quantity: 1 });
    if (!consumed?.changed) return consumed || { changed: false, reason: "inventory-unavailable" };

    const restored = {};
    for (const effect of effects) {
      if (effect?.type !== "restore-resource" || !Number.isFinite(effect.amount) || effect.amount <= 0) continue;
      if (effect.resource === "health") {
        const before = player.health;
        player.restoreHealth(effect.amount);
        restored.health = (restored.health || 0) + player.health - before;
      } else if (effect.resource === "energy") {
        const before = player.energy;
        player.restoreEnergy(effect.amount);
        restored.energy = (restored.energy || 0) + player.energy - before;
      }
    }
    const timedEffects = this.consumableEffects?.applyItem(item, Date.now());
    const restoredTotal = Object.values(restored).reduce((sum, amount) => sum + amount, 0);
    this.nextPotionUseAt = now + 5000;
    this.uiScene?.htmlUI?.refreshCombatControls?.();
    return {
      changed: true, restored, restoredTotal, activeEffects: timedEffects?.count || 0,
      qualityBoostActivated: hasQualityEffect, quantity: this.itemInventory?.getQuantity(itemId) || 0
    };
    } finally {
      this._itemUsePending = false;
    }
  }

  async giveGiftToWaifu(instanceId, itemId, quantity = 1) {
    if (!this.waifuGifts) return { changed: false, reason: 'gift-system-unavailable' };
    return this.waifuGifts.giveGift(instanceId, itemId, quantity);
  }

  applyProtectedState() {
    const state = globalThis.colecionadorCloudSync?.account?.state;
    if (!state || !this.saveManager) return false;
    if (this.player && state.player) {
      this.player.level = Math.max(1, Math.floor(Number(state.player.level) || this.player.level));
      this.player.experience = Math.max(0, Math.floor(Number(state.player.experience) || 0));
      this.player.statPoints = Math.max(0, Math.floor(Number(state.player.statPoints) || 0));
    }
    const cards = Array.isArray(state.waifus) ? state.waifus.map(card => ({
      ...card,
      intimacy: { level: 1, experience: 0, experienceToNextLevel: 100, ...(card.intimacy || state.waifuIntimacy?.[card.instanceId] || {}) }
    })) : [];
    const previousCards = Array.isArray(this.waifuCollection) ? this.waifuCollection.slice() : [];
    const previousById = new Map(previousCards.map(card => [card.instanceId, card]));
    const nextById = new Map(cards.map(card => [card.instanceId, card]));
    const addedCards = cards.filter(card => !previousById.has(card.instanceId));
    const removedCards = previousCards.filter(card => !nextById.has(card.instanceId));
    const updatedCards = cards.filter(card => previousById.has(card.instanceId) &&
      JSON.stringify(previousById.get(card.instanceId)) !== JSON.stringify(card));
    if (Array.isArray(this.waifuCollection)) this.waifuCollection.splice(0, this.waifuCollection.length, ...cards);
    if (this.waifuCollectionStore) this.waifuCollectionStore.collection = this.waifuCollection;
    if (this.waifuHouse) {
      this.waifuHouse.collection = this.waifuCollection;
      this.waifuHouse.slots = Array.from({ length: 12 }, (_, index) => state.waifuHouseSlots?.[index] || null);
      this.waifuHouse.reconcile();
    }
    if (this.itemInventory) {
      this.itemInventory.items = { ...(state.inventoryItems || {}) };
      this.itemInventory.gold = Math.max(0, Math.floor(Number(state.inventoryGold) || 0));
    }
    this.guaranteedCardQualityUntil = Math.max(0, Number(state.guaranteedCardQualityUntil) || 0);
    Object.assign(this.saveManager.data, {
      inventoryItems: { ...(state.inventoryItems || {}) },
      inventoryGold: this.itemInventory?.getGold?.() || 0,
      waifus: cards,
      waifuIntimacy: { ...(state.waifuIntimacy || {}) },
      waifuHouseSlots: this.waifuHouse?.toSaveData?.() || Array(12).fill(null),
      guaranteedCardQualityUntil: this.guaranteedCardQualityUntil,
      skinCards: Array.isArray(state.skinCards) ? [...state.skinCards] : [DEFAULT_CHARACTER_SKIN],
      selectedSkinId: state.selectedSkinId || DEFAULT_CHARACTER_SKIN,
      achievements: Array.isArray(state.achievements) ? [...state.achievements] : []
    });
    if (this.waifuEquipment) {
      this.waifuEquipment.collection = this.waifuCollection;
      if (this.waifuEquipment.reconcile()) this.waifuEquipment.notifyChange();
    }
    this.abilityRuntime?.reconcileEquipment();
    if (addedCards.length) this.waifuCollectionStore?.notifyMany?.('added', addedCards);
    if (updatedCards.length) this.waifuCollectionStore?.notifyMany?.('updated', updatedCards);
    if (removedCards.length) this.waifuCollectionStore?.notifyMany?.('removed', removedCards);
    this.events.emit('waifu:collection-updated');
    this.uiScene?.htmlUI?.refresh?.();
    return true;
  }

  async executeProgressionCommand(type, payload) {
    const cloud = globalThis.colecionadorCloudSync;
    if (!cloud?.executeCommand || cloud.sessionBlocked) return { changed: false, reason: "server-unavailable" };
    try {
      const result = await cloud.executeCommand(type, payload);
      this.applyProtectedState();
      this.events.emit("progression:updated");
      return result;
    } catch (error) {
      this.applyProtectedState();
      this.events.emit("progression:updated");
      console.warn("Operação protegida recusada pelo servidor:", type, error);
      return { changed: false, reason: error?.code || "server-error" };
    }
  }

  async claimReward(sourceType, sourceId) {
    if (typeof sourceId !== "string" || !sourceId) return { changed: false, reason: "invalid-source" };
    const result = await this.executeProgressionCommand("reward.claim", {
      eventId: crypto.randomUUID(), sourceType, sourceId
    });
    if (!result?.changed) console.warn("A recompensa não foi confirmada pelo servidor.", result?.reason);
    return result;
  }

  persistProgress() {
    if (!this.player || !this.saveManager) return false;
    return this.writeProgress();
  }

  writeProgress(overrides = {}) {
    if (!this.player || !this.saveManager) return false;
    const islandPositions = { ...(this.saveManager.data?.islandPositions || {}) };
    islandPositions[this.activeIslandId || 'island-01'] = { x: this.player.x, y: this.player.y };
    const saved = this.saveManager.save({
      score: this.score, player: this.player.toSaveData(), waifus: this.waifuCollection || [],
      equippedWaifuIds: this.waifuEquipment?.toSaveData() || [],
      waifuHouseSlots: this.waifuHouse?.toSaveData() || Array(12).fill(null),
      inventoryItems: this.itemInventory?.toSaveData() || {},
      inventoryGold: this.itemInventory?.getGold() || 0,
      quickPotionSlots: this.getQuickPotionSlots(),
      quickPotionAutoEnabled: this.getQuickPotionAutoEnabled(),
      activeConsumableEffects: this.consumableEffects?.toSaveData() || [],
      guaranteedCardQualityUntil: this.guaranteedCardQualityUntil || 0,
      selectedSkinId: this.skinManager?.getSelectedSkin() || DEFAULT_CHARACTER_SKIN,
      currentIslandId: this.activeIslandId || 'island-01', islandPositions,
      islandCoordinateVersions: this.islandCoordinateVersions || {},
      achievements: this.achievementManager?.toSaveData() || this.saveManager.data?.achievements || [],
      ...overrides
    });
    if (!saved) return false;
    return Boolean(globalThis.colecionadorCloudSync?.queueSave(this.saveManager.data));
  }

  flushProgress() {
    const cloud = globalThis.colecionadorCloudSync;
    if (!cloud || cloud.sessionBlocked) return false;
    cloud.flushPendingSave();
    return true;
  }

  update(time, delta = 16.67) {
    if (!this.initialized) return;
    this.consumableEffects?.update(Date.now());
    const updateStartedAt = performance.now();
    if (!this.player?.alive) this.beginPlayerDefeat();
    this.gameplaySimulation?.advance(delta, this.time.now, this.camera);
    if (this.player?.alive) {
      void this.tryUseAutomaticPotion(this.gameplaySimulation?.getTime?.() ?? this.time.now);
    } else {
      this.beginPlayerDefeat();
    }
    this.northernGothicWarChieftainEncounter?.update(delta, time);
    this.abilityVfx?.update();
    const combatTarget = this.combatDirector?.target;
    const bossEncounter = Boolean(combatTarget?.isBoss || combatTarget?.definition?.category === 'boss');
    this.audioManager?.setCombat(this.player?.isInCombat(this.time.now) === true, { boss: bossEncounter });
    this.audioManager?.setLoopEffect('player.footsteps', this.player?.alive === true && this.player?.moving === true);
    this.cameraController?.update(delta);
    if (!this.movementEngine?.destination) this.destinationMarker?.setVisible(false);
    this.performanceMonitor?.update(delta, performance.now() - updateStartedAt, this.monsterManager?.metrics);
  }


  beginPlayerDefeat() {
    if (this._deathFlowStarted || !this.player || this.player.alive) return;
    this._deathFlowStarted = true;
    this._playerDefeatedAt = Date.now();
    this.movementEngine?.clearManualDestination();
    this.movementEngine?.resetIntent('player');
    this.movementIntents?.clearAll();
    this.gameplayCommands?.clear();
    if (this.combatDirector) { this.combatDirector.target = null; this.combatDirector.targetId = null; }
    this.combatResolver?.setTarget(null);
    this.effectScheduler?.clear();
    this.audioManager?.setCombat(false);
    this.audioManager?.setLoopEffect('player.footsteps', false);
    const startDefeatSequence = () => {
      if (!this._deathFlowStarted || !this.player || this.player.alive) return;
      if (this.uiScene?.showDefeatSequence) this.uiScene.showDefeatSequence(() => this.respawnPlayer());
      else this.time.delayedCall(1900, () => this.respawnPlayer());
    };
    const started = this.characterRenderer?.playAction('dying');
    const sprite = this.characterRenderer?.sprite;
    if (started && sprite?.anims?.isPlaying) sprite.once('animationcomplete', startDefeatSequence);
    else this.time.delayedCall(900, startDefeatSequence);
  }

  getBaseRespawnPoint() {
    const baseSpawn = getIslandDefinition('island-07')?.spawn || { x: 2048, y: 1536 };
    return this.navigation?.findNearestWalkablePoint(baseSpawn.x, baseSpawn.y, 64)
      || { x: baseSpawn.x, y: baseSpawn.y };
  }

  async authorizeRewardedRevive() {
    if (!this._deathFlowStarted || !this.player || this.player.alive) return false;
    const result = await this.executeProgressionCommand("player.revive", {
      eventId: crypto.randomUUID()
    });
    if (result?.reviveAuthorized !== true) return false;
    return this.respawnPlayer();
  }

  respawnPlayer() {
    if (!this._deathFlowStarted || !this.player || this.player.alive) return false;

    if (this.activeIslandId !== 'island-07') {
      const playerData = this.player.toSaveData();
      playerData.health = this.player.maxHealth;
      playerData.energy = this.player.maxEnergy;
      // Drena gravações pendentes antes de mudar o destino, como no teletransporte.
      // Em seguida persiste o estado completo usando o mesmo fluxo de escrita da transição normal.
      this.flushProgress();
      const islandPositions = { ...(this.saveManager.data?.islandPositions || {}) };
      delete islandPositions[this.activeIslandId];
      islandPositions['island-07'] = { ...getIslandDefinition('island-07').spawn };
      if (!this.writeProgress({ player: playerData, currentIslandId: 'island-07', islandPositions })) return false;
      this._islandTransitionPending = true;
      this.registry.set('activeIslandId', 'island-07');
      this.registry.set('respawnAtFullHealth', true);
      this.showLoadingScreen?.('Retornando à Base...');
      this.scene.restart();
      return true;
    }

    const point = this.getBaseRespawnPoint();
    this.player.setPosition(point.x, point.y);
    this.player.alive = true;
    this.player.health = this.player.maxHealth;
    this.player.energy = this.player.maxEnergy;
    this.player.moving = false;
    this.player.stunnedUntil = 0;
    this.player.inCombatUntil = 0;
    this.player.invulnerableUntil = (this.gameplaySimulation?.getTime?.() ?? this.time.now) + 2000;
    this.movementEngine?.resetIntent('player');
    this.movementEngine?.setPaused(false);
    this.movementIntents?.clearAll();
    if (this.combatDirector) { this.combatDirector.target = null; this.combatDirector.targetId = null; }
    this.combatResolver?.setTarget(null);
    this.characterRenderer?.cancelAction({ force: true });
    this.characterRenderer?.setTransform(point.x, point.y);
    this.characterRenderer?.setMoving(false);
    this.cameraController?.followPlayer();
    this.cameraController?.clampToWorld();
    this._deathFlowStarted = false;
    this.persistProgress();
    this.flushProgress();
    return true;
  }

  showLevelUpNotice(level) {
    this.events.emit('player-level-up', level);
    const n = this.add.text(this.scale.width/2,this.scale.height*.22,'NÍVEL '+level+'!',{fontSize:'28px',color:'#fde68a',fontStyle:'bold',stroke:'#422006',strokeThickness:5}).setOrigin(.5).setScrollFactor(0).setDepth(1250);
    this.tweens.add({targets:n,y:n.y-34,alpha:0,duration:1800,onComplete:()=>n.destroy()});
  }

  handleInitializationFailure(error, logMessage, userMessage) {
    console.error(logMessage, error);
    this._initializationFailed = true;
    try {
      this.shutdown();
    } catch (shutdownError) {
      console.error('Falha ao liberar recursos após erro de inicialização.', shutdownError);
    }
    const detail = error?.message || String(error);
    const message = userMessage.includes(detail) ? userMessage : userMessage + ' Detalhe: ' + detail;
    window.dispatchEvent(new CustomEvent('colecionador:loading-error', { detail: { message: message.slice(0, 140) } }));
  }

  shutdown() {
    if (this._shutdownCompleted) return;
    this._shutdownCompleted = true;
    if (window.__colecionadorE2E && window.__colecionadorE2E.getCombatState) {
      delete window.__colecionadorE2E;
    }
    this._shutdownRequested = true;
    this.initialized = false;
    if (!this._islandTransitionPending && !this._initializationFailed) this.flushProgress();
    this.audioManager?.destroy();
    this.audioManager = null;

    if (this.scene.isActive('GameUI')) this.scene.stop('GameUI');
    this.layoutEditor?.destroy();
    this.layoutEditor = null;
    this.cameraController?.destroy();
    this.cameraController = null;
    this.camera = null;
    this.gameSystemsBootstrap?.destroy();
    this.demonAltarSystem?.destroy(); this.demonAltarSystem = null;
    this.waifuEquipment?.destroy(); this.waifuEquipment = null;
    this.waifuHouse?.destroy(); this.waifuHouse = null;
    this.waifuGifts?.destroy(); this.waifuGifts = null;
    this.waifuIntimacy?.destroy(); this.waifuIntimacy = null;
    this.achievementManager?.destroy(); this.achievementManager = null;
    this.waifuCollectionStore?.destroy(); this.waifuCollectionStore = null;
    this.consumableEffects?.destroy(); this.consumableEffects = null;
    this.itemInventory?.destroy(); this.itemInventory = null;
    this.gameSystemsBootstrap = null;
    this.saveManager = null;
    window.removeEventListener('colecionador:cloud-account', this._onCloudAccountChange);
    window.removeEventListener('colecionador:cloud-session-blocked', this._onCloudSessionBlocked);
    this.skinManager?.destroy();
    this.skinManager = null;
    this.savedProgress = null;
    this.uiCamera = null;
    this.northernGothicWarChieftainEncounter?.destroy();
    this.northernGothicWarChieftainEncounter = null;
    this.bossManager?.destroy(); this.bossManager = null;
    this.monsterManager?.destroy();
    this.characterRenderer?.destroy();
    this.worldBootstrap?.destroy();
    this.worldBootstrap = null;
    this.islandLoader?.release();
    this.islandLoader = null;
    this.worldTransition = null;
    this.islandConfig = null;
    this.characterRenderer = null;
    this.player = null;
    this.uiScene = null;
    this.monsterManager = null;
  }
}
