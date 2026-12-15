const NESTED = ['effects', 'onHit', 'onTick', 'onExpire'];
function flattenEffects(effects, output = []) {
  for (const effect of effects || []) {
    if (!effect || typeof effect !== 'object') continue;
    output.push(effect);
    for (const key of NESTED) if (Array.isArray(effect[key])) flattenEffects(effect[key], output);
  }
  return output;
}
function number(value) { return String(Number(value)).replace('.', ','); }
function seconds(milliseconds) { return number(milliseconds / 1000); }

/** Gera a descrição operacional somente a partir dos parâmetros da habilidade. */
export function buildActiveAbilityDescription(ability) {
  const effects = flattenEffects(ability?.effects);
  const parts = [];
  const damage = effects.find(effect => effect.type === 'damage');
  const dot = effects.find(effect => effect.type === 'damage-over-time');
  const hot = effects.find(effect => effect.type === 'heal-over-time');
  const area = effects.find(effect => effect.type === 'area');
  const trap = effects.find(effect => effect.type === 'area-trap');
  const stun = effects.find(effect => effect.type === 'stun');
  const control = effects.find(effect => effect.type === 'apply-status' && effect.status !== 'stun');

  if (hot) {
    parts.push('Cura: ' + number(hot.value) + ' de vida/s');
  } else {
    if (ability?.targeting?.type === 'area-around-caster') {
      parts.push('Área: ' + number(ability.targeting.radius));
    }
    if (damage) {
      parts.push((dot ? 'Dano inicial: ' : 'Dano: ') + number(damage.value));
    } else if (dot) {
      parts.push('Dano: ' + number(dot.value * 1000 / Math.max(1, dot.intervalMs || 1000)) + '/s');
    }
    if (dot && damage) {
      const dps = dot.value * 1000 / Math.max(1, dot.intervalMs || 1000);
      parts.push((dot.descriptionLabel || 'Dano contínuo') + ': ' + number(dps) + '/s por ' + seconds(dot.durationMs) + ' s');
    }
    if (area) parts.push('Área: ' + number(area.radius / 75) + ' m');
    if (trap) parts.push('Área: ' + number(trap.radius) + ' | Campo: ' + seconds(trap.durationMs) + ' s');
    if (stun) parts.push('Atordoamento: ' + seconds(stun.durationMs) + ' s');
    if (control) {
      const multiplier = Number(control.metadata?.speedMultiplier);
      if (control.status === 'rooted') {
        parts.push((control.descriptionLabel || 'Enraizamento') + ': ' + seconds(control.durationMs) + ' s');
      } else if (Number.isFinite(multiplier)) {
        parts.push((control.descriptionLabel || 'Controle') + ': ' + number((1 - multiplier) * 100) + '% por ' + seconds(control.durationMs) + ' s');
      }
    }
  }

  const duration = hot?.durationMs ?? (!damage ? dot?.durationMs : null);
  if (Number.isFinite(duration) && duration > 0) parts.push('Duração: ' + seconds(duration) + ' s');
  if (Number.isFinite(ability?.cooldownMs) && ability.cooldownMs > 0) parts.push('Recarga: ' + seconds(ability.cooldownMs) + ' s');
  const energy = ability?.cost?.energy;
  if (Number.isFinite(energy) && energy > 0) parts.push('Energia: ' + number(energy));
  return parts.join(' | ');
}
