/** Aplica mitigação proporcional: defesa reduz dano sem anulá-lo por subtração fixa. */
export function calculateDamageAfterDefense(amount = 0, defense = 0, penetration = 0) {
  const rawDamage = Number(amount);
  if (!Number.isFinite(rawDamage) || rawDamage <= 0) return 0;
  const rawDefense = Number(defense);
  const rawPenetration = Number(penetration);
  const effectiveDefense = Math.max(0,
    (Number.isFinite(rawDefense) ? rawDefense : 0) -
    Math.max(0, Number.isFinite(rawPenetration) ? rawPenetration : 0)
  );
  return Math.max(1, Math.round(rawDamage * 100 / (100 + effectiveDefense)));
}
