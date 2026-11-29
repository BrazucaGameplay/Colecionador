import { isWaifuRarity } from './classification.js';

/** Catálogo único de cartas. Cada carta concede no máximo uma habilidade automática, cinco passivas e uma skin. */
export const WAIFU_CATALOG = Object.freeze([
  Object.freeze({
    id: 'slime-maiden',
    name: 'Donzela Slime',
    rarity: 'common',
    cardAsset: 'assets/cards/waifus/carta_slime.webp',
    description: 'Uma criatura gelatinosa que aprendeu a assumir uma forma humanoide. Sua resistência incomum protege quem a equipa, enquanto sua gosma azul atinge os inimigos à distância.',
    activeAbility: Object.freeze({ id: 'blue-slime-projectile', name: 'Gosma Azul', description: 'Dano: 10 | Recarga: 10 s | Energia: 10', kind: 'projectile', damage: 10, cooldownMs: 10000, energyCost: 10, projectileSpeed: 520 }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'slime-vitality', name: 'Vitalidade Gelatinosa', description: 'Vida máxima: +100', effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 100 }) }),
      Object.freeze({ id: 'slime-natural-defense', name: 'Defesa Natural', description: 'Defesa: +5', effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) })
    ]),
    skin: Object.freeze({ id: 'slime-skin-transformation', name: 'Transformação Slime', description: 'Alterna manualmente entre a aparência básica e a Skin 2.', skinId: 'skin_2' })
  })
]);
const PASSIVE_STATS = new Set(['attack','defense','penetration','attackSpeed','movementSpeed','maxHealth','maxEnergy','healthRegen','energyRegen']);
export function validateWaifuDefinition(definition) {
  if (!definition || typeof definition.id !== 'string' || !definition.id || !isWaifuRarity(definition.rarity)) return false;
  if (definition.activeAbility && (!definition.activeAbility.id || !definition.activeAbility.kind)) return false;
  const passives = definition.passiveAbilities ?? [];
  if (!Array.isArray(passives) || passives.length > 5) return false;
  const ids = new Set();
  for (const passive of passives) {
    const effect = passive?.effect;
    if (!passive?.id || ids.has(passive.id) || !passive.name || !effect || !PASSIVE_STATS.has(effect.stat) ||
        !['flat','percent'].includes(effect.mode) || !Number.isFinite(effect.value) || !Number.isFinite(effect.perLevel ?? 0)) return false;
    ids.add(passive.id);
  }
  if (definition.skin && (!definition.skin.id || !definition.skin.skinId)) return false;
  return true;
}
export function getWaifuDefinition(id) { return WAIFU_CATALOG.find(entry => entry.id === id) || null; }
