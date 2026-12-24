import {
  CHARACTER_SKINS,
  DEFAULT_CHARACTER_SKIN,
  REQUIRED_SKIN_ANIMATIONS
} from '../../data/characters/CharacterSkinCatalog.js';

export default class SkinManager {
  constructor({
    selectedSkin = DEFAULT_CHARACTER_SKIN,
    onChange = () => {},
    assetValidator = () => false,
    catalog = CHARACTER_SKINS,
    onLoadSkin = async () => false
  } = {}) {
    this.onChange = onChange;
    this.assetValidator = assetValidator;
    this.catalog = catalog;
    this.onLoadSkin = onLoadSkin;
    this.loadingSkins = new Map();
    this.selectedSkin = this.isSelectable(selectedSkin) ? selectedSkin : DEFAULT_CHARACTER_SKIN;
  }

  isSelectable(id) {
    const skin = this.catalog[id];
    return Boolean(
      skin?.selectable &&
      skin.status === 'ready' &&
      REQUIRED_SKIN_ANIMATIONS.every(key => Boolean(skin.animations?.[key])) &&
      this.assetValidator(id)
    );
  }

  getSelectedSkin() { return this.selectedSkin; }
  getSelectedDefinition() { return this.catalog[this.selectedSkin]; }

  getCatalog() {
    return Object.values(this.catalog).map(skin => ({
      id: skin.id,
      name: skin.name,
      status: skin.status,
      selectable: this.isSelectable(skin.id),
      selected: skin.id === this.selectedSkin,
      portrait: skin.portrait,
      cardAsset: skin.cardAsset || skin.portrait,
      shopPrice: skin.shopPrice || null,
      portraitKey: skin.portraitKey
    }));
  }

  selectSkin(id) {
    const definition = this.catalog[id];
    if (!definition?.selectable || definition.status !== 'ready') return { changed: false, selectedSkin: this.selectedSkin, reason: 'skin-not-ready' };
    try {
      if (!this.assetValidator(id)) {
        if (!this.loadingSkins.has(id)) {
          const loading = Promise.resolve(this.onLoadSkin(id)).catch(error => {
            console.error('[SkinManager] Falha ao carregar skin sob demanda:', id, error);
            return false;
          }).finally(() => this.loadingSkins.delete(id));
          this.loadingSkins.set(id, loading);
        }
        return { changed: false, selectedSkin: this.selectedSkin, reason: 'skin-loading' };
      }
    } catch (error) {
      return { changed: false, selectedSkin: this.selectedSkin, reason: 'skin-validation-error', error };
    }
    if (id === this.selectedSkin) {
      return { changed: false, selectedSkin: this.selectedSkin, reason: 'already-selected' };
    }
    const previousSkin = this.selectedSkin;
    this.selectedSkin = id;
    let result;
    try {
      result = this.onChange({ previousSkin, selectedSkin: id });
    } catch (error) {
      this.selectedSkin = previousSkin;
      return { changed: false, selectedSkin: previousSkin, reason: 'renderer-error', error };
    }
    if (result?.changed === false) {
      this.selectedSkin = previousSkin;
      return { changed: false, selectedSkin: previousSkin, reason: result.reason || 'renderer-rejected' };
    }
    return { changed: true, previousSkin, selectedSkin: id };
  }

  destroy() {
    this.onChange = () => {};
    this.assetValidator = () => false;
    this.onLoadSkin = async () => false;
    this.loadingSkins.clear();
  }
}
