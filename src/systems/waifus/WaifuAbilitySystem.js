import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

export function aggregatePassiveAbilities(equippedCards, resolveDefinition = getWaifuDefinition, resolveIntimacyLevel = () => 1) {
  const modifiers = {};
  for (const card of equippedCards || []) {
    const definition = resolveDefinition(card.waifuId);
    for (const passive of definition?.passiveAbilities || []) {
      const effect = passive.effect;
      if (!effect || !Number.isFinite(effect.value)) continue;
      const intimacyLevel = Math.max(1, Math.floor(Number(resolveIntimacyLevel(card.instanceId, card)) || 1));
      const value = effect.value + (Number(effect.intimacyPerLevel) || 0) * (intimacyLevel - 1);
      const entry = modifiers[effect.stat] ||= { flat: 0, percent: 0 };
      if (effect.mode === 'flat' || effect.mode === 'percent') entry[effect.mode] += value;
    }
  }
  return modifiers;
}

/** Sincroniza as skins concedidas pelas cartas equipadas. */
export default class WaifuAbilitySystem {
  constructor({ equipment, onSkinChange = () => {}, onStateChange = () => {}, canToggle = () => true, activeSkinIds = [] } = {}) {
    this.equipment = equipment;
    this.onSkinChange = onSkinChange;
    this.onStateChange = onStateChange;
    this.canToggle = canToggle;
    this.activeSkinIds = new Set(Array.isArray(activeSkinIds) ? activeSkinIds : []);
    this.appearanceSyncPending = false;
    this.lastAppearanceRetryAt = -500;
    this.destroyed = false;
  }

  getEquippedDefinitionForSkin(id) {
    if (this.destroyed || !this.equipment) return null;
    for (const card of this.equipment.getEquipped()) {
      const definition = getWaifuDefinition(card.waifuId);
      if (definition?.skin?.id === id) return { card, definition, skin: definition.skin };
    }
    return null;
  }

  canActivateSkin(id) { return Boolean(this.getEquippedDefinitionForSkin(id)); }
  canToggleSkin(id) {
    if (!this.canActivateSkin(id)) return false;
    try { return this.canToggle() === true; } catch { return false; }
  }
  isSkinActive(id) { return this.activeSkinIds.has(id); }
  getActiveSkinIds() { return [...this.activeSkinIds]; }

  getDesiredSkin(ids = this.activeSkinIds) {
    for (const id of ids) {
      const entry = this.getEquippedDefinitionForSkin(id);
      if (entry?.skin?.skinId) return entry.skin.skinId;
    }
    return DEFAULT_CHARACTER_SKIN;
  }

  syncAppearance(ids = this.activeSkinIds) {
    const skinId = this.getDesiredSkin(ids);
    try {
      const result = this.onSkinChange({ skinId, activeSkinIds: [...ids] });
      if (result?.changed === false && result.reason !== 'already-selected') {
        this.appearanceSyncPending = true;
        return { changed: false, skinId, reason: result.reason || 'skin-change-rejected' };
      }
      this.appearanceSyncPending = false;
      return { changed: true, skinId, alreadySelected: result?.reason === 'already-selected' };
    } catch (error) {
      this.appearanceSyncPending = true;
      return { changed: false, skinId, reason: 'skin-change-error', error };
    }
  }

  notifyStateChange() {
    this.onStateChange?.(this.getActiveSkinIds(), { skinId: this.getDesiredSkin() });
  }

  toggleSkin(id) {
    if (!this.getEquippedDefinitionForSkin(id)) return { changed: false, active: false, reason: 'skin-not-equipped' };
    if (!this.canToggleSkin(id)) return { changed: false, active: this.isSkinActive(id), reason: 'player-unavailable' };
    const next = new Set(this.activeSkinIds);
    const nextActive = !next.has(id);
    if (nextActive) next.add(id);
    else next.delete(id);
    const appearance = this.syncAppearance(next);
    if (!appearance.changed) {
      return { changed: false, active: this.isSkinActive(id), skinId: appearance.skinId, reason: appearance.reason };
    }
    this.activeSkinIds = next;
    this.notifyStateChange();
    return { changed: true, active: nextActive, skinId: id, appliedSkinId: appearance.skinId };
  }

  reconcileEquipment() {
    if (this.destroyed) return { changed: false, synchronized: false, reason: 'destroyed' };
    const next = new Set([...this.activeSkinIds].filter(id => Boolean(this.getEquippedDefinitionForSkin(id))));
    const changed = next.size !== this.activeSkinIds.size || [...this.activeSkinIds].some(id => !next.has(id));
    const appearance = this.syncAppearance(next);
    if (!appearance.changed) {
      return { changed: false, synchronized: false, reason: appearance.reason, skinId: appearance.skinId };
    }
    this.activeSkinIds = next;
    if (changed) this.notifyStateChange();
    return { changed, synchronized: true, skinId: appearance.skinId };
  }

  restoreSkins() {
    if (this.destroyed) return { restored: [], discarded: [], pending: [] };
    const original = [...this.activeSkinIds];
    const candidate = new Set(original.filter(id => this.getEquippedDefinitionForSkin(id)));
    const discarded = original.filter(id => !candidate.has(id));
    const appearance = this.syncAppearance(candidate);
    if (!appearance.changed) {
      return { restored: [], discarded: [], pending: [...candidate], reason: appearance.reason };
    }
    this.activeSkinIds = candidate;
    if (discarded.length) this.notifyStateChange();
    return { restored: [...candidate], discarded, pending: [] };
  }

  retryPendingAppearanceSync(now = 0) {
    if (this.destroyed || !this.appearanceSyncPending || now - this.lastAppearanceRetryAt < 500) return null;
    this.lastAppearanceRetryAt = now;
    return this.reconcileEquipment();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.activeSkinIds.clear();
    this.equipment = null;
    this.onSkinChange = null;
    this.onStateChange = null;
    this.canToggle = null;
  }
}
