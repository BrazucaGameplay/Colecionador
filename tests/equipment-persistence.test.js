import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import SaveManager from '../src/systems/persistence/SaveManager.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, String(value)); },
    values
  };
}

test('equipamento de waifu é persistido sem estado de transformação', () => {
  const storage = memoryStorage();
  const saveManager = new SaveManager({ key: 'test-save', storage, logger: { warn() {} } });
  const collection = [{ instanceId: 'waifu-1', waifuId: 'slime-maiden', level: 1 }];
  const equipment = new WaifuEquipmentManager({ collection, isEligible: () => true });
  equipment.equip('waifu-1');
  saveManager.save({ equippedWaifuIds: equipment.toSaveData(), selectedSkinId: 'skin_01' });
  const loaded = new SaveManager({ key: 'test-save', logger: { warn() {} } }).load(saveManager.data);
  assert.deepEqual(loaded.equippedWaifuIds, ['waifu-1']);
  assert.equal(loaded.selectedSkinId, 'skin_01');
  assert.equal('activeWaifuSkinIds' in loaded, false);
});
