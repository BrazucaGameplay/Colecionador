import { scaleWaifuBaseValue } from '../../data/waifus/classification.js';

/** Campos numéricos que recebem o multiplicador de qualidade em cada efeito. */
export const EFFECT_SCALING_FIELDS = Object.freeze({
  damage: Object.freeze(['value']),
  heal: Object.freeze(['value']),
  'heal-over-time': Object.freeze(['value']),
  'damage-over-time': Object.freeze(['value']),
  'gain-energy': Object.freeze(['amount']),
  'damage-modifier': Object.freeze(['value'])
});

const NESTED_EFFECT_LISTS = Object.freeze(['effects', 'onHit', 'onTick', 'onExpire']);
const LEGACY_ABILITY_SCALING_FIELDS = Object.freeze(['damage', 'damagePerTick', 'damagePerMark', 'healPerSecond']);

export function scaleLegacyAbilityValues(ability, qualityId) {
  const scaled = { ...ability };
  for (const field of LEGACY_ABILITY_SCALING_FIELDS) {
    if (Number.isFinite(ability[field])) scaled[field] = scaleWaifuBaseValue(ability[field], qualityId);
  }
  return scaled;
}

export function scaleAbilityEffects(effects, qualityId) {
  if (!Array.isArray(effects)) return effects;
  return effects.map(effect => {
    if (!effect || typeof effect !== 'object') return effect;
    const scaled = { ...effect };
    for (const field of EFFECT_SCALING_FIELDS[effect.type] || []) {
      if (Number.isFinite(effect[field])) scaled[field] = scaleWaifuBaseValue(effect[field], qualityId);
    }
    for (const listName of NESTED_EFFECT_LISTS) {
      if (Array.isArray(effect[listName])) scaled[listName] = scaleAbilityEffects(effect[listName], qualityId);
    }
    return scaled;
  });
}

export function getFirstDamageValue(effects) {
  for (const effect of effects || []) {
    if (effect?.type === 'damage' && Number.isFinite(effect.value)) return effect.value;
    for (const listName of NESTED_EFFECT_LISTS) {
      const nested = getFirstDamageValue(effect?.[listName]);
      if (Number.isFinite(nested)) return nested;
    }
  }
  return null;
}

export function addIntimacyDamage(effects, bonus) {
  let applied = false;
  const visit = list => (list || []).map(effect => {
    if (!effect || typeof effect !== 'object') return effect;
    const next = { ...effect };
    if (!applied && next.type === 'damage' && Number.isFinite(next.value)) {
      next.value += bonus;
      applied = true;
    }
    for (const listName of NESTED_EFFECT_LISTS) {
      if (Array.isArray(next[listName])) next[listName] = visit(next[listName]);
    }
    return next;
  });
  return visit(effects);
}
