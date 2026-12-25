import { getWaifuDefinition } from '../../data/waifus/catalog.js';
import CardGallery from '../cards/CardGallery.js';
import { createElement as element, getAssetUrl as asset } from '../dom.js';
import { ITEM_CATALOG } from '../../data/items/catalog.js';

export default class DemonAltarPanel {
  constructor(altarSystem, host, onClose) {
    this.altarSystem = altarSystem;
    this.host = host;
    this.selectedIds = new Set();
    this.pending = false;
    this.onClose = onClose;
    this.root = element('section', 'html-game-ui__demon-altar');
    this.header = element('header', 'html-game-ui__demon-altar-header');
    this.title = element('h2', 'html-game-ui__demon-altar-title', 'ALTAR DEMONÍACO');
    this.balance = element('div', 'html-game-ui__demon-altar-balance');
    this.balanceIcon = element('img', 'html-game-ui__demon-altar-coin-icon');
    this.balanceIcon.src = asset(ITEM_CATALOG['demon-coin'].iconAsset);
    this.balanceIcon.alt = '';
    this.balanceIcon.draggable = false;
    this.balanceValue = element('strong', 'html-game-ui__demon-altar-balance-value', '0');
    this.balance.append(this.balanceIcon, this.balanceValue);
    this.balance.setAttribute('aria-label', 'Saldo de Moedas Demoníacas');
    this.exit = element('button', 'html-game-ui__demon-altar-exit', '×');
    this.exit.type = 'button';
    this.exit.setAttribute('aria-label', 'Sair do Altar Demoníaco');
    this.exit.addEventListener('click', () => this.onClose?.());
    this.header.append(this.title, this.balance, this.exit);
    this.instructions = element('p', 'html-game-ui__demon-altar-instructions', 'ESCOLHA AS CARTAS PARA SACRIFICAR');
    this.selectionCount = element('p', 'html-game-ui__demon-altar-selection-count', '0 CARTAS SELECIONADAS');
    this.galleryHost = element('div', 'html-game-ui__demon-altar-gallery');
    this.footer = element('footer', 'html-game-ui__demon-altar-footer');
    this.rewardBlock = element('div', 'html-game-ui__demon-altar-reward');
    this.rewardLabel = element('span', 'html-game-ui__demon-altar-reward-label', 'MOEDAS A RECEBER');
    this.rewardValue = element('strong', 'html-game-ui__demon-altar-reward-value');
    this.rewardIcon = element('img', 'html-game-ui__demon-altar-coin-icon html-game-ui__demon-altar-coin-icon--reward');
    this.rewardIcon.src = asset(ITEM_CATALOG['demon-coin'].iconAsset);
    this.rewardIcon.alt = '';
    this.rewardIcon.draggable = false;
    this.rewardNumber = element('span', 'html-game-ui__demon-altar-reward-number', '0');
    this.rewardValue.append(this.rewardIcon, this.rewardNumber);
    this.rewardBlock.append(this.rewardLabel, this.rewardValue);
    this.confirm = element('button', 'html-game-ui__demon-altar-confirm', 'REALIZAR SACRIFÍCIO');
    this.confirm.type = 'button';
    this.confirm.addEventListener('click', () => this.confirmSacrifice());
    this.footer.append(this.rewardBlock, this.confirm);
    this.root.append(this.header, this.instructions, this.selectionCount, this.galleryHost, this.footer);
    host.append(this.root);
    this.render();
  }

  getCollectionStacks() {
    const collection = this.altarSystem?.getAvailableCards?.() || [];
    const stacks = new Map();
    for (const acquisition of collection) {
      if (!acquisition?.instanceId || !acquisition?.waifuId) continue;
      const definition = getWaifuDefinition(acquisition.waifuId);
      if (!definition?.cardAsset) continue;
      const quality = acquisition.quality || 'D';
      const intimacyLevel = acquisition.intimacy?.level || 1;
      const key = JSON.stringify([acquisition.waifuId, quality, intimacyLevel]);
      const stack = stacks.get(key) || {
        ...definition,
        waifuId: acquisition.waifuId,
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
    const balance = this.altarSystem?.getBalance?.() || 0;
    this.balanceValue.textContent = balance.toLocaleString('pt-BR');
    this.balance.setAttribute('aria-label', 'Saldo de Moedas Demoníacas: ' + this.balanceValue.textContent);
    const count = this.selectedIds.size;
    this.selectionCount.textContent = count + (count === 1 ? ' carta selecionada' : ' cartas selecionadas');
    const rewards = new Map();
    for (const stack of stacks) {
      const value = this.altarSystem?.getRewardForCard?.(stack) || 0;
      for (const id of stack.instanceIds) rewards.set(id, value);
    }
    let total = 0;
    for (const id of this.selectedIds) total += rewards.get(id) || 0;
    this.rewardNumber.textContent = total.toLocaleString('pt-BR');
    this.rewardValue.setAttribute('aria-label', total.toLocaleString('pt-BR') + (total === 1 ? ' moeda demoníaca' : ' moedas demoníacas'));
    this.confirm.textContent = this.pending ? 'PROCESSANDO...' : 'REALIZAR SACRIFÍCIO';
    this.confirm.disabled = this.pending || count === 0;
  }

  render() {
    if (!this.root) return;
    this.gallery?.destroy();
    const stacks = this.getCollectionStacks();
    this.gallery = new CardGallery(this.galleryHost, {
      entries: stacks,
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
    this.gallerySignature = JSON.stringify(stacks.map(stack => [
      stack.id,
      stack.instanceIds.map(id => String(id))
    ]));
    this.refreshSummary();
  }

  async confirmSacrifice() {
    if (this.pending || !this.selectedIds.size) return;
    const instanceIds = [...this.selectedIds];
    this.pending = true;
    this.exit.disabled = true;
    this.galleryHost.setAttribute('aria-busy', 'true');
    this.galleryHost.style.pointerEvents = 'none';
    this.refreshSummary();
    try {
      try {
        await this.gallery?.burnSelectedCards(instanceIds);
      } catch (error) {
        // A camada visual é opcional: uma falha de animação não cancela o sacrifício.
        console.warn('A animação do Altar Demoníaco falhou; continuando a transação.', error);
      }
      if (!this.root) return;

      let result;
      try {
        result = await this.altarSystem?.sacrifice?.(instanceIds);
      } catch (error) {
        console.warn('Falha inesperada ao confirmar o sacrifício.', error);
        result = { changed: false, reason: 'processing-failed' };
      }

      if (result?.changed) {
        this.selectedIds.clear();
        this.instructions.textContent = result.consumedCount + ' cartas convertidas em ' +
          result.reward + ' Moedas Demoníacas.';
      } else {
        const messages = {
          'save-failed': 'Falha ao salvar. As cartas e o saldo foram restaurados.',
          'save-corrupted': 'O save está corrompido. O altar não pode gravar até a recuperação do save.',
          'save-incompatible': 'O save usa um formato incompatível. A gravação foi bloqueada para proteger o progresso.',
          'rollback-failed': 'Falha ao restaurar a operação. Recarregue o jogo antes de tentar novamente.',
          'quantity-overflow': 'O saldo atingiria o limite permitido. Nenhuma carta foi removida.',
          'save-unavailable': 'O sistema de salvamento não está disponível.',
          'unavailable': 'O altar não está disponível neste momento.',
          'pending': 'Já existe um sacrifício em processamento.',
          'invalid-selection': 'Seleção inválida. Escolha somente cartas livres da Jaula.',
          'CARD_UNAVAILABLE': 'Uma das cartas não está mais disponível na Jaula.',
          'command-unavailable': 'O serviço de sacrifício não está disponível. Nenhuma carta foi consumida.',
          'not-owned': 'Uma das cartas não está mais disponível na Jaula.',
          'collection-changed': 'A coleção mudou durante a confirmação. Revise a seleção e tente novamente.'
        };
        this.instructions.textContent = messages[result?.reason] ||
          'Não foi possível concluir. Nenhuma carta foi consumida; revise a seleção e tente novamente.';
      }
    } finally {
      this.pending = false;
      if (this.root) {
        this.galleryHost.removeAttribute('aria-busy');
        this.galleryHost.style.pointerEvents = '';
        this.exit.disabled = false;
        this.render();
      }
    }
  }

  getCollectionSignature() {
    return JSON.stringify(this.getCollectionStacks().map(stack => [
      stack.id,
      stack.instanceIds.map(id => String(id))
    ]));
  }

  refresh() {
    if (!this.root) return;
    // A HUD chama refresh periodicamente. Preservar a galeria evita cancelar
    // a animação de queima e mantém a posição de rolagem durante o painel aberto.
    if (!this.pending && this.getCollectionSignature() !== this.gallerySignature) {
      this.render();
      return;
    }
    this.refreshSummary();
  }

  destroy() {
    this.gallery?.destroy();
    this.gallery = null;
    this.root?.remove();
    this.root = null;
    this.host = null;
    this.onClose = null;
    this.altarSystem = null;
    this.selectedIds.clear();
  }
}
