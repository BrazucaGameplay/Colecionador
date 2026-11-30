export const CURRENT_SAVE_SCHEMA_VERSION = 1;

const migrations = {
  0(data) {
    let changed = false;
    if (Array.isArray(data.waifus)) {
      data.waifus = data.waifus.map((card, index) => {
        if (!card || typeof card !== 'object' || Array.isArray(card)) return card;
        const { rarity: _legacyRarity, ...normalized } = card;
        if (normalized.instanceId == null || normalized.instanceId === '') {
          normalized.instanceId = `legacy-${normalized.waifuId}-${normalized.obtainedAt || index}`;
        }
        if (Object.hasOwn(card, 'rarity') || !Object.hasOwn(card, 'instanceId')) changed = true;
        return normalized;
      });
    }
    if (data.activeWaifuSkinIds === undefined && Array.isArray(data.activeWaifuAbilityIds)) {
      data.activeWaifuSkinIds = data.activeWaifuAbilityIds;
      changed = true;
    }
    if (Object.hasOwn(data, 'activeWaifuAbilityIds')) {
      delete data.activeWaifuAbilityIds;
      changed = true;
    }
    data.schemaVersion = 1;
    return { data, changed: true || changed };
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
  }
  return { data, changed, supported: true, version: CURRENT_SAVE_SCHEMA_VERSION };
}
