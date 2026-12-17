import { scaleIntimacyEffect } from './IntimacyScaling.js';

const NESTED_EFFECT_LISTS = Object.freeze(['effects', 'onHit', 'onTick', 'onExpire']);
const LEGACY_ABILITY_FIELDS = Object.freeze({
  damage: 'damage', damagePerTick: 'damage-over-time',
  damagePerMark: 'damage', healPerSecond: 'heal-over-time'
});

export function scaleLegacyAbilityValues(ability, qualityId, intimacyLevel = 1) {
  const scaled = { ...ability };
  for (const [field, type] of Object.entries(LEGACY_ABILITY_FIELDS)) {
    if (!Number.isFinite(ability[field])) continue;
    const result = scaleIntimacyEffect({ type, value: ability[field] }, qualityId, intimacyLevel);
    scaled[field] = result.value;
  }
  return scaled;
}

export function scaleAbilityEffects(effects, qualityId, intimacyLevel = 1) {
  if (!Array.isArray(effects)) return effects;
  return effects.map(effect => {
    if (!effect || typeof effect !== 'object') return effect;
    const scaled = scaleIntimacyEffect(effect, qualityId, intimacyLevel);
    for (const listName of NESTED_EFFECT_LISTS) {
      if (Array.isArray(effect[listName])) scaled[listName] = scaleAbilityEffects(effect[listName], qualityId, intimacyLevel);
    }
    return scaled;
  });
}

export function getFirstDamageValue(effects) {
  for (const effect of effects || []) {
    if (['damage', 'damage-over-time'].includes(effect?.type) && Number.isFinite(effect.value)) return effect.value;
    for (const listName of NESTED_EFFECT_LISTS) {
      const nested = getFirstDamageValue(effect?.[listName]);
      if (Number.isFinite(nested)) return nested;
    }
  }
  return null;
}
