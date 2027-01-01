import CardGallery from '../cards/CardGallery.js';
import { WAIFU_CATALOG } from '../../data/waifus/catalog.js';
import { createElement as element } from '../dom.js';

const WAIFU_BY_ID = new Map(WAIFU_CATALOG.map(waifu => [waifu.id, waifu]));

/** Galeria de artes das waifus já obtidas pelo jogador. */
export default class GalleryPanel {
  constructor(game, content) {
    this.game = game;
    this.content = content;
    this.activeWaifuId = 'all';
    this.tabSignature = '';
    this.build();
  }

  getAcquisitions() {
    return Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
  }

  getOwnedWaifuIds() {
    const owned = new Set();
    for (const acquisition of this.getAcquisitions()) {
      if (acquisition?.instanceId && WAIFU_BY_ID.has(acquisition.waifuId)) owned.add(acquisition.waifuId);
    }
    return [...owned];
  }

  getEntries(waifuId = this.activeWaifuId) {
    const counts = new Map();
    for (const acquisition of this.getAcquisitions()) {
      if (!acquisition?.instanceId || !WAIFU_BY_ID.has(acquisition.waifuId)) continue;
      if (waifuId !== 'all' && acquisition.waifuId !== waifuId) continue;
      const quality = acquisition.quality || 'D';
      const key = acquisition.waifuId + ':' + quality;
      let stack = counts.get(key);
      if (!stack) {
        stack = { waifuId: acquisition.waifuId, quality, instanceIds: [], quantity: 0 };
        counts.set(key, stack);
      }
      stack.instanceIds.push(acquisition.instanceId);
      stack.quantity += 1;
    }
    const entries = [];
    for (const stack of counts.values()) {
      const definition = WAIFU_BY_ID.get(stack.waifuId);
      entries.push({
        ...definition,
        ...stack,
        id: stack.waifuId + ':' + stack.quality,
        category: 'waifu'
      });
    }
    return entries;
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
    const ownedIds = this.getOwnedWaifuIds();
    const signature = ownedIds.join('|');
    if (signature === this.tabSignature) return;
    this.tabSignature = signature;
    if (this.activeWaifuId !== 'all' && !ownedIds.includes(this.activeWaifuId)) {
      this.activeWaifuId = 'all';
    }
    this.tabs.replaceChildren();
    const categories = [{ id: 'all', name: 'Todas' }];
    for (const id of ownedIds) {
      const definition = WAIFU_BY_ID.get(id);
      if (definition) categories.push({ id, name: definition.name });
    }
    for (const category of categories) {
      const tab = element('button', 'html-game-ui__gallery-tab', category.name);
      tab.type = 'button';
      tab.dataset.categoryId = category.id;
      tab.setAttribute('aria-pressed', String(this.activeWaifuId === category.id));
      tab.addEventListener('click', () => {
        if (this.activeWaifuId === category.id) return;
        this.activeWaifuId = category.id;
        for (const node of this.tabs.children) {
          node.setAttribute('aria-pressed', String(node.dataset.categoryId === category.id));
        }
        this.gallery?.setEntries(this.getEntries());
      });
      this.tabs.append(tab);
    }
  }

  refresh() {
    if (!this.gallery) return;
    this.renderTabs();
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
