import { scaleWaifuBaseValue } from '../../data/waifus/classification.js';

export const INTIMACY_SCALING = Object.freeze({
  damage: Object.freeze({ percentPerLevel: 0.05, label: 'Dano' }),
  healing: Object.freeze({ percentPerLevel: 0.05, label: 'Cura' }),
  attributes: Object.freeze({
    perLevel: Object.freeze({
      attack: 0.5, defense: 0.5, penetration: 0.5,
      attackSpeed: 1, movementSpeed: 0.5,
      maxHealth: 5, maxEnergy: 1,
      healthRegen: 0.1, energyRegen: 0.1,
      tenacity: 0.5, skillPower: 0.05
    }),
    energyPerLevel: 0.1, energyRatioPerLevel: 0.5, label: 'Atributos'
  }),
  control: Object.freeze({ durationPercentPerLevel: 0.02, label: 'Controle' }),
  protection: Object.freeze({ percentPerLevel: 0.05, label: 'Proteção' })
});

export function getIntimacyCategory(effect) {
  if (!effect || typeof effect !== 'object') return null;
  if (effect.type === 'damage' || effect.type === 'damage-over-time') return 'damage';
  if (effect.type === 'heal' || effect.type === 'heal-over-time') return 'healing';
  if (effect.type === 'modify-stat' || effect.type === 'gain-energy') return 'attributes';
  if (effect.type === 'stun' || effect.type === 'apply-status') return 'control';
  if (effect.type === 'shield' || (effect.type === 'damage-modifier' && effect.direction === 'incoming')) return 'protection';
  if (effect.type === 'damage-modifier') return 'damage';
  return null;
}

export function getIntimacyEffectValue(effect, qualityId = 'D', intimacyLevel = 1) {
  const category = getIntimacyCategory(effect);
  if (!category) return null;
  const steps = Math.max(0, Math.floor(Number(intimacyLevel) || 1) - 1);
  const field = category === 'control' ? 'durationMs' : effect.type === 'gain-energy' ? 'amount' : 'value';
  const raw = Number(effect[field]);
  if (!Number.isFinite(raw)) {
    if (effect.type === 'gain-energy' && Number.isFinite(effect.ratioOfDamage)) {
      const base = effect.ratioOfDamage * 100;
      const perLevel = INTIMACY_SCALING.attributes.energyRatioPerLevel;
      const bonus = perLevel * steps;
      return { category, field: 'ratioOfDamage', base, bonus, total: base + bonus, unit: '%', perLevel };
    }
    return null;
  }
  const base = category === 'control' ? raw : scaleWaifuBaseValue(raw, qualityId);
  let perLevel = 0;
  if (category === 'damage' || category === 'healing' || category === 'protection') {
    perLevel = Math.abs(raw) * INTIMACY_SCALING[category].percentPerLevel;
  } else if (category === 'attributes') {
    perLevel = effect.type === 'gain-energy'
      ? INTIMACY_SCALING.attributes.energyPerLevel
      : (INTIMACY_SCALING.attributes.perLevel[effect.stat] || 0);
  } else if (category === 'control') {
    perLevel = raw * INTIMACY_SCALING.control.durationPercentPerLevel;
  }
  const bonus = perLevel * steps * (raw < 0 ? -1 : 1);
  const unit = category === 'control' ? 'ms' : effect.mode === 'percent' ? '%' : '';
  return { category, field, base, bonus, total: base + bonus, unit, perLevel };
}

export function scaleIntimacyEffect(effect, qualityId = 'D', intimacyLevel = 1) {
  if (!effect || typeof effect !== 'object') return effect;
  const scaled = { ...effect };
  const result = getIntimacyEffectValue(effect, qualityId, intimacyLevel);
  if (result) scaled[result.field] = result.total;
  return scaled;
}
