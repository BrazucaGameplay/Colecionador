import { WAIFU_CATALOG } from '../../data/waifus/catalog.js';
import { ALBUM_WAIFU_CATALOG } from '../../data/album/waifu-album-catalog.js';
import { createElement as element } from '../dom.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const WAIFU_BY_ID = new Map(WAIFU_CATALOG.map(waifu => [waifu.id, waifu]));
const QUALITY_NAMES = Object.freeze({ D: 'Plebeia', C: 'Nobre', B: 'Dama', A: 'Princesa', S: 'Rainha' });
const RARITY_ORDER = Object.freeze(['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário']);

function button(label, className, onClick) {
  const value = element('button', className, label);
  value.type = 'button';
  value.addEventListener('click', onClick);
  return value;
}

/** Álbum independente: a aquisição vem da coleção, mas a apresentação usa somente artes do Álbum. */
export default class AlbumPanel {
  constructor(game, content) {
    this.game = game;
    this.content = content;
    this.rarityFilter = 'Todas';
    this.build();
  }

  getAcquisitions() {
    return Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : [];
  }

  getAlbumEntries() {
    const acquisitions = this.getAcquisitions();
    const counts = new Map();
    for (const acquisition of acquisitions) {
      if (!acquisition?.instanceId || !WAIFU_BY_ID.has(acquisition.waifuId)) continue;
      if (!ALBUM_WAIFU_CATALOG.some(art => art.waifuId === acquisition.waifuId)) continue;
      let record = counts.get(acquisition.waifuId);
      if (!record) {
        record = { count: 0, qualities: new Map() };
        counts.set(acquisition.waifuId, record);
      }
      record.count += 1;
      const quality = acquisition.quality || 'D';
      record.qualities.set(quality, (record.qualities.get(quality) || 0) + 1);
    }
    return ALBUM_WAIFU_CATALOG.map(art => {
      const definition = WAIFU_BY_ID.get(art.waifuId);
      if (!definition) return null;
      const record = counts.get(art.waifuId);
      return {
        ...definition,
        waifuId: art.waifuId,
        albumAsset: art.imageAsset,
        owned: Boolean(record),
        quantity: record?.count || 0,
        qualities: record ? [...record.qualities.entries()].map(([id, count]) => ({ id, name: QUALITY_NAMES[id] || id, count })) : []
      };
    }).filter(Boolean);
  }

  build() {
    this.root = element('section', 'html-game-ui__album');
    this.content.append(this.root);
    this.render();
  }

  render() {
    if (!this.root) return;
    const entries = this.getAlbumEntries().filter(entry => entry.owned);
    this.root.replaceChildren();

    const header = element('header', 'html-game-ui__album-header');
    header.append(element('h2', 'html-game-ui__album-title', 'Álbum'));
    this.root.append(header);

    const filters = element('nav', 'html-game-ui__album-filters');
    filters.setAttribute('aria-label', 'Categorias');
    for (const rarity of ['Todas', ...RARITY_ORDER]) {
      const count = rarity === 'Todas' ? entries.length : entries.filter(entry => entry.rarity === rarity).length;
      const filter = button(rarity, 'html-game-ui__album-filter' + (this.rarityFilter === rarity ? ' is-active' : ''), () => {
        this.rarityFilter = rarity;
        this.render();
      });
      filter.disabled = count === 0 && rarity !== 'Todas';
      filter.setAttribute('aria-pressed', this.rarityFilter === rarity ? 'true' : 'false');
      filters.append(filter);
    }
    this.root.append(filters);

    const body = element('div', 'html-game-ui__album-body');
    const grid = element('div', 'html-game-ui__album-grid');
    const visible = entries.filter(entry => this.rarityFilter === 'Todas' || entry.rarity === this.rarityFilter);
    for (const entry of visible) {
      const card = element('div', 'html-game-ui__album-card');
      const art = element('span', 'html-game-ui__album-card-art');
      const image = element('img');
      image.src = BASE + entry.albumAsset;
      image.alt = entry.name;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.draggable = false;
      art.append(image);
      card.append(art);
      grid.append(card);
    }
    body.append(grid);
    this.root.append(body);
  }

  refresh() {
    if (this.root) this.render();
  }

  destroy() {
    this.root?.remove();
    this.root = null;
    this.game = null;
  }
}
