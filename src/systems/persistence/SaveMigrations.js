import { convertLegacyExperience, convertPlayerExperienceForGrowthChange } from '../progression/ExperienceCurve.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

export const CURRENT_SAVE_SCHEMA_VERSION = 8;

const migrations = {
  0(data) {
    if (Object.hasOwn(data, 'activeWaifuAbilityIds')) delete data.activeWaifuAbilityIds;
    data.schemaVersion = 1;
    return { data, changed: true };
  },
  1(data) {
    const player = data.player;
    if (player && typeof player === 'object' && Number.isFinite(Number(player.health))) {
      const vitality = Math.max(0, Number(player.attributes?.vitality) || 0);
      const previousMaxHealth = 100 + vitality * 10;
      const nextMaxHealth = 1000 + vitality * 10;
      player.health = Math.min(nextMaxHealth,
        Math.max(0, Number(player.health)) * nextMaxHealth / previousMaxHealth);
    }
    data.schemaVersion = 2;
    return { data, changed: true };
  },
  2() {
    return { data: { schemaVersion: 3 }, changed: true };
  },
  3(data) {
    const player = data.player;
    if (player && typeof player === 'object') {
      const level = Math.max(1, Math.floor(Number(player.level) || 1));
      player.experience = convertLegacyExperience(player.experience, level);
    }
    data.schemaVersion = 4;
    return { data, changed: true };
  },
  4(data) {
    const player = data.player;
    if (player && typeof player === 'object' && Number.isFinite(Number(player.experience))) {
      const level = Math.max(1, Math.floor(Number(player.level) || 1));
      player.experience = convertPlayerExperienceForGrowthChange(player.experience, level, 1.02, 1.03);
    }
    data.schemaVersion = 5;
    return { data, changed: true };
  },
  5(data) {
    const player = data.player;
    if (player && typeof player === 'object' && Number.isFinite(Number(player.experience))) {
      const level = Math.max(1, Math.floor(Number(player.level) || 1));
      player.experience = convertPlayerExperienceForGrowthChange(player.experience, level, 1.03, 1.04);
    }
    data.schemaVersion = 6;
    return { data, changed: true };
  },
  6(data) {
    const hadActiveSkin = Array.isArray(data.activeWaifuSkinIds) && data.activeWaifuSkinIds.includes('slime-skin-transformation');
    delete data.activeWaifuSkinIds;
    data.selectedSkinId = hadActiveSkin ? 'skin_2' : (data.selectedSkinId || DEFAULT_CHARACTER_SKIN);
    data.schemaVersion = 7;
    return { data, changed: true };
  },
  7(data) {
    if (!Array.isArray(data.achievements)) data.achievements = [];
    data.schemaVersion = 8;
    return { data, changed: true };
  }
};

export function migrateSaveData(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    throw new TypeError('O save precisa ser um objeto.');
  }
  let data = JSON.parse(JSON.stringify(saved));
  const version = data.schemaVersion === undefined ? 0 : data.schemaVersion;
  if (!Number.isInteger(version) || version < 0 || version > CURRENT_SAVE_SCHEMA_VERSION) {
    return { data, changed: false, supported: false, version };
  }
  let changed = false;
  let currentVersion = version;
  while (currentVersion < CURRENT_SAVE_SCHEMA_VERSION) {
    const migrate = migrations[currentVersion];
    if (!migrate) return { data, changed: false, supported: false, version: currentVersion };
    const result = migrate(data);
    data = result.data;
    changed = changed || result.changed;
    currentVersion += 1;
  }
  return { data, changed, supported: true, version: CURRENT_SAVE_SCHEMA_VERSION };
}
