const NESTED = ['effects', 'onHit', 'onTick', 'onExpire'];
const STAT_LABELS = Object.freeze({
  attack: 'Ataque', defense: 'Defesa', penetration: 'Penetração',
  attackSpeed: 'Velocidade de ataque', movementSpeed: 'Velocidade de movimento',
  maxHealth: 'Vida máxima', maxEnergy: 'Energia máxima',
  healthRegen: 'Regeneração de vida', energyRegen: 'Regeneração de energia',
  tenacity: 'Tenacidade'
});

function flattenEffects(effects, output = []) {
  for (const effect of effects || []) {
    if (!effect || typeof effect !== 'object') continue;
    output.push(effect);
    for (const key of NESTED) if (Array.isArray(effect[key])) flattenEffects(effect[key], output);
  }
  return output;
}
function number(value) {
  return Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}
function seconds(milliseconds) { return number(milliseconds / 1000); }
function signed(value) { return (value > 0 ? '+' : '') + number(value); }
function statDescription(effect) {
  const label = STAT_LABELS[effect.stat] || effect.stat || 'Atributo';
  const suffix = effect.mode === 'percent' ? '%' : ['healthRegen', 'energyRegen'].includes(effect.stat) ? '/s' : '';
  return label + ': ' + signed(effect.value) + suffix;
}

/** Descreve parâmetros operacionais da habilidade usando somente os dados do catálogo. */
export function buildActiveAbilityDescription(ability) {
  if (!ability) return '';
  const effects = flattenEffects(ability.effects);
  const parts = [];
  const damages = effects.filter(effect => effect.type === 'damage' && Number.isFinite(effect.value));
  const dots = effects.filter(effect => effect.type === 'damage-over-time' && Number.isFinite(effect.value));
  const hots = effects.filter(effect => effect.type === 'heal-over-time' && Number.isFinite(effect.value));
  const heals = effects.filter(effect => effect.type === 'heal' && Number.isFinite(effect.value));
  const projectile = effects.find(effect => effect.type === 'projectile');
  const hits = Math.max(1, Number(projectile?.hits) || 1);
  const directScalesWithSkillPower = damages.some(effect => effect.multiplier?.stat === 'skillPower');
  const dotScalesWithSkillPower = dots.some(effect => effect.multiplier?.stat === 'skillPower');
  const scalesWithSkillPower = directScalesWithSkillPower || dotScalesWithSkillPower;
  const directTotal = damages.reduce((sum, effect) => sum + effect.value, 0) * hits;
  const dotTotal = dots.reduce((sum, effect) => {
    const ticks = effect.durationMs / Math.max(1, effect.intervalMs || 1000);
    return sum + effect.value * ticks;
  }, 0);

  if (damages.length) {
    const perImpact = damages.reduce((sum, effect) => sum + effect.value, 0);
    parts.push(hits > 1
      ? (directScalesWithSkillPower ? 'Dano base por impacto: ' : 'Dano por impacto: ') + number(perImpact) + ' · Impactos: ' + hits + ' · ' + (directScalesWithSkillPower ? 'Dano total potencial base: ' : 'Dano total potencial: ') + number(directTotal)
      : (directScalesWithSkillPower ? 'Dano base: ' : 'Dano: ') + number(perImpact));
  }
  for (const dot of dots) {
    const perSecond = dot.value * 1000 / Math.max(1, dot.intervalMs || 1000);
    const total = dot.value * (dot.durationMs / Math.max(1, dot.intervalMs || 1000));
    parts.push((dot.descriptionLabel || (dotScalesWithSkillPower ? 'Dano contínuo base' : 'Dano contínuo')) + ': ' + number(perSecond) + '/s por ' +
      seconds(dot.durationMs) + ' s (' + number(total) + ' no total por alvo)');
  }
  for (const hot of hots) {
    const perSecond = hot.value * 1000 / Math.max(1, hot.intervalMs || 1000);
    const total = hot.value * (hot.durationMs / Math.max(1, hot.intervalMs || 1000));
    parts.push('Cura: ' + number(perSecond) + ' de vida/s por ' + seconds(hot.durationMs) +
      ' s (' + number(total) + ' no total)');
  }
  for (const heal of heals) parts.push('Cura: ' + number(heal.value) + ' de vida por aplicação');
  if (dots.length && damages.length) {
    parts.push((scalesWithSkillPower ? 'Dano combinado por alvo (base): ' : 'Dano combinado por alvo: ') + number(directTotal + dotTotal));
  } else if (dots.length && hits > 1) {
    parts.push('Dano total potencial: ' + number(dotTotal * hits));
  }

  const area = effects.find(effect => effect.type === 'area');
  const trap = effects.find(effect => effect.type === 'area-trap');
  const radius = ability.targeting?.type === 'area-around-caster'
    ? ability.targeting.radius
    : area?.radius ?? trap?.radius;
  if (Number.isFinite(radius)) {
    const meters = area || trap ? radius / 75 : null;
    parts.push(meters !== null
      ? 'Raio da área: ' + number(meters) + ' m'
      : 'Raio de alcance: ' + number(radius));
  }
  if (trap) parts.push('Campo ativo: ' + seconds(trap.durationMs) + ' s · intervalo: ' + seconds(trap.intervalMs) + ' s');

  for (const effect of effects) {
    if (effect.type === 'stun' && Number.isFinite(effect.durationMs)) {
      parts.push('Atordoamento: ' + seconds(effect.durationMs) + ' s');
    } else if (effect.type === 'apply-status' && Number.isFinite(effect.durationMs)) {
      const multiplier = Number(effect.metadata?.speedMultiplier);
      if (Number.isFinite(multiplier)) {
        parts.push((effect.descriptionLabel || 'Lentidão') + ': ' + number((1 - multiplier) * 100) +
          '% por ' + seconds(effect.durationMs) + ' s');
      } else if (effect.status === 'rooted') {
        parts.push('Enraizamento: ' + seconds(effect.durationMs) + ' s');
      } else if (effect.control) {
        parts.push('Controle: ' + seconds(effect.durationMs) + ' s');
      }
    } else if (effect.type === 'delay' && Number.isFinite(effect.durationMs)) {
      parts.push('Conjuração: ' + seconds(effect.durationMs) + ' s');
    }
  }

  if (ability.basicAttackModifier) {
    const modifier = ability.basicAttackModifier;
    parts.push('Duração: ' + seconds(modifier.durationMs) + ' s');
    parts.push('Alcance adicional: +' + number(modifier.rangeBonusMeters) + ' m');
    parts.push('Onda de energia: ' + number((modifier.damageRatio || 0) * 100) +
      '% do ataque em área de ' + number(modifier.areaRadiusMeters) + ' m');
  }
  if (scalesWithSkillPower) parts.push('Escala com Poder da Habilidade');
  if (projectile && Number.isFinite(projectile.speed)) parts.push('Velocidade do projétil: ' + number(projectile.speed));
  if (Number.isFinite(ability.cooldownMs) && ability.cooldownMs > 0) parts.push('Recarga: ' + seconds(ability.cooldownMs) + ' s');
  const energy = ability.cost?.energy ?? ability.energyCost;
  if (Number.isFinite(energy)) parts.push(energy > 0 ? 'Custo: ' + number(energy) + ' de energia' : 'Custo: sem energia');
  return parts.join(' | ');
}

/** Resume os efeitos e valores-base de uma passiva, sem aplicar qualidade ou intimidade da instância. */
export function buildPassiveAbilityDescription(passive) {
  if (!passive) return '';
  const combat = passive.combatEffect;
  if (combat?.type === 'damage-to-energy') {
    return 'Energia recebida ao sofrer dano: +' + number(combat.amount) + ' por golpe';
  }
  if (combat?.type === 'damage-vs-marked') {
    return 'Dano adicional: +' + number(combat.bonus) + ' contra inimigos marcados';
  }
  if (combat?.type === 'damage-per-kill') {
    const perKill = Number(combat.bonusPerStack) || 0;
    const maximum = perKill * Math.max(1, Number(combat.maxStacks) || 1);
    return 'Dano adicional: +' + number(perKill) + ' por eliminação · Máximo: +' + number(maximum) +
      ' · Duração: ' + seconds(combat.durationMs) + ' s';
  }

  if (passive.effect?.stat && Number.isFinite(passive.effect.value)) return statDescription(passive.effect);
  const descriptors = [
    ...(Array.isArray(passive.effects) ? flattenEffects(passive.effects) : []),
    ...(Array.isArray(passive.modifiers) ? flattenEffects(passive.modifiers) : [])
  ];
  const parts = [];
  for (const effect of descriptors) {
    if (effect.type === 'gain-energy' && Number.isFinite(effect.amount)) {
      parts.push('Energia: +' + number(effect.amount) + ' por ativação');
    } else if (effect.type === 'heal' && Number.isFinite(effect.value)) {
      parts.push('Vida restaurada: ' + number(effect.value) +
        (passive.trigger === 'kill' ? ' por eliminação' : ' por aplicação'));
    } else if (effect.type === 'damage-modifier' && Number.isFinite(effect.value)) {
      if (effect.direction === 'incoming' || effect.value < 0) {
        const condition = effect.condition?.sourceSpeciesIds?.length ? ' contra criaturas de gelo' : '';
        const suffix = effect.mode === 'percent' ? '%' : '';
        parts.push('Redução de dano recebido: ' + number(Math.abs(effect.value)) + suffix + condition);
      } else {
        const condition = effect.condition?.targetHasStatus === 'hecathria-ruin'
          ? ' contra inimigos afetados pelo Decreto da Ruína'
          : effect.condition?.targetHasStatus ? ' contra inimigos sob efeito' : '';
        const suffix = effect.mode === 'percent' ? '%' : '';
        parts.push('Dano adicional: +' + number(effect.value) + suffix + condition);
      }
    }
  }
  if (parts.length) return [...new Set(parts)].join(' · ');
  return '';
}
