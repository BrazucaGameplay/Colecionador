import { ITEM_CATALOG, getItemEffectSummary } from '../../data/items/catalog.js';
import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../../data/characters/CharacterSkinCatalog.js';
import { createElement as element, getAssetUrl as asset } from '../dom.js';

/** Apresentação da loja; compras são validadas pelo domínio do jogo. */
export default class ShopPanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.root = element('section', 'html-game-ui__shop');
    this.root.setAttribute('aria-label', 'Loja');

    this.header = element('header', 'html-game-ui__shop-header');
    this.title = element('h1', 'html-game-ui__shop-title', 'LOJA');
    this.balance = element('div', 'html-game-ui__shop-balance');
    this.balanceCoin = element('span', 'html-game-ui__shop-balance-coin', 'G');
    this.balanceCoin.setAttribute('aria-hidden', 'true');
    this.balanceValue = element('strong', 'html-game-ui__shop-balance-value', '0');
    this.balance.append(this.balanceCoin, this.balanceValue);
    this.header.append(this.title, this.balance);

    this.body = element('main', 'html-game-ui__shop-body');
    this.sectionTitle = element('h2', 'html-game-ui__shop-section-title', 'PRODUTOS');
    this.productList = element('div', 'html-game-ui__shop-products');
    this.skinSectionTitle = element('h2', 'html-game-ui__shop-section-title', 'CARTAS DE SKIN');
    this.skinList = element('div', 'html-game-ui__shop-products');
    this.emptyState = element('p', 'html-game-ui__shop-empty', 'Nenhum produto cadastrado.');
    this.body.append(this.sectionTitle, this.productList, this.skinSectionTitle, this.skinList, this.emptyState);
    this.productNodes = new Map();
    this.skinNodes = new Map();

    this.root.append(this.header, this.body);
    this.host.append(this.root);
    this.buildProducts();
    this.buildSkins();
    this.refresh();
  }

  buildProducts() {
    const products = Object.values(ITEM_CATALOG).filter(item => Number.isSafeInteger(item.shopPrice) && item.shopPrice > 0);
    for (const item of products) {
      const card = element('article', 'html-game-ui__shop-product');
      const icon = element('img', 'html-game-ui__shop-product-art');
      icon.src = asset(item.iconAsset);
      icon.alt = item.name;
      icon.draggable = false;
      const details = element('div', 'html-game-ui__shop-product-details');
      const name = element('h3', 'html-game-ui__shop-product-name', item.name);
      const description = element('p', 'html-game-ui__shop-product-description', item.description);
      const effect = element('p', 'html-game-ui__shop-product-effect', getItemEffectSummary(item));
      const price = element('strong', 'html-game-ui__shop-product-price', item.shopPrice.toLocaleString('pt-BR') + ' GOLD');
      const quantity = element('span', 'html-game-ui__shop-product-owned', 'Possui: 0');
      const action = element('button', 'html-game-ui__shop-product-buy', 'COMPRAR');
      action.type = 'button';
      const status = element('p', 'html-game-ui__shop-product-status');
      status.setAttribute('aria-live', 'polite');
      action.addEventListener('click', async () => {
        action.disabled = true;
        status.textContent = 'Processando...';
        const result = await this.game?.purchaseShopItem?.(item.id, 1);
        if (result?.changed) status.textContent = 'Compra realizada.';
        else if (result?.reason === 'INSUFFICIENT_GOLD' || result?.reason === 'insufficient-gold') status.textContent = 'Gold insuficiente.';
        else status.textContent = 'Não foi possível concluir a compra.';
        this.refresh();
      });
      details.append(name, description, effect, price, quantity, action, status);
      card.append(icon, details);
      this.productList.append(card);
      this.productNodes.set(item.id, { action, quantity });
    }
  }

  buildSkins() {
    const skins = Object.values(CHARACTER_SKINS).filter(skin =>
      Number.isSafeInteger(skin.shopPrice) && skin.shopPrice > 0
    );
    this.skinSectionTitle.hidden = skins.length === 0;
    for (const skin of skins) {
      const card = element('article', 'html-game-ui__shop-product');
      const art = element('img', 'html-game-ui__shop-product-art');
      art.src = asset(skin.cardAsset || skin.portrait);
      art.alt = skin.name;
      art.draggable = false;
      const details = element('div', 'html-game-ui__shop-product-details');
      const name = element('h3', 'html-game-ui__shop-product-name', skin.name);
      const description = element('p', 'html-game-ui__shop-product-description', 'Carta permanente para o Vestiário.');
      const price = element('strong', 'html-game-ui__shop-product-price', skin.shopPrice.toLocaleString('pt-BR') + ' GOLD');
      const quantity = element('span', 'html-game-ui__shop-product-owned', 'Não adquirida');
      const action = element('button', 'html-game-ui__shop-product-buy', 'COMPRAR');
      action.type = 'button';
      const status = element('p', 'html-game-ui__shop-product-status');
      status.setAttribute('aria-live', 'polite');
      action.addEventListener('click', async () => {
        action.disabled = true;
        status.textContent = 'Processando...';
        const result = await this.game?.purchaseShopSkin?.(skin.id);
        if (result?.changed) status.textContent = 'Carta adquirida.';
        else if (result?.reason === 'INSUFFICIENT_GOLD' || result?.reason === 'insufficient-gold') status.textContent = 'Gold insuficiente.';
        else if (result?.reason === 'SKIN_ALREADY_OWNED') status.textContent = 'Carta já adquirida.';
        else status.textContent = 'Não foi possível concluir a compra.';
        this.refresh();
      });
      details.append(name, description, price, quantity, action, status);
      card.append(art, details);
      this.skinList.append(card);
      this.skinNodes.set(skin.id, { action, quantity });
    }
  }

  refresh() {
    if (!this.root) return;
    const gold = Math.max(0, Number(this.game?.itemInventory?.getGold?.()) || 0);
    const value = gold.toLocaleString('pt-BR');
    if (this.balanceValue.textContent !== value) this.balanceValue.textContent = value;
    this.balance.setAttribute('aria-label', 'Saldo: ' + value + ' Gold');
    for (const [itemId, nodes] of this.productNodes) {
      const item = ITEM_CATALOG[itemId];
      const owned = this.game?.itemInventory?.getQuantity?.(itemId) || 0;
      nodes.quantity.textContent = 'Possui: ' + owned;
      nodes.action.disabled = gold < item.shopPrice;
      nodes.action.setAttribute('aria-label', 'Comprar ' + item.name + ' por ' + item.shopPrice + ' Gold');
    }
    const ownedSkins = new Set(this.game?.saveManager?.data?.skinCards || [DEFAULT_CHARACTER_SKIN]);
    for (const [skinId, nodes] of this.skinNodes) {
      const skin = CHARACTER_SKINS[skinId];
      const owned = ownedSkins.has(skinId);
      nodes.quantity.textContent = owned ? 'Adquirida' : 'Não adquirida';
      nodes.action.disabled = owned || gold < skin.shopPrice;
      nodes.action.setAttribute('aria-label', owned
        ? skin.name + ', já adquirida'
        : 'Comprar ' + skin.name + ' por ' + skin.shopPrice + ' Gold');
    }
    this.emptyState.hidden = this.productNodes.size + this.skinNodes.size > 0;
  }

  destroy() {
    this.root?.remove();
    this.productNodes?.clear();
    this.skinNodes?.clear();
    this.root = null;
    this.game = null;
    this.host = null;
  }
}
