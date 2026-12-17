import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { getIntimacyEffectValue } from './IntimacyScaling.js';

export function aggregatePassiveAbilities(equippedCards, resolveDefinition = getWaifuDefinition, resolveIntimacyLevel = () => 1) {
  const modifiers = {};
  for (const card of equippedCards || []) {
    if (!card) continue;
    const definition = resolveDefinition(card.waifuId);
    for (const passive of definition?.passiveAbilities || []) {
      const effects = passive.effects || (passive.effect ? [{
        type: 'modify-stat', stat: passive.effect.stat, mode: passive.effect.mode, value: passive.effect.value
      }] : []);
      const level = Math.max(1, Math.floor(Number(resolveIntimacyLevel(card.instanceId, card)) || 1));
      for (const effect of effects) {
        if (effect.type !== 'modify-stat' || !effect.stat || !['flat','percent'].includes(effect.mode)) continue;
        const scaled = getIntimacyEffectValue(effect, card.quality || 'D', level);
        if (!Number.isFinite(scaled?.total)) continue;
        const entry = modifiers[effect.stat] ||= { flat: 0, percent: 0 };
        entry[effect.mode] += scaled.total;
      }
    }
  }
  return modifiers;
}
export default aggregatePassiveAbilities;
