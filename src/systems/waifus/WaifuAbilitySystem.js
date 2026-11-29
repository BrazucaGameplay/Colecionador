import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

/** Habilidades automáticas e transformações manuais das cartas equipadas. */
export default class WaifuAbilitySystem {
  constructor({ equipment, onProjectile = () => {}, onSkinChange = () => {}, onStateChange = () => {}, canToggle = () => true, activeManualAbilityIds = [] } = {}) {
    this.equipment = equipment;
    this.onProjectile = onProjectile;
    this.onSkinChange = onSkinChange;
    this.onStateChange = onStateChange;
    this.canToggle = canToggle;
    this.nextActivationAt = new Map();
    this.activeManualAbilityIds = new Set(Array.isArray(activeManualAbilityIds) ? activeManualAbilityIds : []);
    this.appearanceSyncPending = false;
    this.lastAppearanceRetryAt = -500;
    this.destroyed = false;
  }

  getEquippedDefinitionForAbility(abilityId) {
    if (this.destroyed || !this.equipment) return null;
    for (const card of this.equipment.getEquipped()) {
      const definition = getWaifuDefinition(card.waifuId);
      const ability = definition?.manualAbilities?.find(item => item.id === abilityId);
      if (ability) return { card, definition, ability };
    }
    return null;
  }

  canActivateManualAbility(abilityId) {
    return Boolean(this.getEquippedDefinitionForAbility(abilityId));
  }

  canToggleManualAbility(abilityId) {
    if (!this.canActivateManualAbility(abilityId)) return false;
    try { return this.canToggle() === true; } catch { return false; }
  }

  isManualAbilityActive(abilityId) { return this.activeManualAbilityIds.has(abilityId); }
  getActiveManualAbilityIds() { return [...this.activeManualAbilityIds]; }

  getDesiredSkin(activeIds = this.activeManualAbilityIds) {
    for (const abilityId of activeIds) {
      const entry = this.getEquippedDefinitionForAbility(abilityId);
      if (entry?.ability.kind === 'form' && entry.ability.skinId) return entry.ability.skinId;
    }
    return DEFAULT_CHARACTER_SKIN;
  }

  /** Único ponto de aplicação visual. O estado só é confirmado pelo chamador após sucesso. */
  syncAppearance(activeIds = this.activeManualAbilityIds) {
    const skinId = this.getDesiredSkin(activeIds);
    try {
      const result = this.onSkinChange({ skinId, activeManualAbilityIds: [...activeIds] });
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
    this.onStateChange?.(this.getActiveManualAbilityIds(), { skinId: this.getDesiredSkin() });
  }

  toggleManualAbility(abilityId) {
    const entry = this.getEquippedDefinitionForAbility(abilityId);
    if (!entry) return { changed: false, active: false, reason: 'ability-not-equipped' };
    if (entry.ability.kind !== 'form' || !entry.ability.skinId) {
      return { changed: false, active: this.isManualAbilityActive(abilityId), reason: 'unsupported-ability-kind' };
    }
    if (!this.canToggleManualAbility(abilityId)) {
      return { changed: false, active: this.isManualAbilityActive(abilityId), reason: 'player-unavailable' };
    }

    const next = new Set(this.activeManualAbilityIds);
    const nextActive = !next.has(abilityId);
    if (nextActive) next.add(abilityId);
    else next.delete(abilityId);
    const appearance = this.syncAppearance(next);
    if (!appearance.changed) {
      return { changed: false, active: this.isManualAbilityActive(abilityId), abilityId, skinId: appearance.skinId, reason: appearance.reason };
    }

    this.activeManualAbilityIds = next;
    this.notifyStateChange();
    return { changed: true, active: nextActive, abilityId, skinId: appearance.skinId };
  }

  reconcileEquipment() {
    if (this.destroyed) return { changed: false, synchronized: false, reason: 'destroyed' };
    const next = new Set([...this.activeManualAbilityIds].filter(id => {
      const entry = this.getEquippedDefinitionForAbility(id);
      return Boolean(entry && entry.ability.kind === 'form' && entry.ability.skinId);
    }));
    const stateChanged = next.size !== this.activeManualAbilityIds.size ||
      [...this.activeManualAbilityIds].some(id => !next.has(id));
    const appearance = this.syncAppearance(next);
    if (!appearance.changed) {
      return { changed: false, synchronized: false, reason: appearance.reason, skinId: appearance.skinId };
    }
    this.activeManualAbilityIds = next;
    if (stateChanged) this.notifyStateChange();
    return { changed: stateChanged, synchronized: true, skinId: appearance.skinId };
  }

  restoreManualAbilities() {
    if (this.destroyed) return { restored: [], discarded: [], pending: [] };
    const original = [...this.activeManualAbilityIds];
    const candidate = new Set();
    const discarded = [];
    for (const id of original) {
      const entry = this.getEquippedDefinitionForAbility(id);
      if (entry && entry.ability.kind === 'form' && entry.ability.skinId) candidate.add(id);
      else discarded.push(id);
    }
    const appearance = this.syncAppearance(candidate);
    if (!appearance.changed) {
      return { restored: [], discarded: [], pending: [...candidate], reason: appearance.reason };
    }
    this.activeManualAbilityIds = candidate;
    const stateChanged = original.length !== candidate.size || original.some(id => !candidate.has(id));
    if (stateChanged) this.notifyStateChange();
    return { restored: [...candidate], discarded, pending: [] };
  }

  retryPendingAppearanceSync(now = 0) {
    if (this.destroyed || !this.appearanceSyncPending || now - this.lastAppearanceRetryAt < 500) return null;
    this.lastAppearanceRetryAt = now;
    return this.reconcileEquipment();
  }

  tryActivate(target, now = 0) {
    if (this.destroyed || !target?.alive || !this.equipment) return [];
    const activated = [];
    for (const card of this.equipment.getEquipped()) {
      const ability = getWaifuDefinition(card.waifuId)?.activeAbility;
      if (!ability) continue;
      const key = card.instanceId;
      if (now < (this.nextActivationAt.get(key) || 0)) continue;
      this.nextActivationAt.set(key, now + ability.cooldownMs);
      this.onProjectile({ card, ability, target, now });
      activated.push({ cardInstanceId: key, abilityId: ability.id, targetId: target.id });
    }
    return activated;
  }

  destroy() {
    this.destroyed = true;
    this.nextActivationAt.clear();
    this.activeManualAbilityIds.clear();
    this.equipment = null;
    this.onProjectile = null;
    this.onSkinChange = null;
    this.onStateChange = null;
    this.canToggle = null;
  }
}
