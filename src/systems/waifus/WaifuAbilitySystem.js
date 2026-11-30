import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';

export function aggregatePassiveAbilities(equippedCards, resolveDefinition = getWaifuDefinition, resolveIntimacyLevel = () => 1) {
  const modifiers = {};
  for (const card of equippedCards || []) {
    const definition = resolveDefinition(card.waifuId);
    const level = Math.max(1, Math.floor(Number(card.level) || 1));
    for (const passive of definition?.passiveAbilities || []) {
      const effect = passive.effect;
      if (!effect || !Number.isFinite(effect.value)) continue;
      const intimacyLevel = Math.max(1, Math.floor(Number(resolveIntimacyLevel(card.instanceId, card)) || 1));
      const value = effect.value + (Number(effect.perLevel) || 0) * (level - 1) + (Number(effect.intimacyPerLevel) || 0) * (intimacyLevel - 1);
      const entry = modifiers[effect.stat] ||= { flat: 0, percent: 0 };
      if (effect.mode === 'flat' || effect.mode === 'percent') entry[effect.mode] += value;
    }
  }
  return modifiers;
}

/** Coordena a habilidade automática, passivas e skin concedidas pelas cartas equipadas. */
export default class WaifuAbilitySystem {
  constructor({ equipment, onProjectile = () => {}, onSkinChange = () => {}, onStateChange = () => {}, onPassiveChange = () => {}, canToggle = () => true, getIntimacyLevel = () => 1, activeManualAbilityIds = [], activeSkinIds = null } = {}) {
    this.equipment = equipment; this.onProjectile = onProjectile; this.onSkinChange = onSkinChange;
    this.onStateChange = onStateChange; this.onPassiveChange = onPassiveChange; this.canToggle = canToggle; this.getIntimacyLevel = getIntimacyLevel;
    this.nextActivationAt = new Map();
    this.activeSkinIds = new Set(Array.isArray(activeSkinIds) ? activeSkinIds : activeManualAbilityIds);
    this.appearanceSyncPending = false; this.lastAppearanceRetryAt = -500; this.destroyed = false;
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
  canToggleSkin(id) { if (!this.canActivateSkin(id)) return false; try { return this.canToggle() === true; } catch { return false; } }
  isSkinActive(id) { return this.activeSkinIds.has(id); }
  getActiveSkinIds() { return [...this.activeSkinIds]; }
  canActivateManualAbility(id) { return this.canActivateSkin(id); }
  canToggleManualAbility(id) { return this.canToggleSkin(id); }
  isManualAbilityActive(id) { return this.isSkinActive(id); }
  getActiveManualAbilityIds() { return this.getActiveSkinIds(); }
  getDesiredSkin(ids = this.activeSkinIds) {
    for (const id of ids) { const entry = this.getEquippedDefinitionForSkin(id); if (entry?.skin?.skinId) return entry.skin.skinId; }
    return DEFAULT_CHARACTER_SKIN;
  }
  syncAppearance(ids = this.activeSkinIds) {
    const skinId = this.getDesiredSkin(ids);
    try {
      const result = this.onSkinChange({ skinId, activeSkinIds: [...ids] });
      if (result?.changed === false && result.reason !== 'already-selected') { this.appearanceSyncPending = true; return { changed: false, skinId, reason: result.reason || 'skin-change-rejected' }; }
      this.appearanceSyncPending = false; return { changed: true, skinId, alreadySelected: result?.reason === 'already-selected' };
    } catch (error) { this.appearanceSyncPending = true; return { changed: false, skinId, reason: 'skin-change-error', error }; }
  }
  notifyStateChange() { this.onStateChange?.(this.getActiveSkinIds(), { skinId: this.getDesiredSkin() }); }
  toggleSkin(id) {
    if (!this.getEquippedDefinitionForSkin(id)) return { changed: false, active: false, reason: 'skin-not-equipped' };
    if (!this.canToggleSkin(id)) return { changed: false, active: this.isSkinActive(id), reason: 'player-unavailable' };
    const next = new Set(this.activeSkinIds), nextActive = !next.has(id);
    if (nextActive) next.add(id); else next.delete(id);
    const appearance = this.syncAppearance(next);
    if (!appearance.changed) return { changed: false, active: this.isSkinActive(id), skinId: appearance.skinId, reason: appearance.reason };
    this.activeSkinIds = next; this.notifyStateChange();
    return { changed: true, active: nextActive, skinId: id, appliedSkinId: appearance.skinId };
  }
  toggleManualAbility(id) {
    const result = this.toggleSkin(id);
    return result.changed
      ? { changed: true, active: result.active, abilityId: id, skinId: result.appliedSkinId }
      : { changed: false, active: result.active, ...(result.skinId ? { skinId: result.skinId } : {}), reason: result.reason };
  }
  getPassiveModifiers() { return aggregatePassiveAbilities(this.equipment?.getEquipped?.() || [], getWaifuDefinition, this.getIntimacyLevel); }
  applyPassiveModifiers() { const modifiers = this.getPassiveModifiers(); this.onPassiveChange?.(modifiers); return modifiers; }
  reconcileEquipment() {
    if (this.destroyed) return { changed: false, synchronized: false, reason: 'destroyed' };
    this.applyPassiveModifiers();
    const next = new Set([...this.activeSkinIds].filter(id => Boolean(this.getEquippedDefinitionForSkin(id))));
    const changed = next.size !== this.activeSkinIds.size || [...this.activeSkinIds].some(id => !next.has(id));
    const appearance = this.syncAppearance(next);
    if (!appearance.changed) return { changed: false, synchronized: false, reason: appearance.reason, skinId: appearance.skinId };
    this.activeSkinIds = next; if (changed) this.notifyStateChange();
    return { changed, synchronized: true, skinId: appearance.skinId };
  }
  restoreSkins() {
    if (this.destroyed) return { restored: [], discarded: [], pending: [] };
    this.applyPassiveModifiers();
    const original = [...this.activeSkinIds], candidate = new Set(original.filter(id => this.getEquippedDefinitionForSkin(id)));
    const discarded = original.filter(id => !candidate.has(id)), appearance = this.syncAppearance(candidate);
    if (!appearance.changed) return { restored: [], discarded: [], pending: [...candidate], reason: appearance.reason };
    this.activeSkinIds = candidate; if (discarded.length) this.notifyStateChange();
    return { restored: [...candidate], discarded, pending: [] };
  }
  restoreManualAbilities() { return this.restoreSkins(); }
  retryPendingAppearanceSync(now = 0) {
    if (this.destroyed || !this.appearanceSyncPending || now - this.lastAppearanceRetryAt < 500) return null;
    this.lastAppearanceRetryAt = now; return this.reconcileEquipment();
  }
  tryActivate(target, now = 0) {
    if (this.destroyed || !target?.alive || !this.equipment) return [];
    const activated = [];
    for (const card of this.equipment.getEquipped()) {
      const baseAbility = getWaifuDefinition(card.waifuId)?.activeAbility; if (!baseAbility) continue;
      const intimacyLevel = Math.max(1, Math.floor(Number(this.getIntimacyLevel(card.instanceId, card)) || 1));
      const intimacyBonus = (Number(baseAbility.intimacyDamagePerLevel) || 0) * (intimacyLevel - 1);
      const ability = { ...baseAbility, baseDamage: baseAbility.damage, intimacyBonus, damage: baseAbility.damage + intimacyBonus };
      const key = card.instanceId; if (now < (this.nextActivationAt.get(key) || 0)) continue;
      const launched = this.onProjectile({ card, ability, target, now });
      if (launched === false) continue;
      this.nextActivationAt.set(key, now + ability.cooldownMs);
      activated.push({ cardInstanceId: key, abilityId: ability.id, targetId: target.id });
    }
    return activated;
  }
  destroy() {
    this.destroyed = true; this.nextActivationAt.clear(); this.activeSkinIds.clear(); this.equipment = null;
    this.onProjectile = null; this.onSkinChange = null; this.onStateChange = null; this.onPassiveChange = null; this.canToggle = null; this.getIntimacyLevel = null;
  }
}
