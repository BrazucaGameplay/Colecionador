import * as Phaser from 'phaser';
import Player from '../entities/Player.js';
import CharacterSpriteRenderer from '../rendering/characters/CharacterSpriteRenderer.js';
import { attachPlayerSpriteRegistry, loadPlayerSpriteSkin } from '../rendering/characters/CharacterSpriteAssetLoader.js';
import SkinManager from '../rendering/characters/SkinManager.js';
import MonsterManager from '../systems/monsters/MonsterManager.js';
import BossManager from '../systems/bosses/BossManager.js';
import NorthernGothicWarChieftainEncounter from '../world/boss-encounters/NorthernGothicWarChieftainEncounter.js';
import { rollBossDrops } from '../systems/bosses/BossDropResolver.js';
import { rollMonsterDrops } from '../systems/monsters/MonsterDropResolver.js';
import IslandLoader from '../world/islands/IslandLoader.js';
import { getIslandDefinition } from '../world/islands/IslandCatalog.js';
import WorldTransition from '../world/transitions/WorldTransition.js';
import { SAVE_KEY } from '../core/config/index.js';
import WorldBootstrap from '../world/WorldBootstrap.js';
import CameraController from '../systems/camera/CameraController.js';
import SaveManager from '../systems/persistence/SaveManager.js';
import DebouncedSaveScheduler from '../systems/persistence/DebouncedSaveScheduler.js';
import GameSystemsBootstrap from '../core/lifecycle/GameSystemsBootstrap.js';
import WaifuEquipmentManager from '../systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../systems/waifus/WaifuAbilitySystem.js';
import WaifuHouseManager from '../systems/waifus/WaifuHouseManager.js';
import WaifuIntimacyManager from '../systems/waifus/WaifuIntimacyManager.js';
import WaifuCollectionStore from '../systems/waifus/WaifuCollectionStore.js';
import WaifuGiftManager from '../systems/waifus/WaifuGiftManager.js';
import ItemInventoryManager from '../systems/items/ItemInventoryManager.js';
import { getItemDefinition } from '../data/items/catalog.js';
import { getWaifuDefinition } from '../data/waifus/catalog.js';
import AudioManager from '../systems/audio/AudioManager.js';
import { advanceStatueOffering, normalizeStatueOffering, STATUE_REQUIRED_CARDS } from '../systems/progression/StatueOfferingProgress.js';
import { rollHecathriaQuality } from '../systems/progression/HecathriaQualityRoll.js';


// Teste de escala: ilha circular com 4096 px de diâmetro.

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  async create() {
    this.initialized = false;
    this._deathFlowStarted = false;
    this._shutdownRequested = false;
    this._shutdownCompleted = false;
    this._initializationFailed = false;
    this._islandTransitionPending = false;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    // Preload e Game são cenas distintas. Reanexar os dados registrados ao contexto desta cena.
    attachPlayerSpriteRegistry(this);
    this.saveManager = new SaveManager({ key: SAVE_KEY });
    this.saveScheduler = new DebouncedSaveScheduler(() => this.writeProgress(), { delay: 1000 });
    this._flushOnPageHide = () => this.flushProgress();
    this._flushOnVisibilityChange = () => {
      if (document.visibilityState === 'hidden') this.flushProgress();
    };
    this._flushOnNativePause = () => this.flushProgress();
    window.addEventListener('pagehide', this._flushOnPageHide);
    document.addEventListener('visibilitychange', this._flushOnVisibilityChange);
    document.addEventListener('pause', this._flushOnNativePause);
    this.game.events.on(Phaser.Core.Events.PAUSE, this._flushOnNativePause);
    this.savedProgress = this.saveManager.load();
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
    this.statueOffering = normalizeStatueOffering(this.savedProgress.statueOffering);
    this.waifuHouse = new WaifuHouseManager({
      collection: this.waifuCollection,
      slots: this.savedProgress.waifuHouseSlots,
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
        // Reconcile the skill against the new equipment before persisting either state.
        // If reconciliation changes the skill, onStateChange performs the single save.
        const reconciliation = this.waifuAbilities?.reconcileEquipment();
        this.abilityRuntime?.reconcileEquipment();
        // O equipamento já foi alterado pelo manager. Mesmo se a aparência
        // não sincronizar, persista os IDs equipados; o retry corrigirá a skin depois.
        if (reconciliation?.synchronized === false || !reconciliation?.changed) this.persistProgress();
      }
    });

    this.waifuIntimacy = new WaifuIntimacyManager({ store: this.waifuCollectionStore });
    this.itemInventory = new ItemInventoryManager({ items: this.savedProgress.inventoryItems, gold: this.savedProgress.inventoryGold, onChange: () => this.persistProgress() });
    this.quickPotionSlots = Array.isArray(this.savedProgress.quickPotionSlots)
      ? Array.from({ length: 2 }, (_, index) => {
        const itemId = this.savedProgress.quickPotionSlots[index];
        const item = getItemDefinition(itemId);
        return item && (item.healthRestore > 0 || item.energyRestore > 0) ? itemId : null;
      })
      : [null, null];
    this.quickPotionAutoEnabled = Array.isArray(this.savedProgress.quickPotionAutoEnabled)
      ? Array.from({ length: 2 }, (_, index) => this.savedProgress.quickPotionAutoEnabled[index] !== false)
      : [true, true];
    this.nextPotionUseAt = 0;
    this.waifuGifts = new WaifuGiftManager({
      inventory: this.itemInventory,
      intimacy: this.waifuIntimacy,
      onItemUsed: payload => this.events.emit('item:used', payload)
    });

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
    const savedPosition = this.activeIslandId === 'island-07' ? null : this.savedProgress.islandPositions?.[this.activeIslandId];
    const playerSpawn = savedPosition && Number.isFinite(savedPosition.x) && Number.isFinite(savedPosition.y)
      ? (this.navigation.findNearestWalkablePoint(savedPosition.x, savedPosition.y) || defaultSpawn)
      : defaultSpawn;

    // Logical player state remains independent of its visual renderer.
    this.player = new Player({ x: playerSpawn.x, y: playerSpawn.y, speed: 220, saveData: this.savedProgress.player });
    const initialCharacterSkinId = this.registry.get('initialCharacterSkinId') || 'skin_01';
    this.characterRenderer = new CharacterSpriteRenderer(this, {
      x: playerSpawn.x,
      y: playerSpawn.y,
      depthManager: this.depthManager,
      skinId: initialCharacterSkinId
    });
    // SkinManager usa DEFAULT_CHARACTER_SKIN como única fonte da aparência básica.
    this.skinManager = new SkinManager({
      selectedSkin: initialCharacterSkinId,
      assetValidator: id => this.characterRenderer?.isSkinLoaded(id) ?? false,
      onLoadSkin: skinId => loadPlayerSpriteSkin(this, skinId),
      onChange: ({ selectedSkin }) => {
        const result = this.characterRenderer?.setSkin(selectedSkin);
        if (!result?.changed) return result || { changed: false, reason: 'renderer-unavailable' };
        // UI refresh belongs to WaifuAbilitySystem.onStateChange, after the
        // ability state has committed; do not expose an intermediate state.
        return result;
      }
    });
    this.waifuAbilities = new WaifuAbilitySystem({
      equipment: this.waifuEquipment,
      activeSkinIds: this.savedProgress.activeWaifuSkinIds,
      onSkinChange: ({ skinId }) => this.skinManager.selectSkin(skinId),
      canToggle: () => this.player?.alive === true,
      onStateChange: () => {
        this.persistProgress();
      }
    });
    this.waifuAbilities.restoreSkins();

    this.monsterManager = new MonsterManager(this, {
      navigation: this.navigation,
      player: this.player,
      depthManager: this.depthManager,
      spawnZones: this.islandConfig.spawnZones,
      definitions: this.islandLoader.monsterDefinitions,
      onKill: ({ monster, experience = 0 } = {}) => {
        this.score += 1;
        this.progression.award(this.player, experience);
        const drops = rollMonsterDrops(monster?.definition?.id);
        for (const drop of drops) {
          if (drop.kind === 'item') {
            this.itemInventory?.add(drop.itemId);
            continue;
          }
          if (drop.kind === 'gold') {
            this.itemInventory?.addGold(drop.amount);
            continue;
          }
          if (drop.kind !== 'waifu-card') continue;
          const acquisition = {
            waifuId: drop.waifuId,
            name: drop.name,
            quality: drop.quality,
            obtainedAt: Date.now(),
            sourceSpeciesId: monster.definition.id,
            instanceId: `waifu-${crypto.randomUUID()}`
          };
          this.waifuCollectionStore.add(acquisition);
          this.waifuEquipment?.setCollection(this.waifuCollection);
          this.waifuHouse?.setCollection(this.waifuCollection);
          // A carta entra na coleção e é salva sem gerar aviso flutuante na tela.
        }
        this.persistProgress();
      }
    });

    const bossEncounter = this.islandLoader.bossEncounters?.[0] || null;
    this.bossManager = bossEncounter ? new BossManager(this, {
      navigation: this.navigation,
      player: this.player,
      depthManager: this.depthManager,
      encounter: bossEncounter,
      definition: this.islandLoader.bossDefinitions[bossEncounter.bossId],
      onKill: ({ monster, experience = 0 } = {}) => {
        this.progression.award(this.player, experience);
        for (const drop of rollBossDrops(monster?.definition?.id)) {
          if (drop.kind === 'item') {
            this.itemInventory?.add(drop.itemId);
            continue;
          }
          if (drop.kind === 'gold') {
            this.itemInventory?.addGold(drop.amount);
            continue;
          }
          if (drop.kind !== 'waifu-card') continue;
          const acquisition = {
            waifuId: drop.waifuId,
            name: drop.name,
            quality: drop.quality,
            obtainedAt: Date.now(),
            sourceBossId: monster.definition.id,
            instanceId: `waifu-${crypto.randomUUID()}`
          };
          this.waifuCollectionStore.add(acquisition);
          this.waifuEquipment?.setCollection(this.waifuCollection);
          this.waifuHouse?.setCollection(this.waifuCollection);
        }
        this.persistProgress();
      }
    }) : null;

    if (this.activeIslandId === 'island-05') {
      this.northernGothicWarChieftainEncounter = new NorthernGothicWarChieftainEncounter(this, {
        player: this.player,
        navigation: this.navigation,
        spawnPoint: { x: 2787, y: 1000 },
        onKill: monster => {
          this.score += 1;
          for (const drop of rollBossDrops(monster?.id)) {
            if (drop.kind === 'item') { this.itemInventory?.add(drop.itemId); continue; }
            if (drop.kind === 'gold') { this.itemInventory?.addGold(drop.amount); continue; }
            if (drop.kind !== 'waifu-card') continue;
            const acquisition = {
              waifuId: drop.waifuId, name: drop.name, quality: drop.quality,
              obtainedAt: Date.now(), sourceBossId: monster.id,
              instanceId: `waifu-${crypto.randomUUID()}`
            };
            this.waifuCollectionStore.add(acquisition);
            this.waifuEquipment?.setCollection(this.waifuCollection);
            this.waifuHouse?.setCollection(this.waifuCollection);
          }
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

    this.cameraController = new CameraController(this);
    this.camera = this.cameraController.initialize(this.characterRenderer.sprite);

    if (import.meta.env.DEV && this.activeIslandId === 'island-07' && new URLSearchParams(window.location.search).get('layoutEditor') === '1') {
      const { default: IslandLayoutEditor } = await import('../devtools/island-layout-editor.js');
      this.layoutEditor = new IslandLayoutEditor(this);
    }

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

    // Game permanece ativo enquanto a interface é exibida em cena própria.
    this.scene.launch('GameUI');

    this._cooldown = 0;
    this.initialized = true;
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

  tryInteractWithIslandHub(worldX, worldY) {
    const interaction = this.islandConfig?.interactions?.islandHub;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    const dx = worldX - interaction.x;
    const dy = worldY - interaction.y;
    if ((dx * dx) / (interaction.radiusX ** 2) + (dy * dy) / (interaction.radiusY ** 2) > 1) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    if (this.activeIslandId !== 'island-07') {
      return this.worldTransition?.travelTo('island-07') === true;
    }
    this.uiScene?.openPanel('islands');
    return true;
  }
  tryInteractWithStatueExchange(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-02' ? this.islandConfig?.interactions?.statueExchange : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    const hitX = interaction.x + (Number(interaction.hitArea?.offsetX) || 0);
    const hitY = interaction.y + (Number(interaction.hitArea?.offsetY) || 0);
    const dx = worldX - hitX, dy = worldY - hitY;
    const radiusX = Number(interaction.hitArea?.radiusX) || 0;
    const radiusY = Number(interaction.hitArea?.radiusY) || radiusX;
    if (!(radiusX > 0) || !(radiusY > 0) || (dx * dx) / (radiusX ** 2) + (dy * dy) / (radiusY ** 2) > 1) return false;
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
    const dx = worldX - interaction.x, dy = worldY - interaction.y;
    const rx = Number(interaction.hitArea?.radiusX) || 0, ry = Number(interaction.hitArea?.radiusY) || rx;
    if (!(rx > 0) || !(ry > 0) || dx * dx / (rx * rx) + dy * dy / (ry * ry) > 1) return false;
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
    const dx = worldX - interaction.x, dy = worldY - interaction.y;
    const radiusX = Number(interaction.hitArea?.radiusX) || 0;
    const radiusY = Number(interaction.hitArea?.radiusY) || radiusX;
    if (!(radiusX > 0) || !(radiusY > 0) || (dx * dx) / (radiusX ** 2) + (dy * dy) / (radiusY ** 2) > 1) return false;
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
    const dx = worldX - interaction.x, dy = worldY - interaction.y;
    const radiusX = Number(interaction.hitArea?.radiusX) || 0, radiusY = Number(interaction.hitArea?.radiusY) || radiusX;
    if (!(radiusX > 0) || !(radiusY > 0) || (dx * dx) / (radiusX ** 2) + (dy * dy) / (radiusY ** 2) > 1) return false;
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
    const dx = worldX - interaction.x, dy = worldY - interaction.y;
    const radiusX = Number(interaction.hitArea?.radiusX) || 0, radiusY = Number(interaction.hitArea?.radiusY) || radiusX;
    if (!(radiusX > 0) || !(radiusY > 0) || (dx * dx) / (radiusX ** 2) + (dy * dy) / (radiusY ** 2) > 1) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('bestiary');
    return true;
  }

  tryInteractWithShop(worldX, worldY) {
    const interaction = this.activeIslandId === 'island-07' ? this.islandConfig?.interactions?.shop : null;
    if (!interaction || !this.player?.alive || !Number.isFinite(worldX) || !Number.isFinite(worldY)) return false;
    const dx = worldX - interaction.x, dy = worldY - interaction.y;
    const radiusX = Number(interaction.hitArea?.radiusX) || 0;
    const radiusY = Number(interaction.hitArea?.radiusY) || radiusX;
    if (!(radiusX > 0) || !(radiusY > 0) || (dx * dx) / (radiusX ** 2) + (dy * dy) / (radiusY ** 2) > 1) return false;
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
    const dx = worldX - interaction.x, dy = worldY - interaction.y;
    const radiusX = Number(interaction.hitArea?.radiusX) || 0;
    const radiusY = Number(interaction.hitArea?.radiusY) || radiusX;
    if (!(radiusX > 0) || !(radiusY > 0) || (dx * dx) / (radiusX ** 2) + (dy * dy) / (radiusY ** 2) > 1) return false;
    if (Math.hypot(this.player.x - interaction.x, this.player.y - interaction.y) > interaction.activationRange) {
      const approach = this.navigation?.findNearestWalkablePoint(interaction.approach.x, interaction.approach.y, 32);
      if (approach) this.gameplayCommands?.enqueue({ type: 'move-player', x: approach.x, y: approach.y });
      return true;
    }
    this.uiScene?.openPanel('inventory');
    return true;
  }

  getDemonAltarState() {
    const cards = (this.waifuHouse?.getAvailableCards?.() || []).filter(card => card?.waifuId && card?.instanceId);
    return { availableCards: cards.length, canSacrifice: this.activeIslandId === 'island-07' && !this._demonAltarPending && cards.length > 0, pending: this._demonAltarPending === true };
  }

  sacrificeCardsAtDemonAltar(ids) {
    if (this.activeIslandId !== 'island-07' || !this.player?.alive) return { changed: false, reason: 'unavailable' };
    if (this._demonAltarPending) return { changed: false, reason: 'pending' };
    if (!Array.isArray(this.waifuCollection) || !Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length || ids.some(id => typeof id !== 'string' || !id)) return { changed: false, reason: 'invalid-selection' };
    if (!this.saveManager || !this.saveScheduler || !this.itemInventory) return { changed: false, reason: 'save-unavailable' };
    const available = this.waifuHouse?.getAvailableCards?.().filter(card => card?.waifuId && card?.instanceId) || [];
    const byId = new Map(available.map(card => [card.instanceId, card]));
    const consumed = ids.map(id => byId.get(id));
    if (byId.size !== available.length || consumed.some(card => !card)) return { changed: false, reason: 'invalid-selection' };
    const reward = consumed.reduce((sum, card) => sum + getDemonCoinValue({ rarity: getWaifuDefinition(card.waifuId)?.rarity, quality: card.quality }), 0);
    if (!Number.isSafeInteger(reward) || reward < 1) return { changed: false, reason: 'invalid-selection' };

    const oldCollection = this.waifuCollection.slice();
    const oldSlots = this.waifuHouse?.toSaveData() || Array(12).fill(null);
    const oldEquipped = this.waifuEquipment?.toSaveData() || [];
    const oldItems = this.itemInventory.toSaveData();
    this._demonAltarPending = true;
    let failureReason = 'processing-failed';

    try {
      const selected = new Set(ids);
      for (let index = this.waifuCollection.length - 1; index >= 0; index -= 1) {
        if (selected.has(this.waifuCollection[index]?.instanceId)) this.waifuCollection.splice(index, 1);
      }
      this.waifuHouse?.setCollection(this.waifuCollection);
      this.waifuEquipment?.setCollection(this.waifuCollection);
      const added = this.itemInventory.add('demon-coin', reward);
      if (!added.changed) {
        failureReason = added.reason || 'inventory-update-failed';
        throw new Error(failureReason);
      }
      if (!this.persistProgress() || !this.flushProgress()) {
        failureReason = 'save-failed';
        throw new Error(failureReason);
      }
    } catch (error) {
      this.waifuCollection.splice(0, this.waifuCollection.length, ...oldCollection);
      if (this.waifuHouse) {
        this.waifuHouse.collection = this.waifuCollection;
        this.waifuHouse.slots = oldSlots.slice();
      }
      if (this.waifuEquipment) {
        this.waifuEquipment.collection = this.waifuCollection;
        this.waifuEquipment.equippedIds = oldEquipped.slice();
      }
      this.itemInventory.items = { ...oldItems };
      try {
        this.waifuAbilities?.reconcileEquipment();
        this.abilityRuntime?.reconcileEquipment();
      } catch (rollbackError) {
        console.warn('Falha ao reconciliar os sistemas após reverter o sacrifício.', rollbackError);
      }
      try {
        if (this.persistProgress()) this.flushProgress();
      } catch (rollbackSaveError) {
        console.warn('Não foi possível persistir a restauração do sacrifício.', rollbackSaveError);
      }
      console.warn('O sacrifício não foi concluído; coleção e inventário foram restaurados.', error);
      return { changed: false, reason: failureReason };
    } finally {
      this._demonAltarPending = false;
    }

    try {
      this.events.emit('waifu:collection-updated');
    } catch (error) {
      console.warn('Falha ao atualizar a interface após o sacrifício confirmado.', error);
    }
    return { changed: true, consumedCount: consumed.length, reward, balance: this.itemInventory.getQuantity('demon-coin') };
  }

  getStatueExchangeState() {
    const availableCards = (this.waifuHouse?.getAvailableCards?.() || [])
      .filter(card => card?.waifuId).length;
    const { offeredCount } = normalizeStatueOffering(this.statueOffering);
    return {
      requiredCards: STATUE_REQUIRED_CARDS,
      offeredCount,
      remainingCards: STATUE_REQUIRED_CARDS - offeredCount,
      availableCards,
      completed: false,
      canAdd: this.activeIslandId === 'island-02' && !this._statueExchangePending && availableCards > 0,
      pending: this._statueExchangePending === true
    };
  }

  offerCardsToStatue(selectedInstanceIds) {
    const state = this.getStatueExchangeState();
    if (this.activeIslandId !== 'island-02' || !this.player?.alive) return { changed: false, reason: 'unavailable' };
    if (this._statueExchangePending) return { changed: false, reason: 'pending' };
    if (!Array.isArray(this.waifuCollection)) return { changed: false, reason: 'insufficient-cards' };
    if (!Array.isArray(selectedInstanceIds) || selectedInstanceIds.length < 1
      || selectedInstanceIds.length > state.remainingCards
      || new Set(selectedInstanceIds).size !== selectedInstanceIds.length
      || selectedInstanceIds.some(id => typeof id !== 'string' || !id)) {
      return { changed: false, reason: 'invalid-selection' };
    }
    const validCards = this.waifuHouse?.getAvailableCards?.().filter(card => card?.waifuId) || [];
    const cardsById = new Map(validCards.map(card => [card.instanceId, card]));
    if (cardsById.size !== validCards.length) return { changed: false, reason: 'invalid-selection' };
    const consumed = selectedInstanceIds.map(id => cardsById.get(id));
    if (consumed.some(card => !card)) return { changed: false, reason: 'invalid-selection' };
    if (!this.saveManager || !this.saveScheduler) return { changed: false, reason: 'save-unavailable' };

    this._statueExchangePending = true;
    const previousCollection = this.waifuCollection.slice();
    const previousHouseSlots = this.waifuHouse?.toSaveData() || Array(12).fill(null);
    const previousEquippedIds = this.waifuEquipment?.toSaveData() || [];
    const previousOffering = { ...this.statueOffering };
    const selected = new Set(selectedInstanceIds);
    for (let index = this.waifuCollection.length - 1; index >= 0; index -= 1) {
      if (selected.has(this.waifuCollection[index]?.instanceId)) this.waifuCollection.splice(index, 1);
    }

    const offeringResult = advanceStatueOffering(previousOffering, consumed.length);
    this.statueOffering = { offeredCount: offeringResult.offeredCount };
    let acquisition = null;
    if (offeringResult.rewarded) {
      acquisition = Object.freeze({
        waifuId: 'hecathria',
        name: 'Hécathria',
        quality: rollHecathriaQuality(),
        obtainedAt: Date.now(),
        sourceInteractionId: 'cordilheira-wizard-statue',
        instanceId: 'waifu-' + crypto.randomUUID()
      });
      this.waifuCollection.push(acquisition);
    }

    this.waifuHouse?.setCollection(this.waifuCollection);
    this.waifuEquipment?.setCollection(this.waifuCollection);
    this.persistProgress();
    const saved = this.flushProgress();
    if (!saved) {
      this.waifuCollection.splice(0, this.waifuCollection.length, ...previousCollection);
      this.statueOffering = previousOffering;
      if (this.waifuHouse) { this.waifuHouse.collection = this.waifuCollection; this.waifuHouse.slots = previousHouseSlots; }
      if (this.waifuEquipment) { this.waifuEquipment.collection = this.waifuCollection; this.waifuEquipment.equippedIds = previousEquippedIds; }
      this.waifuAbilities?.reconcileEquipment();
      this.abilityRuntime?.reconcileEquipment();
      this._statueExchangePending = false;
      return { changed: false, reason: 'save-failed' };
    }
    this._statueExchangePending = false;
    return { changed: true, offeredCount: this.statueOffering.offeredCount, remainingCards: STATUE_REQUIRED_CARDS - this.statueOffering.offeredCount, rewarded: offeringResult.rewarded, acquisition, consumedCount: consumed.length };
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

  purchaseShopItem(itemId, quantity = 1) {
    const item = getItemDefinition(itemId);
    const count = Number(quantity);
    if (!item || !Number.isSafeInteger(count) || count < 1 || count > 99 || !Number.isSafeInteger(item.shopPrice) || item.shopPrice < 1) {
      return { changed: false, reason: 'invalid-purchase' };
    }
    const totalCost = item.shopPrice * count;
    if (!Number.isSafeInteger(totalCost)) return { changed: false, reason: 'invalid-purchase' };
    const payment = this.itemInventory?.spendGold(totalCost);
    if (!payment?.changed) return payment || { changed: false, reason: 'inventory-unavailable' };
    const addition = this.itemInventory.add(itemId, count);
    if (!addition.changed) {
      this.itemInventory.addGold(totalCost);
      return addition;
    }
    return { changed: true, quantity: addition.quantity, totalCost, gold: this.itemInventory.getGold() };
  }

  getQuickPotionSlots() {
    return [...(this.quickPotionSlots || [null, null])];
  }

  getQuickPotionAutoEnabled() {
    return [...(this.quickPotionAutoEnabled || [true, true])];
  }

  setQuickPotionAutoEnabled(index, enabled) {
    if (!Number.isInteger(index) || index < 0 || index > 1) return { changed: false, reason: 'invalid-slot' };
    if (!Array.isArray(this.quickPotionAutoEnabled)) this.quickPotionAutoEnabled = [true, true];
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

  tryUseAutomaticPotion(now = this.gameplaySimulation?.getTime?.() ?? 0) {
    const player = this.player;
    if (!player?.alive || !this.getQuickPotionCooldown(now).ready) return false;
    const slots = this.getQuickPotionSlots();
    const enabled = this.getQuickPotionAutoEnabled();
    const healthLow = player.health <= player.maxHealth * 0.7;
    const energyLow = player.energy <= player.maxEnergy * 0.3;
    for (let index = 0; index < slots.length; index += 1) {
      if (!enabled[index] || !slots[index] || (this.itemInventory?.getQuantity(slots[index]) || 0) < 1) continue;
      const item = getItemDefinition(slots[index]);
      const restoresHealth = Number.isFinite(item?.healthRestore) && item.healthRestore > 0;
      const restoresEnergy = Number.isFinite(item?.energyRestore) && item.energyRestore > 0;
      if ((restoresHealth && !healthLow) || (restoresEnergy && !energyLow) || (!restoresHealth && !restoresEnergy)) continue;
      const result = this.useItem(slots[index]);
      if (!result.changed) continue;
      this.uiScene?.htmlUI?.refreshCombatControls?.();
      return true;
    }
    return false;
  }

  setQuickPotionSlot(index, itemId) {
    if (!Number.isInteger(index) || index < 0 || index > 1) return { changed: false, reason: 'invalid-slot' };
    const item = itemId ? getItemDefinition(itemId) : null;
    if (itemId && (!item || !(item.healthRestore > 0 || item.energyRestore > 0))) {
      return { changed: false, reason: 'item-not-usable' };
    }
    if (itemId && (this.itemInventory?.getQuantity(itemId) || 0) < 1) {
      return { changed: false, reason: 'insufficient-items' };
    }
    if (!Array.isArray(this.quickPotionSlots)) this.quickPotionSlots = [null, null];
    if (this.quickPotionSlots[index] === (itemId || null)) return { changed: false, reason: 'unchanged' };
    this.quickPotionSlots[index] = itemId || null;
    this.persistProgress();
    this.uiScene?.htmlUI?.refresh?.();
    return { changed: true, slots: this.getQuickPotionSlots() };
  }

  useItem(itemId) {
    const item = getItemDefinition(itemId);
    const player = this.player;
    const resource = Number.isFinite(item?.healthRestore) && item.healthRestore > 0
      ? { key: 'health', current: 'health', maximum: 'maxHealth', restore: 'restoreHealth', amount: item.healthRestore }
      : Number.isFinite(item?.energyRestore) && item.energyRestore > 0
        ? { key: 'energy', current: 'energy', maximum: 'maxEnergy', restore: 'restoreEnergy', amount: item.energyRestore }
        : null;
    if (!resource) return { changed: false, reason: 'item-not-usable' };
    if (!player?.alive) return { changed: false, reason: 'player-unavailable' };
    const now = this.gameplaySimulation?.getTime?.() ?? 0;
    const cooldown = this.getQuickPotionCooldown(now);
    if (!cooldown.ready) return { changed: false, reason: 'cooldown', remainingMs: cooldown.remainingMs };
    if (player[resource.current] >= player[resource.maximum]) return { changed: false, reason: resource.key + '-full' };
    if ((this.itemInventory?.getQuantity(itemId) || 0) < 1) {
      return { changed: false, reason: 'insufficient-items' };
    }
    const previous = player[resource.current];
    const value = player[resource.restore](resource.amount);
    const restored = Math.max(0, value - previous);
    if (restored <= 0) return { changed: false, reason: 'no-effect' };
    const consumed = this.itemInventory.consume(itemId);
    if (!consumed.changed) {
      player[resource.current] = previous;
      return consumed;
    }
    this.nextPotionUseAt = now + 5000;
    this.uiScene?.htmlUI?.refreshCombatControls?.();
    return { changed: true, restored, resource: resource.key, value };
  }

  giveGiftToWaifu(instanceId, itemId) {
    if (!this.waifuGifts) return { changed: false, reason: 'gift-system-unavailable' };
    return this.waifuGifts.giveGift(instanceId, itemId);
  }

  persistProgress() {
    if (!this.player || !this.saveManager || !this.saveScheduler) return false;
    this.saveScheduler.schedule();
    return true;
  }

  writeProgress(overrides = {}) {
    if (!this.player || !this.saveManager) return false;
    const islandPositions = { ...(this.saveManager.data?.islandPositions || {}) };
    islandPositions[this.activeIslandId || 'island-01'] = { x: this.player.x, y: this.player.y };
    return this.saveManager.save({
      score: this.score, player: this.player.toSaveData(), waifus: this.waifuCollection || [],
      equippedWaifuIds: this.waifuEquipment?.toSaveData() || [],
      waifuHouseSlots: this.waifuHouse?.toSaveData() || Array(12).fill(null),
      inventoryItems: this.itemInventory?.toSaveData() || {},
      inventoryGold: this.itemInventory?.getGold() || 0,
      quickPotionSlots: this.getQuickPotionSlots(),
      quickPotionAutoEnabled: this.getQuickPotionAutoEnabled(),
      statueOffering: this.statueOffering || { offeredCount: 0 },
      activeWaifuSkinIds: this.waifuAbilities?.getActiveSkinIds() || [],
      currentIslandId: this.activeIslandId || 'island-01', islandPositions,
      islandCoordinateVersions: this.islandCoordinateVersions || {},
      ...overrides
    });
  }

  flushProgress() {
    if (!this.saveScheduler) return false;
    return this.saveScheduler.flush();
  }

  update(time, delta = 16.67) {
    if (!this.initialized) return;
    this.waifuAbilities?.retryPendingAppearanceSync(time);
    const updateStartedAt = performance.now();
    if (!this.player?.alive) {
      this.beginPlayerDefeat();
      this.cameraController?.update(delta);
      this.performanceMonitor?.update(delta, performance.now() - updateStartedAt, this.monsterManager?.metrics);
      return;
    }
    this.movementEngine?.setPaused(false);
    this.gameplaySimulation?.advance(delta, this.time.now, this.camera);
    this.tryUseAutomaticPotion(this.gameplaySimulation?.getTime?.() ?? this.time.now);
    if (!this.player?.alive) {
      this.beginPlayerDefeat();
      this.cameraController?.update(delta);
      this.performanceMonitor?.update(delta, performance.now() - updateStartedAt, this.monsterManager?.metrics);
      return;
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
    this.movementEngine?.setPaused(true);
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

  respawnPlayer() {
    if (!this._deathFlowStarted || !this.player || this.player.alive) return false;

    if (this.activeIslandId !== 'island-07') {
      const playerData = this.player.toSaveData();
      playerData.health = this.player.maxHealth;
      playerData.energy = this.player.maxEnergy;
      const islandPositions = {
        ...(this.saveManager.data?.islandPositions || {}),
        'island-07': { ...getIslandDefinition('island-07').spawn }
      };
      if (!this.saveManager.save({ player: playerData, currentIslandId: 'island-07', islandPositions })) return false;
      this._islandTransitionPending = true;
      this.registry.set('activeIslandId', 'island-07');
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
    const n = this.add.text(this.scale.width/2,this.scale.height*.22,'NÍVEL '+level+'!',{fontSize:'28px',color:'#fde68a',fontStyle:'bold',stroke:'#422006',strokeThickness:5}).setOrigin(.5).setScrollFactor(0).setDepth(1250);
    this.tweens.add({targets:n,y:n.y-34,alpha:0,duration:1800,onComplete:()=>n.destroy()});
  }

  handleInitializationFailure(error, logMessage, userMessage) {
    console.error(logMessage, error);
    this._initializationFailed = true;
    this.shutdown();
    window.dispatchEvent(new CustomEvent('colecionador:loading-error', { detail: { message: userMessage } }));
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
    this.saveScheduler?.destroy();
    this.saveScheduler = null;
    window.removeEventListener('pagehide', this._flushOnPageHide);
    document.removeEventListener('visibilitychange', this._flushOnVisibilityChange);
    document.removeEventListener('pause', this._flushOnNativePause);
    this.game.events.off(Phaser.Core.Events.PAUSE, this._flushOnNativePause);

    if (this.scene.isActive('GameUI')) this.scene.stop('GameUI');
    this.layoutEditor?.destroy();
    this.layoutEditor = null;
    this.cameraController?.destroy();
    this.cameraController = null;
    this.camera = null;
    this.gameSystemsBootstrap?.destroy();
    this.waifuAbilities?.destroy(); this.waifuAbilities = null;
    this.waifuEquipment?.destroy(); this.waifuEquipment = null;
    this.waifuHouse?.destroy(); this.waifuHouse = null;
    this.waifuGifts?.destroy(); this.waifuGifts = null;
    this.waifuIntimacy?.destroy(); this.waifuIntimacy = null;
    this.waifuCollectionStore?.destroy(); this.waifuCollectionStore = null;
    this.itemInventory?.destroy(); this.itemInventory = null;
    this.gameSystemsBootstrap = null;
    this.saveManager = null;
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
