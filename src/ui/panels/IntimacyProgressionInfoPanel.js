import { createElement as element } from '../dom.js';
import { INTIMACY_SCALING } from '../../systems/abilities/IntimacyScaling.js';

const number = value => String(Number(value).toFixed(2)).replace('.', ',').replace(/,00$/, '');
const LABELS = Object.freeze({
  attack:'Ataque', defense:'Defesa', penetration:'Penetração', attackSpeed:'Velocidade de ataque',
  movementSpeed:'Velocidade de movimento', maxHealth:'Vida máxima', maxEnergy:'Energia máxima',
  healthRegen:'Regeneração de vida', energyRegen:'Regeneração de energia',
  tenacity:'Tenacidade', skillPower:'Poder da habilidade'
});

export default class IntimacyProgressionInfoPanel {
  constructor(parent) {
    this.node = element('section', 'html-game-ui__intimacy-info');
    this.node.setAttribute('aria-label', 'Regras centrais de progressão da intimidade');
    this.node.append(element('div', 'html-game-ui__house-heading', 'PROGRESSÃO DA INTIMIDADE'));
    this.appendTable();
    parent.append(this.node);
  }

  appendTable() {
    const rows = [
      ['Dano', '+5% do valor-base por nível; inclui dano direto, área, projéteis e dano contínuo.'],
      ['Cura', '+5% do valor-base por nível; inclui cura instantânea e ao longo do tempo.'],
      ['Atributos', Object.entries(INTIMACY_SCALING.attributes.perLevel)
        .map(([stat, value]) => LABELS[stat] + ' +' + number(value) + (stat === 'attackSpeed' ? ' ponto percentual/nível' : '/nível')).join(' · ') +
        ' · Energia recebida: +' + number(INTIMACY_SCALING.attributes.energyPerLevel) + '/nível' +
        ' · Conversão de dano em energia: +' + number(INTIMACY_SCALING.attributes.energyRatioPerLevel) + ' ponto percentual/nível.'],
      ['Controle', '+' + number(INTIMACY_SCALING.control.durationPercentPerLevel * 100) + '% da duração-base por nível.'],
      ['Proteção', '+' + number(INTIMACY_SCALING.protection.percentPerLevel * 100) + '% da redução-base de dano por nível.']
    ];
    const section = element('section', 'html-game-ui__intimacy-info-section');
    section.append(element('h3', 'html-game-ui__intimacy-info-title', 'CATEGORIAS E CRESCIMENTO'));
    const wrapper = element('div', 'html-game-ui__intimacy-info-table-wrap');
    const table = element('table', 'html-game-ui__intimacy-info-table');
    const head = element('thead');
    const header = element('tr');
    for (const label of ['Categoria', 'Progressão por nível acima do nível 1']) header.append(element('th', '', label));
    head.append(header);
    const body = element('tbody');
    for (const [category, rule] of rows) {
      const tr = element('tr');
      tr.append(element('th', '', category), element('td', '', rule));
      body.append(tr);
    }
    table.append(head, body);
    wrapper.append(table);
    section.append(wrapper);
    this.node.append(section);
  }

  destroy() { this.node.remove(); }
}
