import { createElement as element, getAssetUrl as asset } from '../dom.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';
import { loadPlayerSpriteSkin } from '../../rendering/characters/CharacterSpriteAssetLoader.js';

export default class WardrobePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.busy = false;
    this.root = element('section', 'html-game-ui__wardrobe');
    this.heading = element('h2', 'html-game-ui__wardrobe-heading', 'VESTIÁRIO');
    this.notice = element('p', 'html-game-ui__wardrobe-notice');
    this.gallery = element('div', 'html-game-ui__wardrobe-gallery');
    this.root.append(this.heading, this.notice, this.gallery);
    host.append(this.root);
    this.refresh();
  }

  get manager() {
    return this.game?.skinManager;
  }

  refresh() {
    if (!this.root) return;
    const manager = this.manager;
    if (!manager) return;
    const ownedSkinIds = new Set(this.game?.saveManager?.data?.skinCards || [DEFAULT_CHARACTER_SKIN]);
    const ownedCards = manager.getCatalog().filter(skin =>
      skin.status === 'ready' && ownedSkinIds.has(skin.id) && Boolean(skin.cardAsset)
    );
    this.notice.textContent = 'Cartas: ' + ownedCards.length + ' / ' + ownedSkinIds.size;
    this.gallery.replaceChildren();
    for (const skin of ownedCards) {
      const equipped = skin.id === manager.getSelectedSkin();
      const button = element('button', 'html-game-ui__wardrobe-option' + (equipped ? ' is-equipped' : ''));
      button.type = 'button';
      button.disabled = this.busy || equipped;
      button.setAttribute('aria-pressed', String(equipped));
      button.setAttribute('aria-label', skin.name + (equipped ? ', equipada' : ', equipar'));
      const image = element('img', 'html-game-ui__wardrobe-option-image');
      image.src = asset(skin.cardAsset);
      image.alt = skin.name;
      image.draggable = false;
      const name = element('span', 'html-game-ui__wardrobe-option-name', skin.name);
      const status = element('span', 'html-game-ui__wardrobe-option-status', equipped ? 'EQUIPADA' : 'EQUIPAR');
      button.append(image, name, status);
      button.addEventListener('click', () => this.equip(skin.id));
      this.gallery.append(button);
    }
  }

  async equip(skinId) {
    if (this.busy || !this.manager) return;
    this.busy = true;
    this.refresh();
    try {
      const loaded = await loadPlayerSpriteSkin(this.game, skinId);
      if (!loaded) throw new Error('Não foi possível carregar esta skin.');
      const result = this.manager.selectSkin(skinId);
      if (!result.changed && result.reason !== 'already-selected') {
        throw new Error('Não foi possível equipar esta skin.');
      }
      this.game.registry?.set('initialCharacterSkinId', skinId);
      this.game.writeProgress?.({ selectedSkinId: skinId });
      this.game.uiScene?.htmlUI?.refresh?.();
    } catch (error) {
      this.notice.textContent = error?.message || 'Falha ao trocar a skin.';
    } finally {
      this.busy = false;
      this.refresh();
    }
  }

  destroy() {
    this.root?.remove();
    this.root = null;
    this.host = null;
    this.game = null;
  }
}
