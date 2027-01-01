import { WAIFU_CATALOG } from '../../data/waifus/catalog.js';
import { ALBUM_WAIFU_CATALOG } from '../../data/album/waifu-album-catalog.js';
import { createElement as element } from '../dom.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const WAIFU_BY_ID = new Map(WAIFU_CATALOG.map(waifu => [waifu.id, waifu]));
const CHAPTERS = Object.freeze([
  Object.freeze({ id: 'chapter-1', title: 'Cap 1: Primeiro encontro', kind: 'capture' }),
  Object.freeze({ id: 'chapter-2', title: 'Laços de Afeto', kind: 'affection' })
]);

function button(label, className, onClick) {
  const value = element('button', className, label);
  value.type = 'button';
  value.addEventListener('click', onClick);
  return value;
}

/** O Álbum apresenta primeiro os capítulos; as artes só aparecem após abrir um capítulo. */
export default class AlbumPanel {
  constructor(game, content) {
    this.game = game;
    this.content = content;
    this.activeChapterId = null;
    this.selectedEntry = null;
    this.build();
  }

  isUnlocked(achievementId) {
    return this.game?.achievementManager?.has?.(achievementId) === true;
  }

  getAlbumEntries(chapter) {
    return ALBUM_WAIFU_CATALOG.map(art => {
      const definition = WAIFU_BY_ID.get(art.waifuId);
      const albumAsset = chapter.kind === 'affection' ? art.affectionImageAsset : art.imageAsset;
      if (!definition || !albumAsset) return null;
      const achievementId = (chapter.kind === 'affection' ? 'affection-' : 'capture-') + art.waifuId;
      return { ...definition, waifuId: art.waifuId, albumAsset, achievementId, unlocked: this.isUnlocked(achievementId) };
    }).filter(Boolean);
  }

  getUnlockSignature() {
    return CHAPTERS.flatMap(chapter => this.getAlbumEntries(chapter))
      .filter(entry => entry.unlocked)
      .map(entry => entry.achievementId)
      .join('|');
  }

  build() {
    this.root = element('section', 'html-game-ui__album');
    this.content.append(this.root);
    this.render();
  }

  render() {
    if (!this.root) return;
    this.lastUnlockSignature = this.getUnlockSignature();
    this.root.replaceChildren();

    const header = element('header', 'html-game-ui__album-header');
    const heading = element('div', 'html-game-ui__album-heading');
    heading.append(
      element('h2', 'html-game-ui__album-title', 'Álbum'),
      element('p', 'html-game-ui__album-description', 'Figurinhas desbloqueadas pelas conquistas')
    );
    header.append(heading);
    this.root.append(header);

    const body = element('div', 'html-game-ui__album-body');
    if (!this.activeChapterId) {
      const chapters = element('div', 'html-game-ui__album-chapters');
      for (const [index, chapter] of CHAPTERS.entries()) {
        const chapterEntries = this.getAlbumEntries(chapter);
        const discovered = chapterEntries.filter(entry => entry.unlocked).length;
        const tile = button('', 'html-game-ui__album-chapter', () => {
          this.activeChapterId = chapter.id;
          this.render();
        });
        tile.append(
          element('span', 'html-game-ui__album-chapter-index', 'CAPÍTULO ' + String(index + 1).padStart(2, '0')),
          element('strong', 'html-game-ui__album-chapter-title', chapter.title),
          element('span', 'html-game-ui__album-chapter-progress', `${discovered} / ${chapterEntries.length} descobertas`),
          element('span', 'html-game-ui__album-chapter-enter', 'ABRIR CAPÍTULO  →')
        );
        chapters.append(tile);
      }
      body.append(chapters);
    } else {
      const chapter = CHAPTERS.find(item => item.id === this.activeChapterId);
      if (!chapter) {
        this.activeChapterId = null;
        this.render();
        return;
      }
      const chapterBar = element('div', 'html-game-ui__album-chapter-bar');
      chapterBar.append(
        button('‹ Capítulos', 'html-game-ui__album-back', () => {
          this.activeChapterId = null;
          this.render();
        }),
        element('h3', 'html-game-ui__album-chapter-heading', chapter.title)
      );
      body.append(chapterBar);

      const grid = element('div', 'html-game-ui__album-grid');
      for (const entry of this.getAlbumEntries(chapter)) {
        const card = button('', 'html-game-ui__album-card' + (entry.unlocked ? '' : ' is-locked'), event => {
          event.stopPropagation();
          if (entry.unlocked) this.openEntry(entry);
        });
        card.disabled = !entry.unlocked;
        card.addEventListener('pointerdown', event => event.stopPropagation());
        card.setAttribute('aria-label', entry.unlocked ? `Ampliar imagem de ${entry.name}` : 'Figurinha bloqueada');
        const art = element('span', 'html-game-ui__album-card-art');
        const image = element('img');
        image.src = BASE + entry.albumAsset;
        image.alt = entry.name;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.draggable = false;
        art.append(image);
        card.append(art);
        if (!entry.unlocked) {
          const lockLabel = element('span', 'html-game-ui__album-lock-label', 'BLOQUEADA');
          lockLabel.setAttribute('aria-hidden', 'true');
          card.append(lockLabel);
        }
        grid.append(card);
      }
      body.append(grid);
    }
    this.root.append(body);
  }

  openEntry(entry) {
    if (!entry?.unlocked || this.lightbox?.isConnected) return;
    this.selectedEntry = entry;

    const dialog = element('dialog', 'html-game-ui__album-lightbox');
    dialog.setAttribute('aria-label', entry.name);
    dialog.addEventListener('pointerdown', event => event.stopPropagation());
    dialog.addEventListener('pointerup', event => event.stopPropagation());
    dialog.addEventListener('click', event => event.stopPropagation());

    const close = button('×', 'html-game-ui__album-lightbox-close', event => {
      event.preventDefault();
      event.stopPropagation();
      this.closeEntry();
    });
    close.setAttribute('aria-label', 'Fechar imagem');

    const image = element('img', 'html-game-ui__album-lightbox-image');
    image.src = BASE + entry.albumAsset;
    image.alt = entry.name;
    image.draggable = false;
    image.decoding = 'async';

    dialog.append(close, image);
    document.body.append(dialog);
    this.lightbox = dialog;
    dialog.showModal();
    close.focus({ preventScroll: true });
  }

  closeEntry() {
    const dialog = this.lightbox;
    this.lightbox = null;
    if (dialog) {
      if (dialog.open) dialog.close();
      dialog.remove();
    }
    this.selectedEntry = null;
  }

  refresh() {
    if (!this.root || this.selectedEntry) return;
    if (this.getUnlockSignature() !== this.lastUnlockSignature) this.render();
  }

  destroy() {
    this.closeEntry();
    this.root?.remove();
    this.root = null;
    this.game = null;
  }
}
