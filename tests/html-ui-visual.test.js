import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import HtmlGameUI from '../src/ui/HtmlGameUI.js';
import { calculateContainLayout } from '../src/ui/ProfileImageFitter.js';
import { installFakeDom, findByClass, findAllByClass } from './helpers/fake-dom.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';

test('encaixe preserva a proporção e mantém o conteúdo alfa dentro do frame', () => {
  const layout = calculateContainLayout(
    2288, 1249,
    { left: 180, top: 80, right: 2200, bottom: 1180 },
    280, 360
  );
  assert.ok(layout.width > 0 && layout.height > 0);
  const scaleX = layout.width / 2288;
  const scaleY = layout.height / 1249;
  assert.ok(Math.abs(scaleX - scaleY) < 1e-9);
  assert.ok(layout.left + 180 * scaleX >= 0);
  assert.ok(layout.top + 80 * scaleY >= 0);
  assert.ok(layout.left + 2200 * scaleX <= 280);
  assert.ok(layout.top + 1180 * scaleY <= 360);
});

test('perfil percorre Personagem, Status e Cartas Equipadas e executa ações reais do Player', () => {
  const dom = installFakeDom();
  try {
    const player = new Player({ saveData: { statPoints: 1 } });
    let saves = 0;
    const ownedCard = { instanceId: 'owned-slime-1', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' };
    const equipment = new WaifuEquipmentManager({ collection: [ownedCard] });
    const game = {
      player,
      progression: { getRequiredExperience: level => 100 * level },
      persistProgress() { saves++; },
      skinManager: {
        selectedSkin: 'skin_01',
        getSelectedSkin() { return this.selectedSkin; },
        getSelectedDefinition() { return { id: this.selectedSkin, portrait: 'assets/characters/sprites/' + this.selectedSkin + '/perfil.png' }; },
        isSelectable(id) { return id === 'skin_2'; },
        selectSkin(id) { if (id !== 'skin_01' && id !== 'skin_2') return { changed: false }; this.selectedSkin = id; return { changed: true }; }
      },
      waifuEquipment: equipment
    };
    const scene = {
      scale: { width: 960, height: 540 },
      scene: { get: name => name === 'Game' ? game : null }
    };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('profile');
    const panel = ui.activePanel;

    assert.equal(panel.page, 0);
    assert.equal(panel.profilePortraitFrame.hidden, false);
    assert.equal(panel.statsPage.hidden, true);
    assert.equal(panel.waifuEquipPage.hidden, true);
    assert.ok(panel.portrait.src.endsWith('/assets/characters/sprites/skin_01/perfil.png'));

    panel.portrait.naturalWidth = 2288;
    panel.portrait.naturalHeight = 1249;
    panel.portrait.complete = true;
    panel.portrait.dispatch('load');
    assert.equal(panel.profilePortraitFallback.hidden, true);
    assert.ok(panel.portrait.style.width.endsWith('px'));

    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 320, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 220, clientY: 220 });
    assert.equal(panel.page, 1);
    assert.equal(panel.profilePortraitFrame.hidden, true);
    assert.equal(panel.statsPage.hidden, false);
    const attackPlus = findAllByClass(panel.statsPage, 'html-game-ui__plus')[0];
    assert.ok(attackPlus);
    attackPlus.click();
    assert.equal(player.stats.attack, 6);
    assert.equal(player.statPoints, 0);
    assert.equal(saves, 1);

    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 320, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 220, clientY: 220 });
    assert.equal(panel.page, 2);
    assert.equal(panel.waifuEquipPage.hidden, false);
    assert.equal(panel.waifuEquipSlots.children.length, 3);
    assert.equal(panel.waifuEquipList.children.length, 0, 'a página de equipamento não exibe a lista de cartas disponíveis');
    const equip = findByClass(panel.waifuEquipSlots.children[0], 'html-game-ui__waifu-equip-equip');
    assert.ok(equip);
    equip.click();
    assert.equal(ui.activePanel.key, 'bestiary', 'EQUIPAR abre o Bestiário em modo de seleção');
    const selectable = findByClass(ui.activePanel.cardGalleryHost, 'html-game-ui__waifu-selection-card');
    assert.ok(selectable, 'o Bestiário mostra cartas adquiridas disponíveis');
    selectable.click();
    assert.equal(equipment.getEquipped()[0].waifuId, 'slime-maiden');
    assert.equal(ui.activePanel.key, 'profile');
    assert.equal(ui.activePanel.page, 2, 'a seleção retorna à terceira página do Perfil');
    assert.ok(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-equip-card-image'));
    const skinToggle = findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-toggle');
    assert.ok(skinToggle, 'a Donzela Slime equipada expõe a habilidade de Skin 02');
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-ability-name'), null);
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-ability-description'), null);
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-ability-bonus'), null);
    assert.equal(skinToggle.children.at(-1).textContent, 'ATIVAR SKIN 2');
    assert.equal(ui.activePanel.toggleSlimeSkin(), true);
    assert.equal(game.skinManager.getSelectedSkin(), 'skin_2');
    assert.equal(saves, 3, 'ativação da skin persiste o progresso');
    assert.equal(ui.activePanel.toggleSlimeSkin(), true);
    assert.equal(game.skinManager.getSelectedSkin(), 'skin_01');
    const returnedProfile = ui.activePanel;
    findByClass(returnedProfile.node, 'html-game-ui__panel-back').click();
    assert.equal(returnedProfile.page, 1, 'o botão Voltar retorna à página anterior');
    returnedProfile.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 220, clientY: 220 });
    returnedProfile.content.dispatch('pointerup', { pointerType: 'touch', clientX: 320, clientY: 220 });
    assert.equal(returnedProfile.page, 0, 'arrastar para a direita retorna de Status a Personagem');
    assert.equal(findByClass(returnedProfile.node, 'html-game-ui__close'), null, 'o Perfil não deve exibir botão X/Sair');
    findByClass(returnedProfile.node, 'html-game-ui__panel-back').click();
    assert.equal(ui.activePanel, null, 'Voltar na primeira tela retorna ao jogo');
    assert.equal(dom.root.querySelector('.html-game-ui__shade'), null);
    ui.destroy();
    assert.equal(dom.root.children.length, 0);
  } finally {
    dom.restore();
  }
});


test('painel Waifus exibe apenas cartas adquiridas sem moldura individual', () => {
  const dom = installFakeDom();
  try {
    const game = {
      waifuCollection: [{
        waifuId: 'slime-maiden',
        name: 'Donzela Slime',
        quality: 'D',
        level: 1
      }]
    };
    const scene = {
      scale: { width: 960, height: 540 },
      scene: { get: name => name === 'Game' ? game : null }
    };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('waifus');
    const panel = ui.activePanel;
    const image = findByClass(panel.waifuGrid, 'html-game-ui__waifu-image');
    assert.ok(image);
    assert.ok(image.src.endsWith('/assets/cards/waifus/carta.slime.webp'));
    assert.equal(findByClass(panel.waifuGrid, 'html-game-ui__waifu-name').textContent, 'Donzela Slime');
    assert.equal(findByClass(panel.waifuGrid, 'html-game-ui__waifu-empty'), null);
    assert.match(panel.node.className, /html-game-ui__panel--bestiary/);
    assert.match(panel.node.className, /html-game-ui__panel--waifus/);
    ui.destroy();
    assert.equal(dom.root.children.length, 0);
  } finally {
    dom.restore();
  }
});


test('coleção de waifus agrupa apenas cartas idênticas por personagem e qualidade', () => {
  const dom = installFakeDom();
  try {
    const game = {
      waifuCollection: [
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D', level: 1 },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D', level: 1 },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'A', level: 1 }
      ]
    };
    const scene = {
      scale: { width: 960, height: 540 },
      scene: { get: name => name === 'Game' ? game : null }
    };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('waifus');
    const panel = ui.activePanel;
    const tiles = panel.waifuGrid.children.filter(node => node.className.includes('html-game-ui__waifu-tile'));
    assert.equal(tiles.length, 2, 'qualidades diferentes continuam em pilhas separadas');
    const stacked = findByClass(tiles[0], 'html-game-ui__waifu-stack-count');
    assert.ok(stacked);
    assert.equal(stacked.textContent, '2');
    assert.equal(findByClass(tiles[1], 'html-game-ui__waifu-stack-count'), null, 'carta única não mostra contador');
    assert.ok(findByClass(tiles[0], 'html-game-ui__waifu-image'), 'a arte original permanece sem moldura');
    assert.match(tiles[0].getAttribute('aria-label'), /quantidade 2/);
    ui.destroy();
    assert.equal(dom.root.children.length, 0);
  } finally {
    dom.restore();
  }
});


test('layout do equipamento usa frame 2:3 independente dos botões e das ações', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const rule = selector => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\test('slots de waifu respeitam largura das três colunas e proporção 2:3 no mobile', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  assert.match(css, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.html-game-ui__waifu-equip-slot\s*\{[^}]*width:\s*100%;[^}]*min-width:\s*0;[^}]*height:\s*auto;[^}]*aspect-ratio:\s*2\s*\/\s*3/s);
  assert.match(css, /\.html-game-ui__waifu-equip-slots\s*\{[^}]*justify-items:\s*center/s);
});


test('arte equipada preenche o slot sem deformação e botão de remover sobrepõe a imagem', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  assert.match(css, /\.html-game-ui__waifu-equip-slot \.html-game-ui__waifu-equip-card-image\s*\{[^}]*position:\s*absolute;[^}]*width:\s*100%;[^}]*height:\s*100%;[^}]*object-fit:\s*contain/s);
  assert.match(css, /\.html-game-ui__waifu-equip-slot \.html-game-ui__waifu-equip-equip\s*\{[^}]*position:\s*absolute;[^}]*z-index:\s*2/s);
});


test('slot da waifu não recorta botão Skin 2 abaixo do frame 2:3', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  assert.match(css, /\.html-game-ui__waifu-equip-slot\s*\{[^}]*aspect-ratio:\s*auto;[^}]*overflow:\s*visible/s);
  assert.match(css, /\.html-game-ui__waifu-equip-slot \.html-game-ui__waifu-skin-toggle\s*\{[^}]*display:\s*block;[^}]*flex:\s*0 0 auto/s);
});');
    const match = css.match(new RegExp(escaped + '\\s*\\{([^}]*)\\}', 's'));
    assert.ok(match, 'regra CSS encontrada: ' + selector);
    return match[1];
  };
  const grid = rule('.html-game-ui__waifu-equip-slots');
  const slot = rule('.html-game-ui__waifu-equip-slot');
  const frame = rule('.html-game-ui__waifu-equip-card-frame');
  const image = rule('.html-game-ui__waifu-equip-card-frame .html-game-ui__waifu-equip-card-image');
  const action = rule('.html-game-ui__waifu-equip-card-frame .html-game-ui__waifu-equip-equip');
  const skin = rule('.html-game-ui__waifu-skin-toggle');
  assert.match(grid, /grid-template-columns:\\s*repeat\\(3,\\s*minmax\\(0,\\s*1fr\\)\\)/);
  assert.match(slot, /display:\\s*flex/);
  assert.match(slot, /overflow:\\s*visible/);
  assert.match(slot, /aspect-ratio:\\s*auto/);
  assert.match(frame, /position:\\s*relative/);
  assert.match(frame, /width:\\s*100%/);
  assert.match(frame, /aspect-ratio:\\s*2\\s*\\/\\s*3/);
  assert.match(frame, /overflow:\\s*hidden/);
  assert.match(image, /position:\\s*absolute/);
  assert.match(image, /object-fit:\\s*contain/);
  assert.match(action, /position:\\s*absolute/);
  assert.match(skin, /position:\\s*relative/);
  assert.match(skin, /flex:\\s*0 0 auto/);
});

test('carta equipada mantém a hierarquia frame > imagem/remover e Skin 2 abaixo do frame', () => {
  const dom = installFakeDom();
  try {
    const game = {
      waifuCollection: [{ instanceId: 'slime-structure', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' }],
      waifuEquipment: new WaifuEquipmentManager({
        collection: [{ instanceId: 'slime-structure', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' }]
      }),
      skinManager: {
        getSelectedSkin: () => 'skin_01',
        isSelectable: id => id === 'skin_2'
      }
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: name => name === 'Game' ? game : null } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('profile');
    ui.activePanel.setPage(2);
    const slot = ui.activePanel.waifuEquipSlots.children[0];
    const frame = findByClass(slot, 'html-game-ui__waifu-equip-card-frame');
    assert.ok(frame);
    assert.ok(findByClass(frame, 'html-game-ui__waifu-equip-card-image'));
    assert.ok(findByClass(frame, 'html-game-ui__waifu-equip-equip'), 'REMOVER está dentro do frame');
    const skin = findByClass(slot, 'html-game-ui__waifu-skin-toggle');
    assert.ok(skin);
    assert.equal(frame.parentNode, slot);
    assert.equal(skin.parentNode, slot);
    assert.ok(slot.children.indexOf(frame) < slot.children.indexOf(skin), 'Skin 2 aparece depois do frame da carta');
    ui.destroy();
  } finally {
    dom.restore();
  }
});
