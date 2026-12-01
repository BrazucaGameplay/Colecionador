import { getIslandCatalog } from '../../world/islands/IslandCatalog.js';
import { createElement as element } from '../dom.js';

export default class IslandSelectionPanel {
  constructor(game, host, { onSelect = () => {} } = {}) {
    this.game = game; this.host = host; this.onSelect = onSelect;
    this.root = element('div', 'html-game-ui__island-selector');
    this.root.append(element('div', 'html-game-ui__island-heading', 'DESTINOS DO MUNDO'));
    this.root.append(element('p', 'html-game-ui__island-hint', 'Escolha uma ilha para viajar.'));
    this.list = element('div', 'html-game-ui__island-list');
    this.root.append(this.list); host.append(this.root); this.render();
  }
  render() {
    this.list.replaceChildren();
    for (const island of getIslandCatalog()) {
      const current = island.id === this.game?.activeIslandId, locked = !island.available;
      const button = element('button', 'html-game-ui__island-entry' + (locked ? ' is-locked' : '') + (current ? ' is-current' : ''));
      button.type = 'button'; button.disabled = locked || current;
      button.setAttribute('aria-disabled', String(locked || current));
      const number = element('span', 'html-game-ui__island-number', island.placeholder ? '···' : String(island.order).padStart(2, '0'));
      const details = element('span', 'html-game-ui__island-details');
      details.append(element('strong', 'html-game-ui__island-name', island.name), element('span', 'html-game-ui__island-description', island.description));
      button.append(number, details, element('span', 'html-game-ui__island-status', current ? 'VOCÊ ESTÁ AQUI' : locked ? 'INDISPONÍVEL' : 'DISPONÍVEL'));
      if (!locked && !current) button.addEventListener('click', () => this.onSelect(island.id));
      this.list.append(button);
    }
  }
  destroy() { this.root?.remove(); this.root = null; this.host = null; this.game = null; this.onSelect = null; }
}
