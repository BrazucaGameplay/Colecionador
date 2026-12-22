import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import { getDemonCoinValue } from '../../systems/progression/StatueOfferingProgress.js';
import CardGallery from '../cards/CardGallery.js';
import { createElement as element } from '../dom.js';

export default class DemonAltarPanel {
  constructor(game, host, onClose) {
    this.game = game;
    this.host = host;
    this.selectedIds = new Set();
    this.pending = false;
    this.onClose = onClose;
    this.root = element('section', 'html-game-ui__demon-altar');
    this.header = element('header', 'html-game-ui__demon-altar-header');
    this.title = element('h2', 'html-game-ui__demon-altar-title', 'ALTAR DEMONÍACO');
    this.balance = element('div', 'html-game-ui__demon-altar-balance');
    this.balanceLabel = element('span', 'html-game-ui__demon-altar-balance-label', 'SALDO');
    this.balanceValue = element('strong', 'html-game-ui__demon-altar-balance-value', '0');
    this.balance.append(this.balanceLabel, this.balanceValue);
    this.exit = element('button', 'html-game-ui__demon-altar-exit', '×');
    this.exit.type = 'button';
    this.exit.setAttribute('aria-label', 'Sair do Altar Demoníaco');
    this.exit.addEventListener('click', () => this.onClose?.());
    this.header.append(this.title, this.balance, this.exit);
    this.instructions = element('p', 'html-game-ui__demon-altar-instructions', 'Selecione as pilhas. Cada toque adiciona uma carta da pilha.');
    this.selectionCount = element('p', 'html-game-ui__demon-altar-selection-count', '0 cartas selecionadas');
    this.galleryHost = element('div', 'html-game-ui__demon-altar-gallery');
    this.footer = element('footer', 'html-game-ui__demon-altar-footer');
    this.rewardBlock = element('div', 'html-game-ui__demon-altar-reward');
    this.rewardLabel = element('span', 'html-game-ui__demon-altar-reward-label', 'RECOMPENSA TOTAL');
    this.rewardValue = element('strong', 'html-game-ui__demon-altar-reward-value', '0 moedas');
    this.rewardBlock.append(this.rewardLabel, this.rewardValue);
    this.confirm = element('button', 'html-game-ui__demon-altar-confirm', 'CONFIRMAR SACRIFÍCIO');
    this.confirm.type = 'button';
    this.confirm.addEventListener('click', () => this.confirmSacrifice());
    this.footer.append(this.rewardBlock, this.confirm);
    this.root.append(this.header, this.instructions, this.selectionCount, this.galleryHost, this.footer);
    host.append(this.root);
    this.render();
  }

  getCollectionStacks() {
    const collection = this.game?.waifuHouse?.getAvailableCards?.() ||
      (Array.isArray(this.game?.waifuCollection) ? this.game.waifuCollection : []);
    const stacks = new Map();
    for (const acquisition of collection) {
      if (!acquisition?.instanceId || !acquisition?.waifuId) continue;
      const definition = getWaifuDefinition(acquisition.waifuId);
      if (!definition?.cardAsset) continue;
      const quality = acquisition.quality || 'D';
      const intimacyLevel = this.game?.waifuIntimacy?.getProgress(acquisition.instanceId)?.level || 1;
      const key = JSON.stringify([acquisition.waifuId, quality, intimacyLevel]);
      const stack = stacks.get(key) || {
        ...definition,
        id: key,
        instanceIds: [],
        category: 'waifu',
        quantity: 0,
        quality,
        intimacyLevel,
        name: definition.name
      };
      stack.instanceIds.push(acquisition.instanceId);
      stack.quantity += 1;
      stacks.set(key, stack);
    }
    return [...stacks.values()];
  }

  refreshSummary() {
    const stacks = this.getCollectionStacks();
    const available = new Set(stacks.flatMap(stack => stack.instanceIds));
    for (const id of this.selectedIds) if (!available.has(id)) this.selectedIds.delete(id);
    const balance = this.game?.itemInventory?.getQuantity?.('demon-coin') || 0;
    this.balanceValue.textContent = balance.toLocaleString('pt-BR');
    this.balance.setAttribute('aria-label', 'Saldo de Moedas Demoníacas: ' + this.balanceValue.textContent);
    const count = this.selectedIds.size;
    this.selectionCount.textContent = count + (count === 1 ? ' carta selecionada' : ' cartas selecionadas');
    const rewards = new Map();
    for (const stack of stacks) {
      const value = getDemonCoinValue({ rarity: stack.rarity, quality: stack.quality });
      for (const id of stack.instanceIds) rewards.set(id, value);
    }
    let total = 0;
    for (const id of this.selectedIds) total += rewards.get(id) || 0;
    this.rewardValue.textContent = total.toLocaleString('pt-BR') + (total === 1 ? ' moeda' : ' moedas');
    this.confirm.textContent = this.pending ? 'PROCESSANDO...' : 'CONFIRMAR SACRIFÍCIO';
    this.confirm.disabled = this.pending || count === 0;
  }

  render() {
    if (!this.root) return;
    this.gallery?.destroy();
    this.gallery = new CardGallery(this.galleryHost, {
      entries: this.getCollectionStacks(),
      category: 'waifus',
      layout: { minColumnWidth: 76, maxColumns: 3, gap: 12 },
      waifuPresentation: 'collection',
      selectionMode: true,
      selectedIds: [...this.selectedIds],
      selectionLimit: Number.MAX_SAFE_INTEGER,
      onSelectionChange: ids => {
        this.selectedIds = new Set(ids);
        this.refreshSummary();
      }
    });
    this.refreshSummary();
  }

  confirmSacrifice() {
    if (this.pending || !this.selectedIds.size) return;
    this.pending = true;
    this.refreshSummary();
    let result;
    try {
      result = this.game?.sacrificeCardsAtDemonAltar?.([...this.selectedIds]);
    } catch (error) {
      console.warn('Falha inesperada ao confirmar o sacrifício.', error);
      result = { changed: false, reason: 'processing-failed' };
    } finally {
      this.pending = false;
    }
    if (result?.changed) {
      this.selectedIds.clear();
      this.instructions.textContent = result.consumedCount + ' cartas convertidas em ' +
        result.reward + ' Moedas Demoníacas.';
    } else {
      this.instructions.textContent = result?.reason === 'save-failed'
        ? 'Falha ao salvar. As cartas e o saldo foram restaurados.'
        : result?.reason === 'processing-failed' || !result
          ? 'Não foi possível concluir. As cartas e o saldo foram preservados.'
          : 'A coleção mudou. Confira as pilhas e tente novamente.';
    }
    this.render();
  }

  refresh() { this.render(); }

  destroy() {
    this.gallery?.destroy();
    this.gallery = null;
    this.root?.remove();
    this.root = null;
    this.host = null;
    this.onClose = null;
    this.game = null;
    this.selectedIds.clear();
  }
}
