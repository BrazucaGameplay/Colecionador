/**
 * Defesa funciona como armadura: sua eficiência depende do tamanho do golpe.
 * Golpes menores são mitigados com mais eficiência; golpes fortes atravessam
 * proporcionalmente mais armadura. A mitigação nunca ultrapassa 75%.
 */
export const MAX_DEFENSE_DAMAGE_REDUCTION = 0.75;

/**
 * Retorna a fração do dano mitigada pela defesa após penetração.
 * A curva hiperbólica mantém retornos decrescentes e considera o dano recebido.
 */
export function calculateDamageReduction(amount = 0, defense = 0, penetration = 0) {
  const rawDamage = Number(amount);
  if (!Number.isFinite(rawDamage) || rawDamage <= 0) return 0;

  const rawDefense = Number(defense);
  const rawPenetration = Number(penetration);
  const effectiveDefense = Math.max(
    0,
    (Number.isFinite(rawDefense) ? rawDefense : 0) -
      Math.max(0, Number.isFinite(rawPenetration) ? rawPenetration : 0)
  );

  if (effectiveDefense <= 0) return 0;
  return Math.min(
    MAX_DEFENSE_DAMAGE_REDUCTION,
    effectiveDefense / (effectiveDefense + rawDamage)
  );
}

/**
 * Resolve o dano final. Mantém dano mínimo de 1 para evitar imunidade por
 * arredondamento, mesmo quando a mitigação alcança o limite máximo.
 */
export function calculateDamageAfterDefense(amount = 0, defense = 0, penetration = 0) {
  const rawDamage = Number(amount);
  if (!Number.isFinite(rawDamage) || rawDamage <= 0) return 0;
  const reduction = calculateDamageReduction(rawDamage, defense, penetration);
  return Math.max(1, Math.round(rawDamage * (1 - reduction)));
}
