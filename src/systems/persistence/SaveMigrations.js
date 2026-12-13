export const CURRENT_SAVE_SCHEMA_VERSION = 3;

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
  }
};

export function migrateSaveData(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    throw new TypeError('O save precisa ser um objeto.');
  }
  const data = JSON.parse(JSON.stringify(saved));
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
    changed = changed || result.changed;
    currentVersion += 1;
    if (currentVersion === 3) return { data: { schemaVersion: 3 }, changed: true, supported: true, version: 3 };
  }
  return { data, changed, supported: true, version: CURRENT_SAVE_SCHEMA_VERSION };
}
