import { getWaifuDefinition, WAIFU_CATALOG } from '../../data/waifus/catalog.js';

/**
 * Executa habilidades declaradas nas cartas equipadas.
 * Habilidades automáticas e habilidades manuais têm ciclos independentes.
 */
export default class WaifuAbilitySystem {
  constructor({
    equipment,
    onProjectile = () => {},
    onSkinChange = () => {},
    onStateChange = () => {},
    activeManualAbilityIds = []
  } = {}) {
    this.equipment = equipment;
    this.onProjectile = onProjectile;
    this.onSkinChange = onSkinChange;
    this.onStateChange = onStateChange;
    this.nextActivationAt = new Map();
    this.activeManualAbilityIds = new Set(
      Array.isArray(activeManualAbilityIds) ? activeManualAbilityIds : []
    );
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

  isManualAbilityActive(abilityId) {
    return this.activeManualAbilityIds.has(abilityId);
  }

  getActiveManualAbilityIds() {
    return [...this.activeManualAbilityIds];
  }

  toggleManualAbility(abilityId) {
    const entry = this.getEquippedDefinitionForAbility(abilityId);
    if (!entry) return { changed: false, active: false, reason: 'ability-not-equipped' };

    const wasActive = this.activeManualAbilityIds.has(abilityId);
    const nextActive = !wasActive;
    const targetSkin = nextActive ? entry.ability.skinId : entry.ability.defaultSkinId;
    const skinResult = this.onSkinChange({ card: entry.card, ability: entry.ability, active: nextActive, skinId: targetSkin });
    if (skinResult?.changed === false && skinResult?.reason !== 'already-selected') {
      return { changed: false, active: wasActive, reason: skinResult.reason || 'skin-change-rejected' };
    }

    if (nextActive) this.activeManualAbilityIds.add(abilityId);
    else this.activeManualAbilityIds.delete(abilityId);
    this.onStateChange(this.getActiveManualAbilityIds());
    return { changed: true, active: nextActive, abilityId, skinId: targetSkin };
  }

  /**
   * Revalida habilidades persistidas sempre que o conjunto de cartas muda.
   * Se a carta que concede a transformação deixar de estar equipada,
   * encerra o efeito e restaura a Skin 1.
   */
  reconcileEquipment() {
    if (this.destroyed) return false;
    let changed = false;
    for (const abilityId of [...this.activeManualAbilityIds]) {
      const entry = this.getEquippedDefinitionForAbility(abilityId);
      if (entry) continue;
      const owner = WAIFU_CATALOG.find(item => item.manualAbilities?.some(ability => ability.id === abilityId));
      const ability = owner?.manualAbilities?.find(item => item.id === abilityId);
      this.activeManualAbilityIds.delete(abilityId);
      if (ability?.defaultSkinId) {
        this.onSkinChange({ card: null, ability, active: false, skinId: ability.defaultSkinId });
      }
      changed = true;
    }
    if (changed) this.onStateChange(this.getActiveManualAbilityIds());
    return changed;
  }

  restoreManualAbilities() {
    if (this.destroyed) return { restored: [], discarded: [] };
    const restored = [];
    const discarded = [];
    for (const abilityId of [...this.activeManualAbilityIds]) {
      const entry = this.getEquippedDefinitionForAbility(abilityId);
      if (!entry) {
        this.activeManualAbilityIds.delete(abilityId);
        discarded.push(abilityId);
        continue;
      }
      const result = this.onSkinChange({
        card: entry.card,
        ability: entry.ability,
        active: true,
        skinId: entry.ability.skinId
      });
      if (result?.changed === false && result?.reason !== 'already-selected') {
        this.activeManualAbilityIds.delete(abilityId);
        discarded.push(abilityId);
      } else {
        restored.push(abilityId);
      }
    }
    if (discarded.length) this.onStateChange(this.getActiveManualAbilityIds());
    return { restored, discarded };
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
  }
}
