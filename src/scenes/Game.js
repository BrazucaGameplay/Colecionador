import * as Phaser from 'phaser';
import Player from '../entities/Player.js';
import CharacterSpriteRenderer from '../rendering/characters/CharacterSpriteRenderer.js';
import { attachPlayerSpriteRegistry } from '../rendering/characters/CharacterSpriteAssetLoader.js';
import SkinManager from '../rendering/characters/SkinManager.js';
import MonsterManager from '../systems/monsters/MonsterManager.js';
import BossManager from '../systems/bosses/BossManager.js';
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
import ItemInventoryManager from '../systems/items/ItemInventoryManager.js';
import { getItemDefinition } from '../data/items/catalog.js';
import AudioManager from '../systems/audio/AudioManager.js';
import { COMBAT_EVENTS } from '../systems/combat/CombatEventPipeline.js';
import { getWaifuDefinition } from '../data/waifus/catalog.js';

const HECATHRIA_QUALITY_WEIGHTS = Object.freeze([
  Object.freeze({ quality: 'S', weight: 1 }),
  Object.freeze({ quality: 'A', weight: 2 }),
  Object.freeze({ quality: 'B', weight: 3 }),
  Object.freeze({ quality: 'C', weight: 4 }),
  Object.freeze({ quality: 'D', weight: 90 })
]);

function rollHecathriaQuality(random = Math.random) {
  const ticket = Math.max(0, Math.min(0.999999999, Number(random()))) * 100;
  let cumulative = 0;
  for (const entry of HECATHRIA_QUALITY_WEIGHTS) {
    cumulative += entry.weight;
    if (ticket < cumulative) return entry.quality;
  }
  return 'D';
}

// Teste de escala: ilha circular com 4096 px de diâmetro.

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  async create() {
    this.initialized = false;
    this._shutdownRequested = false;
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
    const requestedIslandId = this.savedProgress.currentIslandId || this.registry.get('activeIslandId') || 'island-01';
    this.islandConfig = getIslandDefinition(requestedIslandId) || getIslandDefinition('island-01');
    this.activeIslandId = this.islandConfig.id;
    this.islandLoader = new IslandLoader(this);
    try {
      await this.islandLoader.load(this.islandConfig, {
        onProgress: (progress, message) => this.notifyLoadingProgress(progress, message)
      });
    } catch (error) {
      this.islandLoader?.release();
      this.islandLoader = null;
      console.error('Não foi possível carregar a ilha ativa.', error);
      window.dispatchEvent(new CustomEvent('colecionador:loading-error', { detail: { message: 'Falha ao carregar a ilha. Recarregue o jogo.' } }));
      return;
    }
    if (this._shutdownRequested) return;
    this.anims.create({
      key: 'hecathria-decree-vfx',
      frames: Array.from({ length: 15 }, (_, index) => ({ key: 'hecathria-decree-vfx-' + String(index).padStart(3, '0') })),
      frameRate: 15 / 4,
      repeat: -1
    });
    this.anims.create({
      key: 'azrathia-seismic-fist-impact',
      frames: Array.from({ length: 12 }, (_, index) => ({ key: 'azrathia-seismic-fist-impact-' + String(index).padStart(3, '0') })),
      frameRate: 15,
      repeat: 0
    });
    this.anims.create({
      key: 'ogra-healing-vfx',
      frames: Array.from({ length: 16 }, (_, index) => ({ key: 'ogra-healing-vfx-' + String(index).padStart(3, '0') })),
      frameRate: 8,
      repeat: 0
    });
    this.audioManager = new AudioManager(this);
    this.audioManager.setRegion(this.islandConfig.audioRegionId || this.activeIslandId);
    this.worldTransition = new WorldTransition(this);
    this.score = Math.max(0, Number(this.savedProgress.score) || 0);
    this.waifuCollection = Array.isArray(this.savedProgress.waifus) ? this.savedProgress.waifus : [];
    const savedStatueOffering = this.savedProgress.statueOffering || {};
    const offeredCount = Math.max(0, Math.min(20, Math.floor(Number(savedStatueOffering.offeredCount) || 0)));
    this.statueOffering = {
      offeredCount,
      completed: savedStatueOffering.completed === true || offeredCount >= 20
    };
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
        // O equipamento já foi alterado pelo manager. Mesmo se a aparência
        // não sincronizar, persista os IDs equipados; o retry corrigirá a skin depois.
        if (reconciliation?.synchronized === false || !reconciliation?.changed) this.persistProgress();
      }
    });

    this.waifuIntimacy = new WaifuIntimacyManager({ collection: this.waifuCollection, progress: this.savedProgress.waifuIntimacy, onChange: () => { this.waifuAbilities?.applyPassiveModifiers(); this.persistProgress(); } });
    this.itemInventory = new ItemInventoryManager({ items: this.savedProgress.inventoryItems, onChange: () => this.persistProgress() });

    this.worldBootstrap = new WorldBootstrap(this, { islandConfig: this.islandConfig });
    let defaultSpawn;
    try {
      defaultSpawn = await this.worldBootstrap.initialize({
        onProgress: (progress, message) => this.notifyLoadingProgress(progress, message)
      });
    } catch (error) {
      console.error('Não foi possível montar o mundo da ilha.', error);
      window.dispatchEvent(new CustomEvent('colecionador:loading-error', { detail: { message: 'Falha ao preparar o mapa e suas estruturas. Recarregue o jogo.' } }));
      return;
    }
    if (this._shutdownRequested) return;
    const savedPosition = this.savedProgress.islandPositions?.[this.activeIslandId];
    const playerSpawn = savedPosition && Number.isFinite(savedPosition.x) && Number.isFinite(savedPosition.y)
      ? (this.navigation.findNearestWalkablePoint(savedPosition.x, savedPosition.y) || defaultSpawn)
      : defaultSpawn;

    // Logical player state remains independent of its visual renderer.
    this.player = new Player({ x: playerSpawn.x, y: playerSpawn.y, speed: 220, saveData: this.savedProgress.player });
    this.characterRenderer = new CharacterSpriteRenderer(this, {
      x: playerSpawn.x,
      y: playerSpawn.y,
      depthManager: this.depthManager
    });
    // SkinManager usa DEFAULT_CHARACTER_SKIN como única fonte da aparência básica.
    this.skinManager = new SkinManager({
      assetValidator: id => this.characterRenderer?.isSkinLoaded(id) ?? false,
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
      getIntimacyLevel: instanceId => this.waifuIntimacy?.getProgress(instanceId)?.level || 1,
      activeSkinIds: this.savedProgress.activeWaifuSkinIds || this.savedProgress.activeWaifuAbilityIds,
      onProjectile: payload => this.launchWaifuProjectile(payload),
      onSkinChange: ({ skinId }) => this.skinManager.selectSkin(skinId),
      canToggle: () => this.player?.alive === true,
      onPassiveChange: modifiers => this.player?.setWaifuPassiveModifiers(modifiers),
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
            const added = this.itemInventory?.add(drop.itemId);
            // O item é armazenado sem gerar aviso flutuante na tela.
            continue;
          }
          if (drop.kind !== 'waifu-card') continue;
          const acquisition = Object.freeze({
            waifuId: drop.waifuId,
            name: drop.name,
            quality: drop.quality,
            level: 1,
            obtainedAt: Date.now(),
            sourceSpeciesId: monster.definition.id,
            instanceId: `waifu-${crypto.randomUUID()}`
          });
          this.waifuCollection.push(acquisition);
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
      onKill: ({ monster } = {}) => {
        for (const drop of rollBossDrops(monster?.definition?.id)) {
          if (drop.kind !== 'waifu-card') continue;
          const acquisition = Object.freeze({
            waifuId: drop.waifuId,
            name: drop.name,
            quality: drop.quality,
            level: 1,
            obtainedAt: Date.now(),
            sourceBossId: monster.definition.id,
            instanceId: `waifu-${crypto.randomUUID()}`
          });
          this.waifuCollection.push(acquisition);
          this.waifuEquipment?.setCollection(this.waifuCollection);
          this.waifuHouse?.setCollection(this.waifuCollection);
        }
        this.persistProgress();
      }
    }) : null;

    this.cameraController = new CameraController(this);
    this.camera = this.cameraController.initialize(this.characterRenderer.sprite);

    this.gameSystemsBootstrap = new GameSystemsBootstrap(this);
    this.gameSystemsBootstrap.initialize({
      player: this.player,
      characterRenderer: this.characterRenderer,
      camera: this.camera,
      cameraController: this.cameraController,
      monsterManager: this.monsterManager,
      bossManager: this.bossManager,
      showLevelUpNotice: level => this.showLevelUpNotice(level),
      waifuAbilities: this.waifuAbilities
    });
    this.bindHecathriaCombatEffects();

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

  showLoadingScreen(message = 'Carregando a próxima ilha...') {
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

  getStatueExchangeState() {
    const availableCards = (this.waifuCollection || []).filter(card => card?.instanceId && card?.waifuId).length;
    const offeredCount = Math.max(0, Math.min(20, Number(this.statueOffering?.offeredCount) || 0));
    const completed = this.statueOffering?.completed === true || offeredCount >= 20;
    return {
      requiredCards: 20,
      offeredCount,
      remainingCards: 20 - offeredCount,
      availableCards,
      completed,
      canAdd: this.activeIslandId === 'island-02' && !completed && !this._statueExchangePending && availableCards > 0,
      pending: this._statueExchangePending === true
    };
  }

  offerCardsToStatue(selectedInstanceIds) {
    const state = this.getStatueExchangeState();
    if (this.activeIslandId !== 'island-02' || !this.player?.alive) return { changed: false, reason: 'unavailable' };
    if (this._statueExchangePending) return { changed: false, reason: 'pending' };
    if (state.completed) return { changed: false, reason: 'completed' };
    if (!Array.isArray(this.waifuCollection)) return { changed: false, reason: 'insufficient-cards' };
    if (!Array.isArray(selectedInstanceIds) || selectedInstanceIds.length < 1
      || selectedInstanceIds.length > state.remainingCards
      || new Set(selectedInstanceIds).size !== selectedInstanceIds.length
      || selectedInstanceIds.some(id => typeof id !== 'string' || !id)) {
      return { changed: false, reason: 'invalid-selection' };
    }
    const validCards = this.waifuCollection.filter(card => card?.instanceId && card?.waifuId);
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

    const offeredCount = previousOffering.offeredCount + consumed.length;
    this.statueOffering = { offeredCount, completed: offeredCount >= 20 };
    let acquisition = null;
    if (this.statueOffering.completed) {
      acquisition = Object.freeze({
        waifuId: 'hecathria',
        name: 'Hécathria',
        quality: rollHecathriaQuality(),
        level: 1,
        obtainedAt: Date.now(),
        sourceInteractionId: 'swamp-wizard-statue',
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
      this.waifuAbilities?.applyPassiveModifiers();
      this._statueExchangePending = false;
      return { changed: false, reason: 'save-failed' };
    }
    this._statueExchangePending = false;
    return { changed: true, offeredCount, remainingCards: 20 - offeredCount, completed: this.statueOffering.completed, acquisition, consumedCount: consumed.length };
  }

  activateWaifuAbility(instanceId) {
    if (!this.player?.alive || !this.waifuAbilities) return { changed: false, reason: 'player-unavailable' };
    const now = this.time?.now ?? 0;
    const target = this.combatDirector?.target?.alive
      ? this.combatDirector.target
      : this.combatDirector?.selectTarget(now);
    return this.waifuAbilities.activateAbility(instanceId, target, now);
  }

  launchWaifuProjectile({ ability, target }) {
    if (!this.add || !this.player) return false;
    if (ability.kind === 'heal-over-time') {
      const healPerSecond = Math.max(0, Number(ability.healPerSecond) || 0);
      const tickIntervalMs = Math.max(1, Number(ability.tickIntervalMs) || 1000);
      const durationMs = Math.max(0, Number(ability.durationMs) || 0);
      const ticks = Math.floor(durationMs / tickIntervalMs);
      if (!this.effectScheduler || !this.effectRuntime || healPerSecond <= 0 || ticks <= 0) return false;
      this.effectRuntime.applyPeriodic({
        target: this.player,
        id: ability.id,
        now: this.time?.now || 0,
        durationMs,
        intervalMs: tickIntervalMs,
        metadata: { sourceAbilityId: ability.id },
        onTick: (player, elapsedTicks) => {
          this.effectRuntime?.restoreHealth(player, healPerSecond * tickIntervalMs / 1000 * elapsedTicks);
        }
      });
      const healingEffect = this.add.sprite(this.player.x, this.player.y, 'ogra-healing-vfx-000')
        .setDisplaySize(96, 96)
        .setDepth(1200)
        .setAlpha(0.86);
      healingEffect.once('animationcomplete', () => healingEffect.destroy());
      healingEffect.play('ogra-healing-vfx');
      return true;
    }
    if (!this.tweens || !target?.alive) return false;
    const energyCost = Math.max(0, Number(ability.energyCost) || 0);
    if (ability.kind === 'area-stun' && !(Number(ability.radius) > 0)) return false;
    if (ability.kind === 'area-mark' && !(Number(ability.radius) > 0)) return false;
    if (energyCost > 0 && !this.player.spendEnergy(energyCost)) return false;
    if (ability.kind === 'area-stun') return this.launchWaifuAreaStun({ ability, target });
    if (ability.kind === 'area-mark') return this.launchHecathriaDecree({ ability, target });
    const projectile = this.add.circle(this.player.x, this.player.y - 18, 14, 0x63d9ed, 1)
      .setStrokeStyle(2, 0xe7fbff, 1).setDepth(1200);
    const travelMs = Math.max(120, Math.hypot(target.x - this.player.x, target.y - this.player.y) / Math.max(1, ability.projectileSpeed) * 1000);
    this.tweens.add({ targets: projectile, x: target.x, y: target.y, duration: travelMs, ease: 'Linear', onComplete: () => {
      projectile.destroy();
      if (target.alive) { const manager = target.isBoss ? this.bossManager : this.monsterManager; manager?.damage(target.id, ability.damage * this.player.stats.skillPower, this.time.now, 0); }
    } });
    return true;
  }

  isHecathriaEquipped() {
    return this.waifuEquipment?.getEquipped?.().some(card => card.waifuId === 'hecathria') === true;
  }

  bindHecathriaCombatEffects() {
    const pipeline = this.combatEventPipeline;
    if (!pipeline || this._hecathriaCombatUnsubscribers) return;
    const unsubscribe = [];

    unsubscribe.push(pipeline.on(COMBAT_EVENTS.BEFORE_DAMAGE, event => {
      if (!this.isHecathriaEquipped() || event.source !== this.player) return;
      const passives = getWaifuDefinition('hecathria')?.passiveAbilities || [];
      const marked = event.target?.statusEffects?.has('hecathria-doom-mark') === true;
      const inheritance = this.player?.statusEffects?.get('hecathria-abyssal-inheritance');
      const stackEffect = passives.find(item => item.combatEffect?.type === 'damage-per-kill')?.combatEffect;
      const markedBonus = passives.find(item => item.combatEffect?.type === 'damage-vs-marked')?.combatEffect?.bonus || 0;
      const stacks = Math.max(0, Math.min(stackEffect?.maxStacks || 0, Number(inheritance?.metadata?.stacks) || 0));
      const bonus = (marked ? markedBonus : 0) + stacks * (stackEffect?.bonusPerStack || 0);
      if (bonus > 0) event.amount *= 1 + bonus;
    }));

    unsubscribe.push(pipeline.on(COMBAT_EVENTS.DAMAGE_APPLIED, event => {
      if (!this.isHecathriaEquipped()) return;
      if (event.target === this.player && event.source !== this.player) {
        const pact = getWaifuDefinition('hecathria')?.passiveAbilities
          ?.find(item => item.combatEffect?.type === 'damage-to-energy')?.combatEffect;
        if (pact) this.effectRuntime?.restoreEnergy(this.player,
          Math.min(pact.maxPerHit, Math.max(0, event.applied) * pact.ratio));
        return;
      }
      if (event.source !== this.player || !event.target?.alive) return;
      const mark = event.target.statusEffects?.get('hecathria-doom-mark');
      if (mark?.metadata) mark.metadata.stacks = Math.min(5, (Number(mark.metadata.stacks) || 0) + 1);
    }));

    unsubscribe.push(pipeline.on(COMBAT_EVENTS.ACTOR_KILLED, event => {
      if (!this.isHecathriaEquipped() || event.source !== this.player || !this.effectRuntime) return;
      const inheritance = getWaifuDefinition('hecathria')?.passiveAbilities
        ?.find(item => item.combatEffect?.type === 'damage-per-kill')?.combatEffect;
      if (!inheritance) return;
      const previous = this.player?.statusEffects?.get('hecathria-abyssal-inheritance');
      const stacks = Math.min(inheritance.maxStacks, (Number(previous?.metadata?.stacks) || 0) + 1);
      this.effectRuntime.applyStatus(this.player, {
        id: 'hecathria-abyssal-inheritance',
        durationMs: inheritance.durationMs,
        now: event.now,
        metadata: { stacks }
      });
    }));

    this._hecathriaCombatUnsubscribers = unsubscribe;
  }

  launchHecathriaDecree({ ability, target }) {
    const radius = Math.max(0, Number(ability.radius) || 0);
    if (!target?.alive || radius <= 0 || !this.player?.alive || !this.effectRuntime) return false;
    const now = this.time?.now || 0;
    const radiusSquared = radius * radius;
    const durationMs = Math.max(1, Number(ability.markDurationMs) || 4000);
    const maxMarks = Math.max(1, Math.floor(Number(ability.maxMarks) || 5));
    const damagePerMark = Math.max(0, Number(ability.damagePerMark) || 0.2);
    const centerX = this.player.x;
    const centerY = this.player.y;
    const vfx = this.add.sprite(centerX, centerY, 'hecathria-decree-vfx-000')
      .setDepth(1200)
      .setDisplaySize(radius * 2, radius * 2);
    this._hecathriaDecreeVfx = vfx;
    this._hecathriaDecreeVfxTimer = this.time.delayedCall(durationMs, () => {
      if (vfx.active) vfx.destroy();
      if (this._hecathriaDecreeVfx === vfx) this._hecathriaDecreeVfx = null;
      this._hecathriaDecreeVfxTimer = null;
    });
    vfx.play('hecathria-decree-vfx');

    const marked = new Set();
    for (const manager of [this.monsterManager, this.bossManager]) {
      for (const entity of manager?.getAliveEntities?.() || []) {
        if (!entity?.alive || marked.has(entity.id)) continue;
        const dx = entity.x - centerX, dy = entity.y - centerY;
        if (dx * dx + dy * dy > radiusSquared) continue;
        marked.add(entity.id);
        this.effectRuntime.applyStatus(entity, {
          id: 'hecathria-doom-mark',
          durationMs,
          now,
          metadata: { stacks: 0, maxMarks, sourceAbilityId: ability.id },
          onExpire: (victim, status, reason) => {
            const stacks = Math.min(maxMarks, Math.max(0, Number(status.metadata?.stacks) || 0));
            if (reason !== 'expired' || stacks <= 0 || !victim?.alive) return;
            const manager = victim.isBoss ? this.bossManager : this.monsterManager;
            const attack = Math.max(0, Number(this.player?.stats?.attack) || 0);
            manager?.damage(victim.id, attack * damagePerMark * stacks, status.endsAt, this.player?.stats?.penetration || 0);
          }
        });
      }
    }
    return true;
  }

  launchWaifuAreaStun({ ability, target }) {
    const radius = Math.max(0, Number(ability.radius) || 0);
    if (!target?.alive || radius <= 0 || !this.player?.alive || !this.add || !this.time) return false;
    const castMs = Math.max(0, Number(ability.castMs) || 0);
    const impact = this.add.sprite(target.x, target.y, 'azrathia-seismic-fist-impact-000')
      .setDepth(1200)
      .setDisplaySize(radius * 2, radius * 2);
    impact.once('animationcomplete', () => impact.destroy());
    impact.play('azrathia-seismic-fist-impact');

    this.time.delayedCall(castMs, () => {
      const now = this.time.now;
      const damage = Math.max(0, Number(ability.damage) || 0) * (Number(this.player?.stats?.skillPower) || 1);
      const stunMs = Math.max(0, Number(ability.stunMs) || 0);
      const radiusSquared = radius * radius;
      const affected = new Set();
      for (const manager of [this.monsterManager, this.bossManager]) {
        for (const entity of manager?.getAliveEntities?.() || []) {
          if (!entity?.alive || affected.has(entity.id)) continue;
          const dx = entity.x - target.x, dy = entity.y - target.y;
          if (dx * dx + dy * dy > radiusSquared) continue;
          affected.add(entity.id);
          manager.damage(entity.id, damage, now, this.player?.stats?.penetration || 0);
          if (entity.alive && stunMs > 0) {
            this.effectRuntime?.applyStatus(entity, {
              id: 'stun', durationMs: stunMs, now,
              metadata: { sourceAbilityId: ability.id }
            });
          }
        }
      }
    });
    return true;
  }

  giveGiftToWaifu(instanceId, itemId) {
    const item = getItemDefinition(itemId);
    if (!item?.giftIntimacy) return { changed: false, reason: 'not-a-gift' };
    if (!this.waifuIntimacy?.getProgress(instanceId)) return { changed: false, reason: 'not-owned' };
    const consumed = this.itemInventory?.consume(itemId);
    if (!consumed?.changed) return consumed || { changed: false, reason: 'inventory-unavailable' };
    const result = this.waifuIntimacy.addIntimacy(instanceId, item.giftIntimacy);
    if (!result.changed) {
      this.itemInventory.add(itemId);
      return result;
    }
    this.events.emit('item:used', { itemId, instanceId, intimacy: item.giftIntimacy });
    return result;
  }

  persistProgress() {
    if (!this.player || !this.saveManager || !this.saveScheduler) return false;
    this.saveScheduler.schedule();
    return true;
  }

  writeProgress() {
    if (!this.player || !this.saveManager) return false;
    const islandPositions = { ...(this.saveManager.data?.islandPositions || {}) };
    islandPositions[this.activeIslandId || 'island-01'] = { x: this.player.x, y: this.player.y };
    return this.saveManager.save({
      score: this.score, player: this.player.toSaveData(), waifus: this.waifuCollection || [],
      equippedWaifuIds: this.waifuEquipment?.toSaveData() || [],
      waifuHouseSlots: this.waifuHouse?.toSaveData() || Array(12).fill(null),
      waifuIntimacy: this.waifuIntimacy?.toSaveData() || {},
      inventoryItems: this.itemInventory?.toSaveData() || {},
      statueOffering: this.statueOffering || { offeredCount: 0, completed: false },
      activeWaifuSkinIds: this.waifuAbilities?.getActiveSkinIds() || [],
      currentIslandId: this.activeIslandId || 'island-01', islandPositions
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
      this.movementEngine?.clearManualDestination();
      if (this.characterRenderer?.activeAction !== 'dying') this.characterRenderer?.playAction('dying');
    }
    this.movementEngine?.setPaused(!this.player?.alive);
    this.gameplaySimulation?.advance(delta, this.time.now, this.camera);
    if (this._hecathriaDecreeVfx?.active && this.player) {
      this._hecathriaDecreeVfx.setPosition(this.player.x, this.player.y);
    }
    const combatTarget = this.combatDirector?.target;
    const bossEncounter = Boolean(combatTarget?.isBoss || combatTarget?.definition?.category === 'boss');
    this.audioManager?.setCombat(this.player?.isInCombat(this.time.now) === true, { boss: bossEncounter });
    this.audioManager?.setLoopEffect('player.footsteps', this.player?.alive === true && this.player?.moving === true);
    this.cameraController?.update(delta);
    if (!this.movementEngine?.destination) this.destinationMarker?.setVisible(false);
    this.performanceMonitor?.update(delta, performance.now() - updateStartedAt, this.monsterManager?.metrics);
  }

  showLevelUpNotice(level) {
    const n = this.add.text(this.scale.width/2,this.scale.height*.22,'NÍVEL '+level+'!',{fontSize:'28px',color:'#fde68a',fontStyle:'bold',stroke:'#422006',strokeThickness:5}).setOrigin(.5).setScrollFactor(0).setDepth(1250);
    this.tweens.add({targets:n,y:n.y-34,alpha:0,duration:1800,onComplete:()=>n.destroy()});
  }

  shutdown() {
    if (window.__colecionadorE2E && window.__colecionadorE2E.getCombatState) {
      delete window.__colecionadorE2E;
    }
    this._shutdownRequested = true;
    this.initialized = false;
    if (!this._islandTransitionPending) this.flushProgress();
    this.audioManager?.destroy();
    this.audioManager = null;
    this.saveScheduler?.destroy();
    this.saveScheduler = null;
    window.removeEventListener('pagehide', this._flushOnPageHide);
    document.removeEventListener('visibilitychange', this._flushOnVisibilityChange);
    document.removeEventListener('pause', this._flushOnNativePause);
    this.game.events.off(Phaser.Core.Events.PAUSE, this._flushOnNativePause);

    if (this.scene.isActive('GameUI')) this.scene.stop('GameUI');
    this._hecathriaDecreeVfxTimer?.remove(false);
    this._hecathriaDecreeVfxTimer = null;
    this._hecathriaDecreeVfx?.destroy();
    this._hecathriaDecreeVfx = null;
    this.anims?.remove('hecathria-decree-vfx');
    this.cameraController?.destroy();
    this.cameraController = null;
    this.camera = null;
    for (const unsubscribe of this._hecathriaCombatUnsubscribers || []) unsubscribe();
    this._hecathriaCombatUnsubscribers = null;
    this.gameSystemsBootstrap?.destroy();
    this.waifuAbilities?.destroy(); this.waifuAbilities = null;
    this.waifuEquipment?.destroy(); this.waifuEquipment = null;
    this.waifuHouse?.destroy(); this.waifuHouse = null;
    this.waifuIntimacy?.destroy(); this.waifuIntimacy = null;
    this.itemInventory?.destroy(); this.itemInventory = null;
    this.gameSystemsBootstrap = null;
    this.saveManager = null;
    this.skinManager?.destroy();
    this.skinManager = null;
    this.savedProgress = null;
    this.uiCamera = null;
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
