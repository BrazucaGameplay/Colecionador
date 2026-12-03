import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { scaleWaifuBaseValue } from '../../data/waifus/classification.js';

/** Agrega somente modificadores de atributos declarados nas passivas equipadas. */
export function aggregatePassiveAbilities(equippedCards, resolveDefinition = getWaifuDefinition, resolveIntimacyLevel = () => 1) {
  const modifiers = {};
  for (const card of equippedCards || []) {
    const definition = resolveDefinition(card.waifuId);
    for (const passive of definition?.passiveAbilities || []) {
      const effects = passive.effects || (passive.effect ? [{
        type: 'modify-stat', stat: passive.effect.stat, mode: passive.effect.mode,
        value: passive.effect.value, intimacyPerLevel: passive.effect.intimacyPerLevel
      }] : []);
      const level = Math.max(1, Math.floor(Number(resolveIntimacyLevel(card.instanceId, card)) || 1));
      for (const effect of effects) {
        if (effect.type !== 'modify-stat' || !effect.stat || !['flat','percent'].includes(effect.mode)) continue;
        const baseValue = scaleWaifuBaseValue(effect.value, card.quality || 'D');
        const value = baseValue + (Number(effect.intimacyPerLevel ?? effect.perLevel) || 0) * (level - 1);
        if (!Number.isFinite(value)) continue;
        const entry = modifiers[effect.stat] ||= { flat: 0, percent: 0 };
        entry[effect.mode] += value;
      }
    }
  }
  return modifiers;
}
export default aggregatePassiveAbilities;
