import test from 'node:test';
import assert from 'node:assert/strict';
import { readHtmlGameUICss } from './helpers/html-game-ui-source.js';
import HtmlGameUI from '../src/ui/HtmlGameUI.js';
import TouchInputController from '../src/systems/input/TouchInputController.js';
import { installFakeDom, findByClass } from './helpers/fake-dom.js';

class NativePointerTarget {
  constructor() { this.listeners = new Map(); this.captured = new Set(); this.rect = { left: 0, top: 0, width: 960, height: 540 }; }
  addEventListener(name, callback, capture) { this.listeners.set(name, { callback, capture }); }
  removeEventListener(name, callback, capture) { const e = this.listeners.get(name); if (e?.callback === callback && e.capture === capture) this.listeners.delete(name); }
  getBoundingClientRect() { return this.rect; }
  setPointerCapture(id) { this.captured.add(id); }
  hasPointerCapture(id) { return this.captured.has(id); }
  releasePointerCapture(id) { this.captured.delete(id); }
  emit(name, p) { this.listeners.get(name)?.callback({ pointerId: p.id, clientX: p.x, clientY: p.y, target: p.target, preventDefault() {} }); }
}


test('hit-testing da HUD mantém controles nas áreas reservadas sem bloquear o mundo', () => {
  const dom = installFakeDom();
  try {
    const game = { skinManager: { getSelectedDefinition: () => ({
      portrait: 'assets/characters/sprites/skin_01/perfilSkin1.webp'
    }) } };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);
    ui.root.getBoundingClientRect = () => ({ left: 0, top: 0, width: 960, height: 540 });
    ui.portraitButton.getBoundingClientRect = () => ({ left: 8, top: 8, width: 68, height: 90 });
    ui.autoAttackStatus.getBoundingClientRect = () => ({ left: 10, top: 442, width: 68, height: 68 });
    ui.skillButtons[0].container.getBoundingClientRect = () => ({ left: 86, top: 424, width: 48, height: 48 });
    ui.skillButtons[1].container.getBoundingClientRect = () => ({ left: 142, top: 424, width: 48, height: 48 });
    ui.skillButtons[2].container.getBoundingClientRect = () => ({ left: 142, top: 480, width: 48, height: 48 });
    ui.potionSlots[0].container.getBoundingClientRect = () => ({ left: 19, top: 306, width: 44, height: 44 });
    ui.potionSlots[1].container.getBoundingClientRect = () => ({ left: 19, top: 358, width: 44, height: 44 });
    assert.equal(ui.autoAttackStatus.parentElement, ui.combatCluster, 'ataque pertence ao grupo de combate');
    assert.equal(ui.skillColumn.parentElement, ui.combatCluster, 'habilidades pertencem ao mesmo grupo do ataque');
    assert.equal(ui.potionRow.parentElement, ui.combatControls, 'poções permanecem em grupo independente');
    assert.equal(ui.isUiPointer(480, 270), false, 'o centro do mundo permanece interativo');
    assert.equal(ui.isUiPointer(44, 470), true, 'o ataque inferior esquerdo é reconhecido');
    assert.equal(ui.isUiPointer(110, 445), true, 'as habilidades ao lado do ataque são reconhecidas');
    assert.equal(ui.isUiPointer(44, 325), true, 'os espaços de poção acima do grupo são reconhecidos');
    assert.equal(ui.isUiPointer(44, 45), true, 'o retrato do perfil no topo esquerdo é reconhecido');
    assert.equal(ui.isUiPointer(920, 500), false, 'o lado direito permanece livre de controles');
    ui.destroy();
  } finally {
    dom.restore();
  }
});

test('retrato HUD é clicável, atualiza fallback e bloqueia apenas sua região', () => {
  const dom = installFakeDom();
  try {
    let opened = 0;
    const game = {
      skinManager: { getSelectedDefinition: () => ({
        portrait: 'assets/characters/sprites/skin_01/perfilSkin1.webp'
      }) }
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene, { openProfile: () => opened++ });

    assert.equal(ui.portraitButton.hidden, false);
    assert.ok(ui.portraitImage.src.endsWith('/assets/characters/sprites/skin_01/perfilSkin1.webp'));
    ui.portraitImage.dispatch('error');
    assert.equal(ui.portraitFallback.hidden, false);
    ui.portraitImage.dispatch('load');
    assert.equal(ui.portraitFallback.hidden, true);

    ui.root.getBoundingClientRect = () => ({ left: 0, top: 0, width: 960, height: 540 });
    ui.portraitButton.getBoundingClientRect = () => ({ left: 8, top: 8, width: 68, height: 90 });
    ui.autoAttackStatus.getBoundingClientRect = () => ({ left: 10, top: 442, width: 68, height: 68 });
    assert.equal(ui.isUiPointer(44, 488), true, 'a área de ataque inferior esquerda é bloqueada para o mundo');
    assert.equal(ui.isUiPointer(480, 488), false, 'o centro inferior permanece livre');
    assert.equal(ui.isUiPointer(900, 488), false, 'o lado direito permanece livre');
    ui.portraitButton.click();
    assert.equal(opened, 1);
    ui.destroy();
    assert.equal(dom.root.children.length, 0);
  } finally {
    dom.restore();
  }
});

test('perfil usa os controles globais e navega lateralmente por personagem, status e skills', () => {
  const dom = installFakeDom();
  try {
    const game = { skinManager: { getSelectedDefinition: () => ({ portrait: '' }) } };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('profile');
    const panel = ui.activePanel;
    assert.equal(findByClass(panel.node, 'html-game-ui__panel-back'), null, 'nenhuma aba do Perfil exibe botão voltar');
    assert.equal(findByClass(panel.node, 'html-game-ui__close'), null, 'o perfil não deve exibir botão X/sair');
    assert.equal(findByClass(panel.node, 'html-game-ui__profile-controls'), null);
    const swipeHints = findByClass(panel.node, 'html-game-ui__swipe-hints');
    assert.ok(swipeHints, 'o perfil deve indicar o gesto apenas com setas');
    assert.equal(swipeHints.children.length, 2, 'as duas setas indicam avançar e voltar');
    assert.equal(panel.page, 0);

    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 300, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 220, clientY: 220 });
    assert.equal(panel.page, 1, 'arrastar para a esquerda deve abrir Status');
    assert.ok(panel.statsPage.className.includes('is-entering-from-right'));

    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 300, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 210, clientY: 220 });
    assert.equal(panel.page, 2, 'arrastar novamente para a esquerda deve abrir Skills');

    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 200, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 300, clientY: 220 });
    assert.equal(panel.page, 1, 'arrastar para a direita deve voltar de Skills para Status');
    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 200, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 300, clientY: 220 });
    assert.equal(panel.page, 0, 'arrastar novamente para a direita deve retornar à página Personagem');
    assert.equal(findByClass(panel.node, 'html-game-ui__panel-back'), null, 'o Perfil permanece sem botão voltar após navegar pelas abas');
    ui.destroy();
  } finally {
    dom.restore();
  }
});

test('menu abre painéis informativos e o toque fora ou o X fecha o overlay', () => {
  const dom = installFakeDom();
  try {
    const performanceMonitor = { enabled: false, setEnabled(value) { this.enabled = value; } };
    const game = {
      skinManager: { getSelectedDefinition: () => ({ portrait: '' }) },
      performanceMonitor
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);

    ui.openPanel('menu');
    assert.equal(ui.isUiPointer(20, 20), true);
    assert.ok(ui.activePanel.node.className.includes('html-game-ui__panel--menu'), 'o menu deve ter layout responsivo próprio');
    assert.ok(
      findByClass(ui.activePanel.node, 'html-game-ui__panel-art').src.endsWith('/assets/ui/panels/painel_3x2_600x400.webp'),
      'o menu deve usar a nova moldura raster 3:2'
    );
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__panel-back'), null, 'o menu principal não exibe botão Voltar');
    const menu = findByClass(ui.activePanel.node, 'html-game-ui__menu-grid');
    assert.ok(menu);
    const fps = findByClass(ui.activePanel.node, 'html-game-ui__fps-button');
    assert.ok(fps, 'o controle FPS continua disponível');
    assert.equal(fps.children.length, 1, 'o FPS deve usar uma cápsula compacta, sem a placa larga que colidia com voltar');
    fps.click();
    assert.equal(performanceMonitor.enabled, true);
    assert.equal(fps.getAttribute('aria-pressed'), 'true');
    assert.equal(fps.children[0].textContent, 'FPS ON');
    fps.click();
    assert.equal(performanceMonitor.enabled, false);
    assert.equal(fps.getAttribute('aria-pressed'), 'false');
    menu.children[0].click();
    assert.equal(ui.activePanel.key, 'bestiary');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__info-title'), null, 'o título BESTIÁRIO não deve aparecer');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__card-tabs'), null, 'as caixas de categoria superiores devem ser removidas');
    assert.ok(ui.activePanel.node.className.includes('html-game-ui__panel--bestiary'));
    assert.ok(findByClass(ui.activePanel.node, 'html-game-ui__panel-art').src.endsWith('/assets/ui/panels/Painel_1440x2160.webp'));

    const globalBack = findByClass(ui.activePanel.node, 'html-game-ui__panel-back');
    const globalClose = findByClass(ui.activePanel.node, 'html-game-ui__close');
    assert.ok(globalBack, 'o Bestiário mantém sua navegação interna');
    assert.ok(globalClose, 'o X global deve ficar no canto superior direito');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__card-category-arrow'), null);
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__profile-controls'), null);

    const monstersCategory = findByClass(ui.activePanel.node, 'html-game-ui__bestiary-monsters');
    assert.ok(monstersCategory, 'o Bestiário apresenta a categoria de monstros');
    monstersCategory.click();
    assert.equal(ui.activePanel.cardGallery.category, 'monsters');
    assert.equal(ui.activePanel.cardGallery.container.className, 'html-game-ui__card-gallery-host');
    assert.ok(findByClass(ui.activePanel.cardGallery.container, 'html-game-ui__card-gallery'));
    assert.equal(globalBack.getAttribute('aria-label'), 'Voltar às categorias');
    globalBack.click();
    assert.equal(ui.activePanel.cardGallery, null, 'voltar retorna à seleção de categorias');

    const bossesCategory = findByClass(ui.activePanel.node, 'html-game-ui__bestiary-bosses');
    assert.ok(bossesCategory);
    bossesCategory.click();
    assert.equal(ui.activePanel.cardGallery.category, 'bosses');
    const bossCard = findByClass(ui.activePanel.node, 'html-game-ui__card-tile');
    assert.ok(bossCard, 'o catálogo apresenta a carta do boss');
    assert.equal(bossCard.getAttribute('aria-label'), 'Carta de Sentinela Caído');
    globalBack.click();

    const monstersAgain = findByClass(ui.activePanel.node, 'html-game-ui__bestiary-monsters');
    monstersAgain.click();
    assert.equal(ui.activePanel.cardGallery.category, 'monsters');

    const cardTile = findByClass(ui.activePanel.node, 'html-game-ui__card-tile');
    assert.ok(cardTile, 'a carta registrada deve aparecer na grade');
    cardTile.click();
    const flipCard = findByClass(ui.activePanel.node, 'html-game-ui__card-flip');
    assert.ok(flipCard, 'clicar na carta deve abrir a mesma carta com frente e verso');
    assert.equal(flipCard.getAttribute('aria-pressed'), 'false');
    flipCard.click();
    assert.ok(flipCard.className.includes('is-flipped'), 'a carta deve girar para mostrar o verso');
    assert.equal(flipCard.getAttribute('aria-pressed'), 'true');
    assert.ok(findByClass(flipCard, 'html-game-ui__card-description'), 'o verso enciclopédico exibe a descrição da criatura');
    assert.equal(findByClass(flipCard, 'html-game-ui__card-stats'), null, 'a enciclopédia não expõe os números internos de combate');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__card-navigation'), null, 'o botão interno antigo deve ser removido');
    globalBack.click();
    assert.equal(ui.activePanel.cardGallery.page, 'gallery');
    assert.ok(findByClass(ui.activePanel.node, 'html-game-ui__card-grid'), 'o botão global deve restaurar a grade no mesmo painel');

    const shade = dom.root.querySelector('.html-game-ui__shade');
    shade.dispatch('pointerdown', { target: shade });
    assert.equal(ui.activePanel, null);
    assert.equal(ui.isUiPointer(20, 20), false);

    ui.openPanel('menu');
    const menuGrid = findByClass(ui.activePanel.node, 'html-game-ui__menu-grid');
    assert.equal(menuGrid.children.length, 1, 'o menu mantém somente Ilhas');
    assert.equal([...menuGrid.children].some(button => button.textContent.includes('Bestiário')), false,
      'o Bestiário é acessado pela estrutura na Base');
    assert.equal([...menuGrid.children].some(button => button.textContent.includes('Jaula')), false,
      'a Jaula é acessada pela estrutura central na Base');
    assert.equal([...menuGrid.children].some(button => button.textContent.includes('Casa')), false,
      'a Casa é acessada pela estrutura no mundo, não pelo menu');
    assert.equal([...menuGrid.children].some(button => button.textContent.includes('Inventário')), false,
      'o inventário não deve ter atalho no menu');

    ui.openPanel('menu');
    findByClass(ui.activePanel.node, 'html-game-ui__close').click();
    assert.equal(ui.activePanel, null, 'o X do menu fecha o painel');

    ui.openPanel('inventory');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__panel-back'), null);
    assert.ok(findByClass(ui.activePanel.node, 'html-game-ui__close'));
    findByClass(ui.activePanel.node, 'html-game-ui__close').click();
    assert.equal(ui.activePanel, null);
    ui.destroy();
  } finally {
    dom.restore();
  }
});


test('transição de painel cancela ponteiros antigos e libera o zoom ao fechar', () => {
  const dom = installFakeDom();
  try {
    const input = new NativePointerTarget();
    const camera = { zoom: 0.4, scrollX: 0, scrollY: 0, stopFollow() {}, setZoom(value) { this.zoom = value; }, getWorldPoint(x, y) { return { x: this.scrollX + x / this.zoom, y: this.scrollY + y / this.zoom }; } };
    let ui;
    const touchInput = new TouchInputController({ scale: { width: 960, height: 540 }, inputElement: input }, {
      camera, getMinZoom: () => 0.2, maxZoom: 0.6,
      isUiPointer: (x, y) => ui?.isUiPointer(x, y) || false
    });
    const game = { skinManager: { getSelectedDefinition: () => ({ portrait: '' }) } };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const visibility = [];
    ui = new HtmlGameUI(scene, { onPanelVisibilityChange: visible => { visibility.push(visible); touchInput.setInputBlocked(visible); } });
    input.emit('pointerdown', { id: 1, x: 100, y: 100 });
    assert.equal(touchInput.pointers.size, 1);
    ui.openPanel('menu');
    assert.equal(touchInput.pointers.size, 0, 'abrir overlay descarta o gesto iniciado no mundo');
    input.emit('pointerdown', { id: 2, x: 150, y: 100 });
    assert.equal(touchInput.pointers.size, 0, 'toques sobre o overlay não entram no controlador do mundo');
    ui.openPanel('bestiary');
    assert.equal(touchInput.pointers.size, 0, 'troca de painel também limpa ponteiros');
    input.emit('pointerup', { id: 1, x: 100, y: 100 });
    ui.closePanel();
    assert.equal(ui.isUiPointer(100, 100), false, 'fechar o overlay devolve a área ao mundo');
    assert.deepEqual(visibility, [true, true, false], 'cada substituição de painel notifica o limite de interação');
    input.emit('pointerdown', { id: 1, x: 100, y: 100 });
    input.emit('pointerdown', { id: 2, x: 200, y: 100 });
    input.emit('pointermove', { id: 2, x: 250, y: 100 });
    assert.equal(camera.zoom, 0.6, 'pinça volta a funcionar após fechar o overlay');
    ui.destroy(); touchInput.destroy();
  } finally { dom.restore(); }
});


test('fluxo real Perfil → Equipamento → EQUIPAR → seleção → retorno libera o zoom', () => {
  const dom = installFakeDom();
  try {
    const input = new NativePointerTarget();
    const camera = {
      zoom: 0.4, scrollX: 0, scrollY: 0,
      stopFollow() {}, setZoom(value) { this.zoom = value; },
      getWorldPoint(x, y) { return { x: this.scrollX + x / this.zoom, y: this.scrollY + y / this.zoom }; }
    };
    let ui;
    const touchInput = new TouchInputController({ scale: { width: 960, height: 540 }, inputElement: input }, {
      camera, getMinZoom: () => 0.2, maxZoom: 0.6,
      isUiPointer: (x, y) => ui?.isUiPointer(x, y) || false
    });
    const game = {
      skinManager: { getSelectedDefinition: () => ({ portrait: '' }), getSelectedSkin: () => 'skin_01' },
      waifuEquipment: {
        getEquippedSlots: () => [null, null, null],
        getEquipped: () => [],
        getCollection: () => []
      },
      persistProgress() {}
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    ui = new HtmlGameUI(scene, { onPanelVisibilityChange: visible => touchInput.setInputBlocked(visible) });

    ui.openPanel('profile', { page: 2 });
    findByClass(ui.activePanel.node, 'html-game-ui__waifu-equip-equip').click();
    assert.equal(ui.activePanel.key, 'waifus');
    assert.equal(ui.activePanel.waifuSlot, 0);
    assert.equal(ui.isUiPointer(480, 270), true);

    findByClass(ui.activePanel.node, 'html-game-ui__panel-back').click();
    assert.equal(ui.activePanel.key, 'profile');
    assert.equal(ui.activePanel.page, 2);

    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__panel-back'), null, 'nenhuma aba do Perfil exibe Voltar');
    ui.closePanel();
    assert.equal(ui.activePanel, null);
    assert.equal(ui.isUiPointer(480, 270), false);

    input.emit('pointerdown', { id: 1, x: 100, y: 100 });
    input.emit('pointerdown', { id: 2, x: 200, y: 100 });
    input.emit('pointermove', { id: 2, x: 250, y: 100 });
    assert.equal(camera.zoom, 0.6, 'zoom retorna ao funcionamento após fechar todos os painéis');
    input.emit('pointerup', { id: 2, x: 250, y: 100 });
    input.emit('pointerup', { id: 1, x: 100, y: 100 });
    camera.zoom = 0.4;
    for (let cycle = 0; cycle < 3; cycle += 1) {
      input.emit('pointerdown', { id: 3, x: 100, y: 100 });
      input.emit('pointerdown', { id: 4, x: 200, y: 100 });
      input.emit('pointermove', { id: 4, x: 260, y: 100 });
      assert.equal(camera.zoom, 0.6, 'a pinça deve continuar funcionando após ciclos sucessivos');
      input.emit('pointerup', { id: 4, x: 260, y: 100 });
      input.emit('pointerup', { id: 3, x: 100, y: 100 });
      camera.zoom = 0.4;
    }

    ui.destroy();
    touchInput.destroy();
  } finally {
    dom.restore();
  }
});


test('inventário começa vazio e revela somente a descrição ao selecionar item obtido', () => {
  const dom = installFakeDom();
  try {
    let quantity = 0;
    const slots = [{ slotId: 0, card: { instanceId: 'waifu-1', waifuId: 'slime', name: 'Waifu Slime' } }];
    const game = {
      skinManager: { getSelectedDefinition: () => ({ portrait: '' }) },
      itemInventory: { getQuantity: id => id === 'rose' ? quantity : 0 },
      waifuHouse: { getSlots: () => slots },
      giveGiftToWaifu: () => { throw new Error('Inventário não deve oferecer uso de presentes.'); }
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('inventory');
    let list = findByClass(ui.activePanel.node, 'html-game-ui__inventory-list');
    assert.equal(findByClass(list, 'html-game-ui__inventory-empty').textContent, 'Seu inventário está vazio.');
    assert.equal(findByClass(list, 'html-game-ui__inventory-item'), null);

    quantity = 1;
    ui.activePanel.inventoryPanel.renderInventory();
    list = findByClass(ui.activePanel.node, 'html-game-ui__inventory-list');
    const rose = findByClass(list, 'html-game-ui__inventory-item');
    assert.equal(rose.children[0].textContent, '🌹');
    assert.equal(rose.children[1].textContent, '1');
    assert.equal(findByClass(list, 'html-game-ui__inventory-detail-name'), null);
    assert.equal(findByClass(list, 'html-game-ui__inventory-use'), null);
    rose.click();

    list = findByClass(ui.activePanel.node, 'html-game-ui__inventory-list');
    assert.equal(findByClass(list, 'html-game-ui__inventory-details').children.length, 1);
    assert.match(findByClass(list, 'html-game-ui__inventory-item-description').textContent, /ganhe 1 EXP de intimidade/);
    assert.equal(findByClass(list, 'html-game-ui__inventory-use'), null);
    assert.equal(findByClass(list, 'html-game-ui__inventory-target'), null);
    assert.equal(quantity, 1);
    ui.destroy();
  } finally { dom.restore(); }
});


test('equipar abre a Jaula, lista somente cartas da Casa e exige tocar em EQUIPAR', () => {
  const dom = installFakeDom();
  try {
    const housed = { instanceId: 'house-card', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'A' };
    const notHoused = { instanceId: 'collection-card', waifuId: 'wolf-maiden', name: 'Loba', quality: 'B' };
    const equipped = [null, null, null];
    const game = {
      skinManager: { getSelectedDefinition: () => ({ portrait: '' }) },
      waifuCollection: [housed, notHoused],
      waifuHouse: { getSlots: () => [{ slotId: 0, instanceId: housed.instanceId, card: housed }] },
      waifuEquipment: {
        getEquippedSlots: () => equipped,
        equip: (instanceId, slot) => {
          if (instanceId !== housed.instanceId) return { changed: false };
          equipped[slot] = housed; return { changed: true };
        }
      },
      persistProgress() {}
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('profile', { page: 2 });
    findByClass(ui.activePanel.node, 'html-game-ui__waifu-equip-equip').click();
    assert.equal(ui.activePanel.key, 'waifus');
    assert.equal(ui.activePanel.waifuSlot, 0);
    const cageClose = findByClass(ui.activePanel.node, 'html-game-ui__close');
    const cageBack = findByClass(ui.activePanel.node, 'html-game-ui__panel-back');
    assert.equal(cageClose.textContent, 'SAIR');
    assert.equal(cageClose.querySelector('img'), null, 'a Jaula não usa o medalhão antigo');
    assert.equal(cageBack.textContent, 'VOLTAR');
    assert.equal(cageBack.querySelector('img'), null, 'a Jaula não usa a seta circular antiga');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__waifu-selection-title').textContent, 'ESCOLHA UMA CARTA DA CASA PARA EQUIPAR');
    const grid = findByClass(ui.activePanel.node, 'html-game-ui__waifu-selection-grid');
    assert.equal(grid.children.length, 1);
    const selectionEquip = findByClass(grid.children[0], 'html-game-ui__waifu-selection-equip');
    assert.equal(selectionEquip.querySelector('img'), null, 'Equipar usa o novo botão sem moldura antiga');
    assert.ok(selectionEquip.classList.contains('html-game-ui__cage-action'));
    assert.equal(equipped[0], null, 'abrir a Jaula não equipa automaticamente');
    ui.activePanel.openWaifuCardDetails(housed);
    assert.equal(ui.activePanel.key, 'waifu-card-details');
    const detailsClose = findByClass(ui.activePanel.node, 'html-game-ui__close');
    const detailsBack = findByClass(ui.activePanel.node, 'html-game-ui__panel-back');
    assert.equal(detailsClose.textContent, 'SAIR');
    assert.equal(detailsClose.querySelector('img'), null, 'detalhes não usa o medalhão antigo');
    assert.equal(detailsBack.textContent, 'VOLTAR');
    assert.equal(detailsBack.querySelector('img'), null, 'detalhes não usa a seta circular antiga');
    detailsBack.click();
    assert.equal(ui.activePanel.key, 'waifus', 'Voltar retorna à tela anterior da Jaula');
    const returnedGrid = findByClass(ui.activePanel.waifuGalleryHost, 'html-game-ui__waifu-selection-grid');
    findByClass(returnedGrid.children[0], 'html-game-ui__waifu-selection-equip').click();
    assert.equal(equipped[0], housed);
    assert.equal(ui.activePanel.key, 'profile');
    ui.destroy();
  } finally { dom.restore(); }
});


test('refresh periódico preserva os elementos do inventário e atualiza somente a quantidade', () => {
  const dom = installFakeDom();
  try {
    let quantity = 1;
    const game = {
      skinManager: { getSelectedDefinition: () => ({ portrait: '' }) },
      itemInventory: { getQuantity: id => id === 'rose' ? quantity : 0 }
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('inventory');
    const panel = ui.activePanel;
    const row = findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-item');
    const quantityNode = row.children[1];
    const emptyState = panel.inventoryPanel.inventoryEmpty;

    for (let index = 0; index < 10; index += 1) ui.refresh();
    assert.equal(findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-item'), row,
      'a atualização sem mudança de dados deve preservar a mesma carta/linha');
    assert.equal(row.children[1], quantityNode, 'o nó da quantidade deve permanecer estável');
    assert.equal(panel.inventoryPanel.inventoryEmpty, emptyState, 'o estado vazio não deve ser recriado');

    quantity = 3;
    ui.refresh();
    assert.equal(findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-item'), row,
      'alterar a quantidade não deve reconstruir a linha nem seus listeners');
    assert.equal(quantityNode.textContent, '3');
    row.click();
    assert.equal(findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-details') !== null, true);
    ui.destroy();
  } finally { dom.restore(); }
});

test('refresh periódico preserva a seleção de waifu e não duplica a classe CSS', () => {
  const dom = installFakeDom();
  try {
    const game = {
      skinManager: { getSelectedDefinition: () => ({ portrait: '' }) },
      waifuHouse: { getSlots: () => [] },
      waifuEquipment: { getEquippedSlots: () => [null, null, null] }
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => game } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('waifus', { waifuSlot: 0 });
    const panel = ui.activePanel;
    const host = panel.waifuGalleryHost;
    const grid = findByClass(host, 'html-game-ui__waifu-selection-grid');

    for (let index = 0; index < 10; index += 1) ui.refresh();
    assert.equal(findByClass(host, 'html-game-ui__waifu-selection-grid'), grid,
      'a seleção deve preservar a grade e seus listeners quando os dados não mudam');
    assert.equal(host.className.split('html-game-ui__waifu-selection').length - 1, 1,
      'a classe CSS deve existir apenas uma vez');
    ui.destroy();
  } finally { dom.restore(); }
});

test('HUD mantém ataque e habilidades no mesmo grupo Grid, com poções separadas', () => {
  const dom = installFakeDom();
  try {
    const ui = new HtmlGameUI({ scale: { width: 960, height: 540 }, scene: { get: () => null } });
    const css = readHtmlGameUICss();
    assert.equal(ui.autoAttackStatus.parentElement, ui.combatCluster);
    assert.equal(ui.skillColumn.parentElement, ui.combatCluster);
    assert.equal(ui.potionRow.parentElement, ui.combatControls);
    assert.match(css, /grid-template-areas:\s*"attack skill-one skill-two"\s*"attack \. skill-three"/);
    assert.equal((css.match(/\.html-game-ui__combat-controls\s*\{/g) || []).length, 1);
    ui.destroy();
  } finally { dom.restore(); }
});
