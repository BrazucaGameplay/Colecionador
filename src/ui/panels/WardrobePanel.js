import { createElement as element, getAssetUrl as asset } from '../dom.js';
import { DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';
import { loadPlayerSpriteSkin } from '../../rendering/characters/CharacterSpriteAssetLoader.js';

export default class WardrobePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.busy = false;
    this.root = element('section', 'html-game-ui__wardrobe');
    this.root.setAttribute('aria-label', 'Vestiário');

    this.header = element('header', 'html-game-ui__wardrobe-header');
    this.title = element('h1', 'html-game-ui__wardrobe-title', 'VESTIÁRIO');
    this.equippedName = element('span', 'html-game-ui__wardrobe-current');
    this.header.append(this.title, this.equippedName);

    this.gallery = element('div', 'html-game-ui__wardrobe-gallery');
    this.status = element('div', 'html-game-ui__wardrobe-status');
    this.status.setAttribute('role', 'status');
    this.status.setAttribute('aria-live', 'polite');
    this.root.append(this.header, this.gallery, this.status);
    host.append(this.root);
    this.refresh();
  }

  get manager() {
    return this.game?.skinManager;
  }

  refresh() {
    if (!this.root || !this.manager) return;
    const selectedSkinId = this.manager.getSelectedSkin();
    const selectedSkin = this.manager.getCatalog().find(skin => skin.id === selectedSkinId);
    this.equippedName.textContent = selectedSkin ? 'EQUIPADA: ' + selectedSkin.name.toUpperCase() : '';

    const ownedSkinIds = new Set(this.game?.saveManager?.data?.skinCards || [DEFAULT_CHARACTER_SKIN]);
    const ownedCards = this.manager.getCatalog().filter(skin =>
      skin.status === 'ready' && ownedSkinIds.has(skin.id) && Boolean(skin.cardAsset)
    );
    this.gallery.replaceChildren();

    for (const skin of ownedCards) {
      const equipped = skin.id === selectedSkinId;
      const isDefault = skin.id === DEFAULT_CHARACTER_SKIN;
      const card = element('article', 'html-game-ui__wardrobe-card' + (equipped ? ' is-equipped' : ''));
      const image = element('img', 'html-game-ui__wardrobe-option-image');
      image.src = asset(skin.cardAsset);
      image.alt = skin.name;
      image.draggable = false;

      const name = element('h2', 'html-game-ui__wardrobe-card-name', skin.name);
      const state = element('span', 'html-game-ui__wardrobe-card-state', equipped ? 'EQUIPADA' : '');
      let action;
      if (equipped && isDefault) {
        action = element('span', 'html-game-ui__wardrobe-equipped-label', 'EM USO');
        action.setAttribute('aria-label', 'Novato equipado');
      } else {
        action = element('button', 'html-game-ui__wardrobe-action' + (equipped ? ' is-equipped' : ''));
        action.type = 'button';
        action.textContent = equipped ? 'DESEQUIPAR' : 'EQUIPAR';
        action.disabled = this.busy;
        action.setAttribute('aria-label', equipped
          ? 'Desequipar ' + skin.name + ' e voltar para Novato'
          : 'Equipar ' + skin.name);
        action.addEventListener('click', () => this.equip(equipped ? DEFAULT_CHARACTER_SKIN : skin.id));
      }

      card.append(image, name, state, action);
      this.gallery.append(card);
    }
  }

  async equip(skinId) {
    if (this.busy || !this.manager) return;
    const ownedSkinIds = new Set(this.game?.saveManager?.data?.skinCards || [DEFAULT_CHARACTER_SKIN]);
    if (!ownedSkinIds.has(skinId)) return;

    this.busy = true;
    this.status.textContent = '';
    this.refresh();
    try {
      if (skinId !== DEFAULT_CHARACTER_SKIN) {
        const loaded = await loadPlayerSpriteSkin(this.game, skinId);
        if (!loaded) throw new Error('load-failed');
      }
      const result = this.manager.selectSkin(skinId);
      if (!result.changed && result.reason !== 'already-selected') throw new Error('select-failed');
      this.game.registry?.set('initialCharacterSkinId', skinId);
      this.game.writeProgress?.({ selectedSkinId: skinId });
      this.game.uiScene?.htmlUI?.refresh?.();
    } catch {
      this.status.textContent = 'NÃO FOI POSSÍVEL ALTERAR A SKIN';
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
