import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import { getWaifuQuality } from '../../data/waifus/classification.js';
import { buildActiveAbilityDescription, buildPassiveAbilityDescription } from '../../data/waifus/DescriptionBuilder.js';
import { scaleAbilityEffects, scaleLegacyAbilityValues } from '../../systems/abilities/AbilityScaling.js';
import { scaleIntimacyEffect } from '../../systems/abilities/IntimacyScaling.js';
import { createElement as element } from '../dom.js';

function currentActiveAbilityDescription(ability, qualityId, intimacyLevel) {
  if (!ability) return '';
  const scaled = scaleLegacyAbilityValues(ability, qualityId, intimacyLevel);
  if (Array.isArray(ability.effects)) {
    scaled.effects = scaleAbilityEffects(ability.effects, qualityId, intimacyLevel);
  }
  return buildActiveAbilityDescription(scaled);
}

function currentPassiveAbilityDescription(passive, qualityId, intimacyLevel) {
  if (!passive) return { base: '', current: '' };
  const scaled = { ...passive };
  if (passive.effect) {
    scaled.effect = scaleIntimacyEffect(
      { ...passive.effect, type: 'modify-stat' }, qualityId, intimacyLevel
    );
  }
  if (Array.isArray(passive.effects)) {
    scaled.effects = scaleAbilityEffects(passive.effects, qualityId, intimacyLevel);
  }
  if (Array.isArray(passive.modifiers)) {
    scaled.modifiers = scaleAbilityEffects(passive.modifiers, qualityId, intimacyLevel);
  }
  if (passive.combatEffect) {
    const combat = { ...passive.combatEffect };
    if (combat.type === 'damage-to-energy') {
      const gain = scaled.effects?.find(effect => effect.type === 'gain-energy');
      if (Number.isFinite(gain?.amount)) combat.amount = gain.amount;
    } else if (combat.type === 'damage-per-kill') {
      const modifier = scaled.modifiers?.find(effect => effect.type === 'damage-modifier' && effect.perStack);
      const duration = scaled.effects?.find(effect => effect.type === 'apply-status');
      if (Number.isFinite(modifier?.value)) combat.bonusPerStack = modifier.value;
      if (Number.isFinite(duration?.durationMs)) combat.durationMs = duration.durationMs;
    }
    scaled.combatEffect = combat;
  }
  return {
    base: buildPassiveAbilityDescription(passive),
    current: buildPassiveAbilityDescription(scaled)
  };
}

function appendStatusValue(section, label, value, variant) {
  const row = element('div', 'html-game-ui__house-action-skill-value html-game-ui__house-action-skill-' + variant);
  row.setAttribute('aria-label', label + ': ' + value);
  const lines = element('div', 'html-game-ui__house-action-skill-value-lines');
  for (const line of String(value).split(' | ').filter(Boolean)) {
    lines.append(element('span', 'html-game-ui__house-action-skill-value-line', line));
  }
  row.append(
    element('span', 'html-game-ui__house-action-skill-value-label', label),
    lines
  );
  section.append(row);
}

function changedDescription(baseValue, currentValue) {
  const baseLines = new Set(String(baseValue || '').split(' | ').filter(Boolean));
  return String(currentValue || '').split(' | ').filter(line => line && !baseLines.has(line)).join(' | ');
}

/** Painel independente de detalhes, com a mesma composição de carta da Casa. */
export default class WaifuCardDetailsPanel {
  constructor(container, card) {
    this.container = container;
    this.root = element('div', 'html-game-ui__house html-game-ui__house--card-details');
    this.root.setAttribute('aria-label', 'Detalhes da carta ' + card.name);
    this.root.append(element('div', 'html-game-ui__house-heading', 'DETALHES DA CARTA'));

    const summary = element('div', 'html-game-ui__house-action-summary');
    const cardCell = element('div', 'html-game-ui__house-action-card-cell');
    const art = createWaifuCardArt({ card, alt: 'Carta de ' + card.name });
    art.node.classList.add('html-game-ui__house-action-card');
    cardCell.append(art.node);

    const details = element('div', 'html-game-ui__house-action-details');
    const quality = getWaifuQuality(card.quality || 'D');
    const identity = element('header', 'html-game-ui__house-action-identity');
    identity.append(
      element('h2', 'html-game-ui__house-action-name', card.name || 'Waifu'),
      element('span', 'html-game-ui__house-action-quality html-game-ui__house-action-quality--' + (card.quality || 'D'),
        '✦ ' + (quality?.name || 'Plebeia').toUpperCase()),
      element('span', 'html-game-ui__house-action-level', 'INTIMIDADE · NV. ' + (card.intimacyLevel || 1))
    );
    details.append(identity);

    const addSection = (title, baseValue, currentValue = '') => {
      if (!baseValue && !currentValue) return;
      const section = element('section', 'html-game-ui__house-action-skill');
      section.append(element('div', 'html-game-ui__house-action-skill-name', title));
      if (baseValue) appendStatusValue(section, 'BASE', baseValue, 'plus');
      const changed = changedDescription(baseValue, currentValue);
      if (changed) appendStatusValue(section, 'ATUAL', changed, 'bonus');
      details.append(section);
    };

    if (card.activeAbility) {
      details.append(element('div', 'html-game-ui__house-action-group-title', 'HABILIDADE ATIVA'));
      addSection(
        card.activeAbility.name || 'Habilidade ativa',
        card.activeAbility.description || buildActiveAbilityDescription(card.activeAbility),
        currentActiveAbilityDescription(card.activeAbility, card.quality || 'D', card.intimacyLevel || 1)
      );
    }

    if (card.passiveAbilities?.length) {
      details.append(element('div', 'html-game-ui__house-action-group-title html-game-ui__house-action-group-title--passive', 'HABILIDADES PASSIVAS'));
    }
    for (const passive of card.passiveAbilities || []) {
      const values = currentPassiveAbilityDescription(passive, card.quality || 'D', card.intimacyLevel || 1);
      addSection(passive.name || 'Habilidade passiva', values.base, values.current);
    }

    if (card.skin) {
      const skin = element('section', 'html-game-ui__house-action-skill');
      skin.append(element('div', 'html-game-ui__house-action-skill-name', 'SKIN'));
      skin.append(element('div', 'html-game-ui__house-action-skill-meta', card.skin.name));
      details.append(skin);
    }
    summary.append(cardCell, details);
    this.root.append(summary);
    this.container.append(this.root);
  }

  destroy() {
    this.root?.remove();
    this.root = null;
    this.container = null;
  }
}
