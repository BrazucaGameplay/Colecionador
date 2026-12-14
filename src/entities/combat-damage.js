export const MONSTER_DAMAGE_MULTIPLIER = 0.7;

/**
 * Defesa usa curva hiperbólica com limite de 75% de mitigação.
 * Assim, acumular defesa nunca torna uma entidade imune a dano.
 */
export function calculateDamageAfterDefense(amount = 0, defense = 0, penetration = 0) {
  const rawDamage = Number(amount);
  if (!Number.isFinite(rawDamage) || rawDamage <= 0) return 0;
  const rawDefense = Number(defense);
  const rawPenetration = Number(penetration);
  const effectiveDefense = Math.max(0,
    (Number.isFinite(rawDefense) ? rawDefense : 0) -
    Math.max(0, Number.isFinite(rawPenetration) ? rawPenetration : 0)
  );
  const reduction = Math.min(0.75, effectiveDefense / (100 + effectiveDefense));
  return Math.max(1, Math.round(rawDamage * (1 - reduction)));
}
