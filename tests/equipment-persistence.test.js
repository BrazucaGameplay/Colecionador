import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../src/systems/waifus/WaifuAbilitySystem.js';
import SaveManager from '../src/systems/persistence/SaveManager.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, String(value)); },
    values
  };
}

test('equipamento é persistido mesmo quando a sincronização visual falha', () => {
  const storage = memoryStorage();
  const saveManager = new SaveManager({ key: 'test-save', storage, logger: { warn() {} } });
  const collection = [{ instanceId: 'waifu-1', waifuId: 'slime-waifu', level: 1 }];
  let equipment;
  let abilities;
  const persistProgress = () => saveManager.save({
    equippedWaifuIds: equipment.toSaveData(),
    activeWaifuSkinIds: abilities.getActiveSkinIds()
  });

  equipment = new WaifuEquipmentManager({
    collection,
    isEligible: () => true,
    onChange: () => {
      const reconciliation = abilities?.reconcileEquipment();
      if (reconciliation?.synchronized === false || !reconciliation?.changed) persistProgress();
    }
  });
  abilities = new WaifuAbilitySystem({
    equipment,
    activeSkinIds: [],
    onSkinChange: () => ({ changed: false, reason: 'renderer-unavailable' }),
    onStateChange: persistProgress
  });

  assert.equal(equipment.equip('waifu-1').changed, true);
  const loaded = new SaveManager({ key: 'test-save', storage, logger: { warn() {} } }).load();
  assert.deepEqual(loaded.equippedWaifuIds, ['waifu-1']);
  assert.deepEqual(loaded.activeWaifuSkinIds, []);
});
