import { getIslandCatalog } from '../../world/islands/IslandCatalog.js';
import { createElement as element, getAssetUrl as asset } from '../dom.js';

const ISLAND_ICON_PATHS = Object.freeze({
  'island-07': 'assets/ui/ícones_planetas/ilha-base-card-%3Fx156.webp',
  'island-01': 'assets/ui/ícones_planetas/floresta-dos-novatos-624x156.webp',
  'island-02': 'assets/ui/ícones_planetas/cordilheira-nefasta-624x156.webp',
  'island-03': 'assets/ui/ícones_planetas/pantano-do-vigia-624x156.webp',
  'island-04': 'assets/ui/ícones_planetas/ilha-glacial-boss-624x156.webp',
  'island-05': 'assets/ui/ícones_planetas/masmorra-glacial-tharion-624x156-1.webp',
  'island-06': 'assets/ui/ícones_planetas/ilha-do-bosque-guardiao-624x156.webp'
});

export default class IslandSelectionPanel {
  constructor(game, host, { onSelect = () => {} } = {}) {
    this.game = game; this.host = host; this.onSelect = onSelect;
    this.root = element('div', 'html-game-ui__island-selector');
    const atBase = this.game?.activeIslandId === 'island-07';
    this.root.append(element('div', 'html-game-ui__island-heading', atBase ? 'DESTINOS DO MUNDO' : 'RETORNO À BASE'));
    this.root.append(element('p', 'html-game-ui__island-hint', atBase
      ? 'Escolha um planeta para viajar.'
      : 'A Ilha-Base é o único caminho para outros planetas.'));
    this.list = element('div', 'html-game-ui__island-list');
    this.root.append(this.list); host.append(this.root); this.render();
  }
  render() {
    this.list.replaceChildren();
    const catalog = getIslandCatalog();
    const destinations = this.game?.activeIslandId === 'island-07'
      ? catalog
      : catalog.filter(island => island.id === 'island-07');
    for (const island of destinations) {
      const iconPath = ISLAND_ICON_PATHS[island.id];
      if (!iconPath) continue;
      const current = island.id === this.game?.activeIslandId, locked = !island.available;
      const button = element('button', 'html-game-ui__island-entry' + (locked ? ' is-locked' : '') + (current ? ' is-current' : ''));
      button.type = 'button';
      button.disabled = locked || current;
      button.setAttribute('aria-disabled', String(locked || current));
      button.setAttribute('aria-label', island.name + (current ? ', você está aqui' : locked ? ', indisponível' : ', disponível'));
      const image = element('img', 'html-game-ui__island-icon');
      image.src = asset(iconPath);
      image.alt = '';
      image.draggable = false;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.setAttribute('aria-hidden', 'true');
      button.append(image);
      if (!locked && !current) button.addEventListener('click', () => this.onSelect(island.id));
      this.list.append(button);
    }
  }
  destroy() { this.root?.remove(); this.root = null; this.host = null; this.game = null; this.onSelect = null; }
}
