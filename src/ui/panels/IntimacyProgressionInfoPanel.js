import { createElement as element } from '../dom.js';

const ACTIVE_ROWS = [
  ['Dano direto', '0%', '+8%', '+18%', '+30%', '+45%'],
  ['Dano em área', '0%', '+6%', '+14%', '+24%', '+36%'],
  ['Cura e escudo', '0%', '+8%', '+18%', '+30%', '+45%'],
  ['Controle', '0%', '+5%', '+10%', '+17%', '+25%'],
  ['Invocação', '0%', '+6%', '+14%', '+24%', '+36%'],
  ['Bônus temporário', '0%', '+5%', '+10%', '+17%', '+25%']
];

const PASSIVE_ROWS = [
  ['Ataque (%)', '0', '+1 p.p.', '+2 p.p.', '+3 p.p.', '+4 p.p.'],
  ['Defesa (%)', '0', '+1 p.p.', '+2 p.p.', '+3 p.p.', '+4 p.p.'],
  ['Velocidade de ataque (%)', '0', '+1 p.p.', '+2 p.p.', '+3 p.p.', '+4 p.p.'],
  ['Vida máxima (%)', '0', '+1 p.p.', '+2 p.p.', '+3 p.p.', '+4 p.p.'],
  ['Atributos fixos: ataque e defesa', '0', '+2', '+4', '+6', '+8'],
  ['Vida máxima (valor fixo)', '0', '+10', '+20', '+30', '+40']
];

export default class IntimacyProgressionInfoPanel {
  constructor(parent) {
    this.node = element('section', 'html-game-ui__intimacy-info');
    this.node.setAttribute('aria-label', 'Tabelas informativas de progressão da intimidade');
    this.node.append(
      element('div', 'html-game-ui__house-heading', 'PROGRESSÃO DA INTIMIDADE'),
      element('p', 'html-game-ui__intimacy-info-note',
        'Tabela de referência proposta. Os dados desta tela são apenas informativos e ainda não são aplicados aos atributos ou às habilidades.')
    );
    this.appendTable('HABILIDADE ATIVA', ACTIVE_ROWS);
    this.appendTable('HABILIDADES PASSIVAS', PASSIVE_ROWS);
    this.node.append(element('p', 'html-game-ui__intimacy-info-footnote',
      'Marcos apresentados: níveis 1, 5, 10, 15 e 20. Os níveis intermediários foram previstos para crescimento gradual; os valores ainda serão definidos.'));
    parent.append(this.node);
  }

  appendTable(title, rows) {
    const section = element('section', 'html-game-ui__intimacy-info-section');
    section.append(element('h3', 'html-game-ui__intimacy-info-title', title));
    const wrapper = element('div', 'html-game-ui__intimacy-info-table-wrap');
    const table = element('table', 'html-game-ui__intimacy-info-table');
    const head = element('thead');
    const header = element('tr');
    for (const label of ['Efeito', 'Nv. 1', 'Nv. 5', 'Nv. 10', 'Nv. 15', 'Nv. 20']) {
      header.append(element('th', '', label));
    }
    head.append(header);
    const body = element('tbody');
    for (const row of rows) {
      const tr = element('tr');
      row.forEach((value, index) => tr.append(element(index === 0 ? 'th' : 'td', '', value)));
      body.append(tr);
    }
    table.append(head, body);
    wrapper.append(table);
    section.append(wrapper);
    this.node.append(section);
  }

  destroy() {
    this.node.remove();
  }
}
