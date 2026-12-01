import TreeTexturePipeline from '../../rendering/world/TreeTexturePipeline.js';
import AudioManager from '../../systems/audio/AudioManager.js';
import { MONSTER_DEFINITIONS } from '../../data/monsters/index.js';
import { AUDIO_ASSETS, MUSIC_TRACKS, SOUND_EFFECTS } from '../../data/audio/AudioCatalog.js';

export function resolveIslandAssetSelection(config) {
  const speciesIds = new Set((config.spawnZones || []).map(zone => zone.speciesId).filter(Boolean));
  const monsterDefinitions = Object.fromEntries(Object.entries(MONSTER_DEFINITIONS)
    .filter(([id]) => speciesIds.has(id))
    .map(([id, definition]) => {
      const animations = Object.fromEntries(Object.entries(definition.visual?.animations || {}).map(([state, pack]) => [
        state, Object.freeze({ ...pack, key: config.id + '-' + pack.key })
      ]));
      return [id, Object.freeze({ ...definition, visual: Object.freeze({ ...definition.visual, animations: Object.freeze(animations) }) })];
    }));
  const audioKeys = new Set(Object.values(SOUND_EFFECTS).map(effect => effect.key).filter(Boolean));
  const regionTrack = MUSIC_TRACKS.regions[config.audioRegionId || config.id];
  if (regionTrack?.key) audioKeys.add(regionTrack.key);
  if (MUSIC_TRACKS.combat?.key) audioKeys.add(MUSIC_TRACKS.combat.key);
  if (MUSIC_TRACKS.boss?.key) audioKeys.add(MUSIC_TRACKS.boss.key);
  for (const key of config.audioAssetKeys || []) audioKeys.add(key);
  return { monsterDefinitions, audioKeys };
}

export default class IslandLoader {
  constructor(scene) {
    if (!scene?.load || !scene?.textures) throw new TypeError('IslandLoader precisa de uma cena Phaser.');
    this.scene = scene; this.textureKeys = new Set(); this.audioKeys = new Set();
    this.loadedIslandId = null; this.released = false;
  }
  async load(config) {
    if (this.loadedIslandId) throw new Error('IslandLoader já possui uma ilha carregada.');
    if (!config?.id || !config.assets?.terrain || !Array.isArray(config.assets.trees)) throw new TypeError('Configuração de assets da ilha inválida.');
    const scene = this.scene, loader = scene.load, base = import.meta.env.BASE_URL;
    const queueImage = (key, path) => {
      if (scene.textures.exists(key)) throw new Error('Chave de textura já ocupada: ' + key);
      loader.image(key, base + path + '?v=' + encodeURIComponent(config.assetVersion || config.id)); this.textureKeys.add(key);
    };
    queueImage(config.assets.terrain.key, config.assets.terrain.path);
    if (config.assets.portal) queueImage(config.assets.portal.key, config.assets.portal.path);
    for (const structure of config.assets.structures || []) queueImage(structure.key, structure.path);
    for (const tree of config.assets.trees) queueImage(tree.key, tree.path);
    const selection = resolveIslandAssetSelection(config);
    this.monsterDefinitions = selection.monsterDefinitions;
    const { queueMonsterAssets } = await import('../../rendering/monsters/MonsterAssetLoader.js');
    queueMonsterAssets(loader, selection.monsterDefinitions);
    for (const definition of Object.values(selection.monsterDefinitions)) {
      if (!definition.visual?.enabled) continue;
      for (const pack of Object.values(definition.visual.animations || {})) if (pack.key) this.textureKeys.add(pack.key);
    }
    AudioManager.queueAssets(loader, base, selection.audioKeys);
    for (const asset of AUDIO_ASSETS) if (asset.type === 'audio' && selection.audioKeys.has(asset.key)) this.audioKeys.add(asset.key);
    await new Promise((resolve, reject) => {
      let failure = null;
      const onFileError = file => { failure = new Error('Falha ao carregar asset da ilha: ' + file.key); };
      const onComplete = () => {
        loader.off('loaderror', onFileError);
        if (failure) reject(failure); else resolve();
      };
      loader.on('loaderror', onFileError);
      loader.once('complete', onComplete);
      loader.start();
    });
    this.loadedIslandId = config.id; this.released = false;
    const treeTextureKeys = config.treeTextureKeys || [];
    const profiles = treeTextureKeys.length
      ? new TreeTexturePipeline(scene).prepare(treeTextureKeys)
      : Object.freeze({});
    scene.registry.set('treeTextureProfiles', profiles);
    return profiles;
  }
  release() {
    if (this.released) return false;
    const scene = this.scene;
    if (scene) {
      for (const key of this.textureKeys) scene.textures.remove(key);
      for (const key of this.audioKeys) scene.cache?.audio?.remove?.(key);
      scene.registry?.set('treeTextureProfiles', null);
    }
    this.textureKeys.clear(); this.audioKeys.clear(); this.loadedIslandId = null; this.monsterDefinitions = null;
    this.released = true; this.scene = null; return true;
  }
}
