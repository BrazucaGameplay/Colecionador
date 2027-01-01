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
    this.view = 'collection';
    this.rarityFilter = 'Todas';
    this.selectedWaifuId = null;
    this.detailOpen = false;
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

  getSelectedEntry() {
    return this.getAlbumEntries().find(entry => entry.waifuId === this.selectedWaifuId) || null;
  }

  build() {
    this.root = element('section', 'html-game-ui__album');
    this.content.append(this.root);
    this.render();
  }

  render() {
    if (!this.root) return;
    const entries = this.getAlbumEntries();
    const owned = entries.filter(entry => entry.owned);
    const copies = owned.reduce((sum, entry) => sum + entry.quantity, 0);
    const selected = this.getSelectedEntry();
    this.root.replaceChildren();

    const header = element('header', 'html-game-ui__album-header');
    const titleBlock = element('div', 'html-game-ui__album-brand');
    titleBlock.append(element('span', 'html-game-ui__album-kicker', 'ARQUIVO DE PERSONAGENS'), element('h2', 'html-game-ui__album-title', 'Álbum'));
    const progress = element('div', 'html-game-ui__album-progress');
    progress.append(element('strong', '', String(owned.length).padStart(2, '0') + ' / ' + String(entries.length).padStart(2, '0')), element('span', '', 'DESCOBERTAS'));
    const progressTrack = element('span', 'html-game-ui__album-progress-track');
    const progressFill = element('span', 'html-game-ui__album-progress-fill');
    progressFill.style.width = (entries.length ? owned.length / entries.length * 100 : 0) + '%';
    progressTrack.append(progressFill);
    progress.append(progressTrack);
    header.append(titleBlock, progress);
    this.root.append(header);

    const mainNav = element('nav', 'html-game-ui__album-main-nav');
    mainNav.setAttribute('aria-label', 'Seções do Álbum');
    const views = [
      { id: 'collection', label: 'Coleção', mark: '✧' },
      { id: 'discoveries', label: 'Descobertas', mark: '◇' },
      { id: 'records', label: 'Registros', mark: '≡' }
    ];
    for (const item of views) {
      const tab = button('', 'html-game-ui__album-main-tab' + (this.view === item.id ? ' is-active' : ''), () => {
        this.view = item.id;
        this.detailOpen = false;
        this.render();
      });
      tab.append(element('span', 'html-game-ui__album-nav-mark', item.mark), element('span', '', item.label));
      tab.setAttribute('aria-current', this.view === item.id ? 'page' : 'false');
      mainNav.append(tab);
    }
    this.root.append(mainNav);

    const body = element('div', 'html-game-ui__album-body');
    this.root.append(body);
    if (this.view === 'collection') this.renderCollection(body, entries, owned, copies);
    else if (this.view === 'discoveries') this.renderDiscoveries(body, entries);
    else this.renderRecords(body, entries, owned, copies);

    if (this.detailOpen && selected) this.renderDetail(selected);
  }

  renderCollection(body, entries, owned, copies) {
    const featured = owned.find(entry => entry.waifuId === this.selectedWaifuId) || owned[0];
    if (featured) {
      this.selectedWaifuId = featured.waifuId;
      const hero = element('section', 'html-game-ui__album-feature');
      const artWrap = element('div', 'html-game-ui__album-feature-art');
      const image = element('img');
      image.src = BASE + featured.albumAsset;
      image.alt = 'Arte de ' + featured.name;
      image.draggable = false;
      artWrap.append(image);
      const copy = element('div', 'html-game-ui__album-feature-copy');
      copy.append(element('span', 'html-game-ui__album-eyebrow', 'DESTAQUE DA COLEÇÃO'));
      copy.append(element('h3', 'html-game-ui__album-feature-name', featured.name));
      copy.append(element('span', 'html-game-ui__album-rarity rarity-' + featured.rarity.toLowerCase(), featured.rarity));
      copy.append(element('p', 'html-game-ui__album-feature-meta', featured.quantity + (featured.quantity === 1 ? ' exemplar adquirido' : ' exemplares adquiridos')));
      copy.append(button('VER PERSONAGEM  →', 'html-game-ui__album-action', () => {
        this.selectedWaifuId = featured.waifuId;
        this.detailOpen = true;
        this.render();
      }));
      hero.append(artWrap, copy);
      body.append(hero);
    } else {
      const emptyHero = element('section', 'html-game-ui__album-empty-feature');
      emptyHero.append(element('span', 'html-game-ui__album-empty-symbol', '✧'), element('h3', '', 'Sua coleção começa aqui'), element('p', '', 'As waifus aparecerão neste espaço quando forem adquiridas.'));
      body.append(emptyHero);
    }

    const sectionHead = element('div', 'html-game-ui__album-section-head');
    const sectionTitle = element('div', 'html-game-ui__album-section-title');
    sectionTitle.append(element('span', 'html-game-ui__album-eyebrow', 'GALERIA'), element('h3', '', 'Suas personagens'));
    sectionHead.append(sectionTitle);
    sectionHead.append(element('span', 'html-game-ui__album-section-count', owned.length + ' de ' + entries.length));
    body.append(sectionHead);

    const filters = element('nav', 'html-game-ui__album-filters');
    filters.setAttribute('aria-label', 'Filtrar por raridade');
    for (const rarity of ['Todas', ...RARITY_ORDER]) {
      const count = rarity === 'Todas' ? owned.length : owned.filter(entry => entry.rarity === rarity).length;
      const filter = button(rarity, 'html-game-ui__album-filter' + (this.rarityFilter === rarity ? ' is-active' : ''), () => {
        this.rarityFilter = rarity;
        this.render();
      });
      filter.disabled = count === 0 && rarity !== 'Todas';
      filters.append(filter);
    }
    body.append(filters);

    const grid = element('div', 'html-game-ui__album-grid');
    const visible = owned.filter(entry => this.rarityFilter === 'Todas' || entry.rarity === this.rarityFilter);
    for (const entry of visible) grid.append(this.createCharacterCard(entry, false));
    if (!visible.length) grid.append(element('p', 'html-game-ui__album-empty', 'Nenhuma personagem nesta categoria.'));
    body.append(grid);
  }

  renderDiscoveries(body, entries) {
    const owned = entries.filter(entry => entry.owned);
    const title = element('div', 'html-game-ui__album-page-intro');
    title.append(element('span', 'html-game-ui__album-eyebrow', 'MAPA DE DESCOBERTAS'), element('h3', '', 'O que falta encontrar'), element('p', '', 'Personagens já obtidas e espaços ainda por revelar.'));
    body.append(title);
    const grid = element('div', 'html-game-ui__album-grid html-game-ui__album-grid--discoveries');
    for (const entry of entries) grid.append(this.createCharacterCard(entry, !entry.owned));
    body.append(grid);
    if (!owned.length) body.append(element('p', 'html-game-ui__album-empty', 'Nenhuma descoberta registrada até agora.'));
  }

  renderRecords(body, entries, owned, copies) {
    const intro = element('div', 'html-game-ui__album-page-intro');
    intro.append(element('span', 'html-game-ui__album-eyebrow', 'REGISTRO DA JORNADA'), element('h3', '', 'Seu progresso'), element('p', '', 'Um resumo das personagens reunidas até agora.'));
    body.append(intro);
    const stats = element('div', 'html-game-ui__album-record-stats');
    for (const [value, label] of [[owned.length, 'Personagens'], [copies, 'Exemplares'], [entries.length - owned.length, 'Por descobrir']]) {
      const stat = element('article', 'html-game-ui__album-record-stat');
      stat.append(element('strong', '', String(value).padStart(2, '0')), element('span', '', label));
      stats.append(stat);
    }
    body.append(stats);
    const rarityList = element('section', 'html-game-ui__album-rarity-list');
    rarityList.append(element('h4', '', 'Descobertas por raridade'));
    for (const rarity of RARITY_ORDER) {
      const total = entries.filter(entry => entry.rarity === rarity).length;
      if (!total) continue;
      const count = owned.filter(entry => entry.rarity === rarity).length;
      const row = element('div', 'html-game-ui__album-rarity-row');
      const label = element('span', '', rarity);
      const meter = element('span', 'html-game-ui__album-rarity-meter');
      const fill = element('span');
      fill.style.width = (total ? count / total * 100 : 0) + '%';
      meter.append(fill);
      row.append(label, meter, element('strong', '', count + '/' + total));
      rarityList.append(row);
    }
    body.append(rarityList);
  }

  createCharacterCard(entry, locked) {
    const card = button('', 'html-game-ui__album-card' + (locked ? ' is-locked' : ''), () => {
      if (locked) return;
      this.selectedWaifuId = entry.waifuId;
      this.detailOpen = true;
      this.render();
    });
    card.setAttribute('aria-label', locked ? 'Personagem ainda não descoberta' : 'Abrir detalhes de ' + entry.name);
    const art = element('span', 'html-game-ui__album-card-art');
    if (locked) {
      art.append(element('span', 'html-game-ui__album-lock', '✦'));
      art.append(element('span', 'html-game-ui__album-lock-label', 'NÃO DESCOBERTA'));
    } else {
      const image = element('img');
      image.src = BASE + entry.albumAsset;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.draggable = false;
      art.append(image);
    }
    const footer = element('span', 'html-game-ui__album-card-footer');
    footer.append(element('strong', '', locked ? '???' : entry.name));
    footer.append(element('small', '', locked ? 'Registro oculto' : entry.rarity));
    card.append(art, footer);
    return card;
  }

  renderDetail(entry) {
    const overlay = element('section', 'html-game-ui__album-detail');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Detalhes de ' + entry.name);
    const close = button('×', 'html-game-ui__album-detail-close', () => {
      this.detailOpen = false;
      this.render();
    });
    close.setAttribute('aria-label', 'Fechar detalhes');
    const art = element('div', 'html-game-ui__album-detail-art');
    const image = element('img');
    image.src = BASE + entry.albumAsset;
    image.alt = 'Arte de ' + entry.name;
    image.draggable = false;
    art.append(image);
    const info = element('div', 'html-game-ui__album-detail-info');
    info.append(element('span', 'html-game-ui__album-eyebrow', 'PERSONAGEM DESCOBERTA'));
    info.append(element('h3', '', entry.name));
    info.append(element('span', 'html-game-ui__album-rarity rarity-' + entry.rarity.toLowerCase(), entry.rarity));
    info.append(element('p', '', entry.quantity + (entry.quantity === 1 ? ' exemplar na coleção' : ' exemplares na coleção')));
    const qualities = element('div', 'html-game-ui__album-quality-list');
    for (const quality of entry.qualities) {
      qualities.append(element('span', '', quality.name + ' · ' + quality.count));
    }
    if (qualities.childElementCount) info.append(qualities);
    const nav = element('div', 'html-game-ui__album-detail-nav');
    const allOwned = this.getAlbumEntries().filter(item => item.owned);
    const index = allOwned.findIndex(item => item.waifuId === entry.waifuId);
    nav.append(button('‹ ANTERIOR', 'html-game-ui__album-detail-step', () => {
      this.selectedWaifuId = allOwned[(index - 1 + allOwned.length) % allOwned.length].waifuId;
      this.render();
    }));
    nav.append(button('PRÓXIMA ›', 'html-game-ui__album-detail-step', () => {
      this.selectedWaifuId = allOwned[(index + 1) % allOwned.length].waifuId;
      this.render();
    }));
    info.append(nav);
    overlay.append(close, art, info);
    this.root.append(overlay);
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
