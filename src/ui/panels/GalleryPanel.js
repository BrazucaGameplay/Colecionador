import CardGallery from '../cards/CardGallery.js';
import { WAIFU_CATALOG } from '../../data/waifus/catalog.js';
import { createElement as element } from '../dom.js';

/** Galeria de artes das waifus já obtidas pelo jogador. */
export default class GalleryPanel {
  constructor(game, content) {
    this.game = game;
    this.content = content;
    this.activeWaifuId = 'all';
    this.build();
  }

  getAcquisitions() {
    return Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
  }

  getEntries(waifuId = this.activeWaifuId) {
    const acquired = this.getAcquisitions();
    const counts = new Map();
    for (const acquisition of acquired) {
      if (!acquisition?.instanceId || !WAIFU_CATALOG.some(item => item.id === acquisition.waifuId)) continue;
      if (waifuId !== 'all' && acquisition.waifuId !== waifuId) continue;
      const key = [acquisition.waifuId, acquisition.quality || 'D'].join(':');
      const stack = counts.get(key) || { waifuId: acquisition.waifuId, quality: acquisition.quality || 'D', instanceIds: [], quantity: 0 };
      stack.instanceIds.push(acquisition.instanceId);
      stack.quantity += 1;
      counts.set(key, stack);
    }
    return [...counts.values()].map(stack => {
      const definition = WAIFU_CATALOG.find(item => item.id === stack.waifuId);
      return definition ? { ...definition, ...stack, id: stack.waifuId + ':' + stack.quality, category: 'waifu' } : null;
    }).filter(Boolean);
  }

  build() {
    this.root = element('div', 'html-game-ui__gallery');
    this.heading = element('h2', 'html-game-ui__gallery-title', 'GALERIA');
    this.tabs = element('nav', 'html-game-ui__gallery-tabs');
    this.tabs.setAttribute('aria-label', 'Categorias da galeria');
    this.galleryHost = element('div', 'html-game-ui__gallery-content');
    this.root.append(this.heading, this.tabs, this.galleryHost);
    this.content.append(this.root);
    this.renderTabs();
    this.gallery = new CardGallery(this.galleryHost, {
      entries: this.getEntries(),
      category: 'waifus',
      layout: { minColumnWidth: 76, maxColumns: 3, gap: 10 },
      waifuPresentation: 'encyclopedia',
      encyclopedia: true
    });
  }

  renderTabs() {
    this.tabs.replaceChildren();
    const categories = [{ id: 'all', name: 'Todas' }, ...WAIFU_CATALOG.map(item => ({ id: item.id, name: item.name }))];
    for (const category of categories) {
      const tab = element('button', 'html-game-ui__gallery-tab', category.name);
      tab.type = 'button';
      tab.setAttribute('aria-pressed', String(this.activeWaifuId === category.id));
      tab.addEventListener('click', () => {
        this.activeWaifuId = category.id;
        for (const node of this.tabs.children) node.setAttribute('aria-pressed', String(node.dataset.categoryId === category.id));
        this.gallery?.setEntries(this.getEntries());
      });
      tab.dataset.categoryId = category.id;
      this.tabs.append(tab);
    }
  }

  refresh() {
    if (!this.gallery) return;
    this.gallery.setEntries(this.getEntries());
  }

  destroy() {
    this.gallery?.destroy();
    this.gallery = null;
    this.root?.remove();
    this.root = null;
    this.game = null;
  }
}
