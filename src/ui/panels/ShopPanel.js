import { createElement as element } from '../dom.js';

/** Camada visual da loja. Catálogo e regras de compra ficam fora deste módulo. */
export default class ShopPanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.root = element('section', 'html-game-ui__shop');
    this.root.setAttribute('aria-label', 'Loja');

    this.header = element('header', 'html-game-ui__shop-header');
    this.title = element('h1', 'html-game-ui__shop-title', 'LOJA');
    this.balance = element('div', 'html-game-ui__shop-balance');
    this.balanceLabel = element('span', 'html-game-ui__shop-balance-label', 'GOLD');
    this.balanceValue = element('strong', 'html-game-ui__shop-balance-value', '0');
    this.balance.append(this.balanceLabel, this.balanceValue);
    this.header.append(this.title, this.balance);

    this.body = element('main', 'html-game-ui__shop-body');
    this.sectionTitle = element('h2', 'html-game-ui__shop-section-title', 'PRODUTOS');
    this.emptyState = element('p', 'html-game-ui__shop-empty', 'Nenhum produto cadastrado.');
    this.body.append(this.sectionTitle, this.emptyState);

    this.root.append(this.header, this.body);
    this.host.append(this.root);
    this.refresh();
  }

  refresh() {
    if (!this.root) return;
    const gold = Math.max(0, Number(this.game?.itemInventory?.getGold?.()) || 0);
    const value = gold.toLocaleString('pt-BR');
    if (this.balanceValue.textContent !== value) this.balanceValue.textContent = value;
    this.balance.setAttribute('aria-label', 'Saldo: ' + value + ' Gold');
  }

  destroy() {
    this.root?.remove();
    this.root = null;
    this.game = null;
    this.host = null;
  }
}
