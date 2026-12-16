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
  if (!passive) return '';
  const scaled = { ...passive, combatEffect: undefined };
  if (passive.effect) {
    scaled.effect = scaleIntimacyEffect(
      { ...passive.effect, type: 'modify-stat' }, qualityId, intimacyLevel
    );
  }
  if (Array.isArray(passive.effects)) {
    scaled.effects = scaleAbilityEffects(passive.effects, qualityId, intimacyLevel);
  }
  if (Array.isArray(passive.modifiers)) {
    scaled.modifiers = passive.modifiers.map(effect =>
      scaleIntimacyEffect(effect, qualityId, intimacyLevel)
    );
  }
  return buildPassiveAbilityDescription(scaled);
}

function appendStatusValue(section, label, value, variant) {
  const row = element('div', 'html-game-ui__house-action-skill-value html-game-ui__house-action-skill-' + variant);
  row.setAttribute('aria-label', label + ': ' + value);
  row.append(
    element('span', 'html-game-ui__house-action-skill-value-label', label),
    element('span', 'html-game-ui__house-action-skill-value-text', value)
  );
  section.append(row);
}

/** Painel independente de detalhes, com a mesma composição de carta da Casa. */
export default class WaifuCardDetailsPanel {
  constructor(container, card) {
    this.container = container;
    this.root = element('div', 'html-game-ui__house');
    this.root.setAttribute('aria-label', 'Detalhes da carta ' + card.name);
    this.root.append(element('div', 'html-game-ui__house-heading', 'DETALHES DA CARTA'));

    const summary = element('div', 'html-game-ui__house-action-summary');
    const cardCell = element('div', 'html-game-ui__house-action-card-cell');
    const art = createWaifuCardArt({ card, alt: 'Carta de ' + card.name });
    art.node.classList.add('html-game-ui__house-action-card');
    cardCell.append(art.node);

    const details = element('div', 'html-game-ui__house-action-details');
    const quality = getWaifuQuality(card.quality || 'D');
    details.append(
      element('div', 'html-game-ui__house-action-name', card.name || 'Waifu'),
      element('div', 'html-game-ui__house-action-quality',
        (quality?.name || 'Plebeia') + ' · Intimidade Nv. ' + (card.intimacyLevel || 1))
    );

    const addSection = (title, description, meta = '', { status = false } = {}) => {
      if (!description && !meta) return;
      const section = element('section', 'html-game-ui__house-action-skill');
      section.append(element('div', 'html-game-ui__house-action-skill-name', title));
      if (status) {
        if (description) appendStatusValue(section, 'BASE', description, 'plus');
        if (meta) appendStatusValue(section, 'ATUAL', meta, 'bonus');
      } else {
        if (description) section.append(element('p', 'html-game-ui__house-action-skill-description', description));
        if (meta) section.append(element('div', 'html-game-ui__house-action-skill-meta', meta));
      }
      details.append(section);
    };

    addSection('DESCRIÇÃO', card.description || 'Descrição ainda não cadastrada.');
    if (card.role) addSection('FUNÇÃO', card.role);

    if (card.activeAbility) {
      addSection(
        card.activeAbility.name || 'Habilidade ativa',
        card.activeAbility.description || '',
        currentActiveAbilityDescription(card.activeAbility, card.quality || 'D', card.intimacyLevel || 1),
        { status: true }
      );
    }

    for (const passive of card.passiveAbilities || []) {
      addSection(
        passive.name || 'Habilidade passiva',
        passive.description || '',
        currentPassiveAbilityDescription(passive, card.quality || 'D', card.intimacyLevel || 1),
        { status: true }
      );
    }

    if (card.skin) addSection('SKIN · ' + card.skin.name, card.skin.description || 'Skin vinculada à carta.');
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
