import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import HtmlGameUI from '../src/ui/HtmlGameUI.js';
import { installFakeDom, findByClass, findAllByClass } from './helpers/fake-dom.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../src/systems/waifus/WaifuAbilitySystem.js';
import SkinManager from '../src/rendering/characters/SkinManager.js';

test('retrato do Perfil usa encaixe nativo e uma única geometria responsiva', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const ui = readFileSync(new URL('../src/ui/HtmlGameUI.js', import.meta.url), 'utf8');
  const frameRules = css.match(/\.html-game-ui__profile-portrait-frame\s*\{[^}]*\}/g) || [];
  const portraitRules = css.match(/\.html-game-ui__profile-portrait\s*\{[^}]*\}/g) || [];
  assert.equal(frameRules.length, 1, 'o frame deve ter uma única regra de geometria');
  assert.equal(portraitRules.length, 1, 'o retrato deve ter uma única regra de dimensionamento');
  assert.match(frameRules[0], /position:\s*absolute/);
  assert.match(frameRules[0], /width:\s*74%/);
  assert.match(frameRules[0], /height:\s*66%/);
  assert.match(frameRules[0], /touch-action:\s*pan-y/);
  assert.match(css, /\.html-game-ui__panel--vertical \.html-game-ui__panel-content\s*\{\s*touch-action:\s*pan-y;/);
  assert.doesNotMatch(css, /\.html-game-ui__panel--vertical \.html-game-ui__panel-content\s*,\s*\.html-game-ui__swipe-hints/);
  assert.match(portraitRules[0], /inset:\s*0/);
  assert.match(portraitRules[0], /width:\s*100%/);
  assert.match(portraitRules[0], /height:\s*100%/);
  assert.match(portraitRules[0], /object-fit:\s*contain/);
  assert.doesNotMatch(ui, /ProfileImageFitter/);
  assert.match(ui, /this\.portrait = element\('img', 'html-game-ui__profile-portrait'\)/);
});

test('perfil percorre Personagem, Status e Cartas Equipadas e executa ações reais do Player', () => {
  const dom = installFakeDom();
  try {
    const player = new Player({ saveData: { statPoints: 1 } });
    let saves = 0;
    let game;
    const ownedCard = { instanceId: 'owned-slime-1', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' };
    const equipment = new WaifuEquipmentManager({
      collection: [ownedCard],
      onChange: () => game?.persistProgress()
    });
    const renderer = {
      selectedSkin: 'skin_01',
      setSkin(skinId) { this.selectedSkin = skinId; return { changed: true, skinId }; }
    };
    game = {
      player,
      progression: { getRequiredExperience: level => 100 * level },
      persistProgress() { saves++; },
      waifuEquipment: equipment
    };
    game.skinManager = new SkinManager({
      assetValidator: () => true,
      onChange: ({ selectedSkin }) => renderer.setSkin(selectedSkin)
    });
    game.waifuAbilities = new WaifuAbilitySystem({
      equipment,
      canToggle: () => player.alive,
      onSkinChange: ({ skinId }) => game.skinManager.selectSkin(skinId),
      onStateChange: () => game.persistProgress()
    });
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
    assert.ok(panel.portrait.src.endsWith('/assets/characters/sprites/skin_01/perfilSkin1.webp'));

    panel.portrait.naturalWidth = 1200;
    panel.portrait.naturalHeight = 1575;
    panel.portrait.complete = true;
    panel.portrait.dispatch('load');
    assert.equal(panel.profilePortraitFallback.hidden, true);
    assert.equal(panel.portrait.style.width, undefined, 'o layout responsivo é controlado pelo CSS, não por offsets inline');
    assert.equal(panel.portrait.style.height, undefined);
    assert.equal(panel.portrait.style.left, undefined);
    assert.equal(panel.portrait.style.top, undefined);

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
    assert.equal(skinToggle.children.at(-1).textContent, 'DESLIGADO');
    assert.equal(skinToggle.getAttribute('aria-label'), 'Transformação Slime: Desligado');
    const originalButton = skinToggle;
    for (let i = 0; i < 5; i++) ui.refresh();
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-toggle'), originalButton,
      'atualizações periódicas preservam o mesmo botão e seu listener');
    originalButton.click();
    assert.equal(game.skinManager.getSelectedSkin(), 'skin_2', 'toque no botão do painel ativa a Skin 2');
    assert.equal(saves, 3, 'equipamento e ativação persistem uma vez cada');
    assert.equal(originalButton.getAttribute('aria-pressed'), 'true');
    assert.equal(originalButton.children.at(-1).textContent, 'LIGADO');
    assert.equal(originalButton.getAttribute('aria-label'), 'Transformação Slime: Ligado');
    for (let i = 0; i < 5; i++) ui.refresh();
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-toggle'), originalButton,
      'o botão permanece montado após a ativação');
    originalButton.click();
    assert.equal(game.skinManager.getSelectedSkin(), 'skin_01', 'o mesmo botão do painel desativa e restaura a Skin 1');
    assert.equal(originalButton.getAttribute('aria-pressed'), 'false');
    assert.equal(originalButton.children.at(-1).textContent, 'DESLIGADO');
    assert.equal(originalButton.getAttribute('aria-label'), 'Transformação Slime: Desligado');
    assert.equal(findByClass(ui.root, 'html-game-ui__hud-ability'), null, 'não existe botão de transformação na HUD');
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
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'A', level: 1 },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'C', level: 1 },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'B', level: 1 },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'S', level: 1 }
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
    assert.equal(tiles.length, 5, 'qualidades diferentes continuam em pilhas separadas e ocupam novas linhas sem reduzir as cartas');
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



test('grade de waifus mantém duas colunas de tamanho estável e rolagem vertical por toque', () => {
  const source = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const grid = source.match(/\.html-game-ui__panel--waifus \.html-game-ui__waifu-grid\s*\{([^}]*)\}/s)?.[1] || '';
  const tile = source.match(/\.html-game-ui__panel--waifus \.html-game-ui__waifu-tile\s*\{([^}]*)\}/s)?.[1] || '';
  assert.match(grid, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*116px\)\)/);
  assert.match(grid, /grid-template-rows:\s*none/);
  assert.match(grid, /grid-auto-rows:\s*max-content/);
  assert.match(grid, /overflow-y:\s*auto/);
  assert.match(grid, /touch-action:\s*pan-y/);
  assert.match(grid, /overscroll-behavior-y:\s*contain/);
  assert.match(tile, /width:\s*116px/);
});

test('layout do equipamento usa frame 2:3 independente dos botões e das ações', () => {
  const source = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const css = source.slice(source.lastIndexOf('/* Equipamento do Perfil:'));
  const grid = css.match(/\.html-game-ui__waifu-equip-slots\s*\{([^}]*)\}/s)?.[1] || '';
  const slot = css.match(/\.html-game-ui__waifu-equip-slot\s*\{([^}]*)\}/s)?.[1] || '';
  const frame = css.match(/\.html-game-ui__waifu-equip-card-frame\s*\{([^}]*)\}/s)?.[1] || '';
  const image = css.match(/\.html-game-ui__waifu-equip-card-frame \.html-game-ui__waifu-equip-card-image\s*\{([^}]*)\}/s)?.[1] || '';
  const action = css.match(/\.html-game-ui__waifu-equip-card-frame \.html-game-ui__waifu-equip-equip\s*\{([^}]*)\}/s)?.[1] || '';
  const skin = css.match(/\.html-game-ui__waifu-skin-toggle\s*\{([^}]*)\}/s)?.[1] || '';
  assert.match(grid, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(slot, /display:\s*flex/);
  assert.match(slot, /flex-direction:\s*column/);
  assert.match(slot, /align-items:\s*stretch/);
  assert.match(slot, /overflow:\s*visible/);
  assert.match(slot, /aspect-ratio:\s*auto/);
  assert.match(frame, /position:\s*relative/);
  assert.match(frame, /width:\s*100%/);
  assert.match(frame, /aspect-ratio:\s*2\s*\/\s*3/);
  assert.match(frame, /overflow:\s*hidden/);
  assert.match(image, /position:\s*absolute/);
  assert.match(image, /object-fit:\s*contain/);
  assert.match(action, /position:\s*absolute/);
  assert.match(skin, /position:\s*relative/);
  assert.match(skin, /flex:\s*0 0 auto/);
});

test('carta equipada mantém a hierarquia frame > imagem/remover e Skin 2 abaixo do frame', () => {
  const dom = installFakeDom();
  try {
    const game = {
      waifuCollection: [{ instanceId: 'slime-structure', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' }],
      waifuEquipment: new WaifuEquipmentManager({
        collection: [{ instanceId: 'slime-structure', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' }],
        equippedIds: ['slime-structure']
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
    assert.ok(slot.children.indexOf(frame) < slot.children.indexOf(skin), 'a transformação aparece abaixo da carta equipada');
    assert.equal(findByClass(ui.root, 'html-game-ui__hud-ability'), null, 'a HUD não contém atalho de transformação');
    ui.destroy();
  } finally {
    dom.restore();
  }
});
