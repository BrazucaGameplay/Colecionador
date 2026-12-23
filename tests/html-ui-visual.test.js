import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import Player from '../src/entities/Player.js';
import HtmlGameUI from '../src/ui/HtmlGameUI.js';
import { readHtmlGameUICss, readHtmlGameUISource } from './helpers/html-game-ui-source.js';
import { getPanelDefinition } from '../src/ui/core/PanelRegistry.js';

import { installFakeDom, findByClass, findAllByClass } from './helpers/fake-dom.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import WaifuAbilitySystem from '../src/systems/waifus/WaifuAbilitySystem.js';
import SkinManager from '../src/rendering/characters/SkinManager.js';

test('HUD mostra três habilidades equipadas e autoataque apenas como indicador', () => {
  const dom = installFakeDom();
  let ui;
  try {
    const target = { id: 'slime-target', alive: true };
    const casts = [];
    const game = {
      time: { now: 2500 },
      player: { alive: true, energy: 50 },
      abilityRuntime: {
        getActiveAbilitySlots: () => [
          { instanceId: 'slime-slot-1', cardName: 'Donzela Slime', icon: 'assets/ui/abilities/blue-slime-projectile.svg', name: 'Gosma Azul', energyCost: 10, remainingMs: 0 },
          null, null
        ]
      },
      combatDirector: { target, selectTarget: () => target },
      combatResolver: { getPlayerAttackCooldown: () => ({ remainingMs: 500, progress: 0.5 }) },
      activateWaifuAbility: id => { casts.push(id); return { changed: true }; }
    };
    const scene = { scale: { width: 390, height: 844 }, scene: { get: name => name === 'Game' ? game : null } };
    ui = new HtmlGameUI(scene);
    const buttons = findAllByClass(ui.combatControls, 'html-game-ui__skill-button');
    assert.equal(buttons.length, 3);
    assert.equal(buttons[0].disabled, false);
    assert.match(buttons[0].getAttribute('aria-label'), /Gosma Azul/);
    assert.ok(findByClass(buttons[0], 'html-game-ui__skill-icon').src.endsWith('/assets/ui/abilities/blue-slime-projectile.svg'));
    assert.equal(buttons[1].disabled, true);
    assert.equal(buttons[2].disabled, true);
    const autoAttack = findByClass(ui.combatControls, 'html-game-ui__auto-attack');
    assert.ok(autoAttack);
    assert.equal(autoAttack.tagName, 'DIV');
    assert.equal(autoAttack.getAttribute('role'), 'img');
    const autoAttackIcon = findByClass(ui.combatControls, 'html-game-ui__auto-attack-glyph');
    assert.equal(autoAttackIcon.tagName, 'IMG');
    assert.ok(autoAttackIcon.src.endsWith('/assets/ui/abilities/auto-attack-final.png'));
    assert.equal(autoAttack.textContent, '', 'autoataque não apresenta números nem letras');
    assert.doesNotMatch(readHtmlGameUICss(), /html-game-ui__auto-attack-cooldown/);
    assert.match(readHtmlGameUICss(), /html-game-ui-auto-attack-pulse/);
    buttons[0].click();
    assert.deepEqual(casts, ['slime-slot-1']);
    assert.equal(ui.isUiPointer(20, 844 - 30), true);
    ui.destroy();
  } finally { ui?.destroy(); dom.restore(); }
});

test('CSS do Perfil e da Casa não mantém seletores de layout obsoletos', () => {
  const css = readHtmlGameUICss();
  const house = getPanelDefinition('house');
  assert.match(house.className, /html-game-ui__panel--waifus/);
  assert.doesNotMatch(house.className, /html-game-ui__panel--house/);
  assert.doesNotMatch(css, /html-game-ui__panel--house/);
  assert.doesNotMatch(css, /html-game-ui__stat-row:nth-child\\(\\d+\\)/);
  assert.doesNotMatch(css, /html-game-ui__stat-row:nth-child\\(n\\)/);
});

test('retrato do Perfil usa encaixe nativo e uma única geometria responsiva', () => {
  const css = readHtmlGameUICss();
  const ui = readHtmlGameUISource();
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
      isEligible: instanceId => instanceId === ownedCard.instanceId,
      onChange: () => game?.persistProgress()
    });
    const renderer = {
      selectedSkin: 'skin_01',
      setSkin(skinId) { this.selectedSkin = skinId; return { changed: true, skinId }; }
    };
    let intimacyProgress = { level: 16, experience: 25, experienceToNextLevel: 100, interactions: 150 };
    game = {
      player,
      progression: { getRequiredExperience: level => 100 * level },
      persistProgress() { saves++; },
      waifuEquipment: equipment,
      waifuHouse: { getSlots: () => [{ slotId: 0, instanceId: ownedCard.instanceId, card: ownedCard }] },
      waifuIntimacy: { getProgress: instanceId => instanceId === ownedCard.instanceId ? { ...intimacyProgress } : null }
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

    Object.defineProperties(panel.portrait, {
      naturalWidth: { configurable: true, value: 1200 },
      naturalHeight: { configurable: true, value: 1575 },
      complete: { configurable: true, value: true }
    });
    panel.portrait.dispatch('load');
    assert.equal(panel.profilePortraitFallback.hidden, true);
    assert.equal(panel.portrait.style.width, '', 'o layout responsivo é controlado pelo CSS, não por offsets inline');
    assert.equal(panel.portrait.style.height, '');
    assert.equal(panel.portrait.style.left, '');
    assert.equal(panel.portrait.style.top, '');

    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 320, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 220, clientY: 220 });
    assert.equal(panel.page, 1);
    assert.equal(panel.profilePortraitFrame.hidden, true);
    assert.equal(panel.statsPage.hidden, false);
    const attackPlus = findAllByClass(panel.statsPage, 'html-game-ui__plus')[0];
    assert.ok(attackPlus);
    const strengthRow = findAllByClass(panel.statsPage, 'html-game-ui__stat-row')[0];
    strengthRow.click();
    const strengthDetails = findByClass(panel.statsPage, 'html-game-ui__attribute-details');
    assert.equal(strengthDetails.hidden, false);
    assert.match(findByClass(strengthDetails, 'html-game-ui__attribute-details-description').textContent, /Ataque e Penetração/);
    assert.ok(findAllByClass(strengthDetails, 'html-game-ui__attribute-effect').some(node => node.textContent === 'Ataque +2'));
    attackPlus.click();
    assert.equal(player.stats.attack, 5, 'ponto provisório não altera os status reais');
    assert.equal(player.statPoints, 1, 'ponto ainda não é consumido antes de confirmar');
    assert.equal(saves, 0, 'alteração provisória não salva');
    assert.equal(findByClass(panel.statsPage, 'html-game-ui__confirm-stats').hidden, false);
    findAllByClass(panel.statsPage, 'html-game-ui__minus')[0].click();
    assert.equal(findByClass(panel.statsPage, 'html-game-ui__confirm-stats').hidden, true,
      'retirar o ponto provisório oculta Confirmar');
    attackPlus.click();
    findByClass(panel.statsPage, 'html-game-ui__confirm-stats').click();
    assert.equal(player.stats.attack, 7, 'confirmar aplica os efeitos do atributo');
    assert.equal(player.statPoints, 0);
    assert.equal(saves, 1, 'todas as alterações são salvas em uma única confirmação');
    assert.equal(findAllByClass(panel.statsPage, 'html-game-ui__profile-section-title').map(node => node.textContent).join('|'),
      'ATRIBUTOS|OFENSIVO|DEFENSIVO|RECURSOS E MOBILIDADE');
    assert.equal(findAllByClass(panel.statsPage, 'html-game-ui__derived-stat').length, 11,
      'os onze status derivados aparecem uma única vez, distribuídos por categoria');
    assert.equal(findAllByClass(panel.statsPage, 'html-game-ui__stat-row').length, 4,
      'somente os quatro atributos evolutivos recebem controles de distribuição');
    assert.equal(findAllByClass(panel.statsPage, 'html-game-ui__vital-row').length, 2,
      'o Perfil apresenta barras de Vida e Energia');
    assert.ok(findByClass(panel.statsPage, 'html-game-ui__derived-stat--skillPower'),
      'Poder da Habilidade recebe uma classe própria para destaque visual');
    assert.equal(findByClass(panel.statsPage, 'html-game-ui__vital-value').textContent, '100 / 100');
    assert.equal(findAllByClass(panel.statsPage, 'html-game-ui__vital-fill')[0].style.width, '100%');


    panel.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 320, clientY: 220 });
    panel.content.dispatch('pointerup', { pointerType: 'touch', clientX: 220, clientY: 220 });
    assert.equal(panel.page, 2);
    assert.equal(panel.waifuEquipPage.hidden, false);
    assert.equal(panel.waifuEquipSlots.children.length, 3);
    assert.equal(panel.waifuEquipList.children.length, 0, 'a página de equipamento não exibe a lista de cartas disponíveis');
    const equip = findByClass(panel.waifuEquipSlots.children[0], 'html-game-ui__waifu-equip-equip');
    assert.ok(equip);
    equip.click();
    assert.equal(ui.activePanel.key, 'waifus', 'EQUIPAR abre a Jaula em modo de seleção');
    const selectable = findByClass(ui.activePanel.waifuGalleryHost, 'html-game-ui__waifu-selection-card');
    assert.ok(selectable, 'a Jaula mostra somente cartas armazenadas na Casa');
    findByClass(selectable, 'html-game-ui__waifu-selection-equip').click();
    assert.equal(equipment.getEquipped()[0].waifuId, 'slime-maiden');
    assert.equal(ui.activePanel.key, 'profile');
    assert.equal(ui.activePanel.page, 2, 'a seleção retorna à terceira página do Perfil');
    const equippedIntimacy = findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-card-inscription-level');
    assert.equal(equippedIntimacy.textContent, '♥ 1', 'nível de intimidade aparece no canto superior direito da carta equipada');
    assert.equal(equippedIntimacy.parentNode.className, 'html-game-ui__waifu-card-art', 'o indicador fica fora da faixa reservada ao nome');
    intimacyProgress = { ...intimacyProgress, level: 17, experience: 2 };
    ui.activePanel.refresh();
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-card-inscription-level').textContent, '♥ 17',
      'o nível exibido acompanha as atualizações de intimidade');
    assert.ok(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-equip-card-image'));
    assert.ok(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-card-quality-symbol'));
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-card-frame'), null);
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-equip-ability-descriptions'), null,
      'as habilidades detalhadas são exibidas no painel próprio da Casa, não dentro da carta equipada');
    const skinToggle = findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-toggle');
    assert.ok(skinToggle, 'a Donzela Slime equipada expõe a habilidade de Skin 02');
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-ability-name'), null);
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-ability-description'), null);
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-ability-bonus'), null);
    assert.equal(skinToggle.children[skinToggle.children.length - 1].textContent, 'DESLIGADO');
    assert.equal(skinToggle.getAttribute('aria-label'), 'Transformação Slime: Desligado');
    const originalButton = skinToggle;
    for (let i = 0; i < 5; i++) ui.refresh();
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-toggle'), originalButton,
      'atualizações periódicas preservam o mesmo botão e seu listener');
    originalButton.click();
    assert.equal(game.skinManager.getSelectedSkin(), 'skin_2', 'toque no botão do painel ativa a Skin 2');
    assert.equal(saves, 3, 'equipamento e ativação persistem uma vez cada');
    assert.equal(originalButton.getAttribute('aria-pressed'), 'true');
    assert.equal(originalButton.children[originalButton.children.length - 1].textContent, 'LIGADO');
    assert.equal(originalButton.getAttribute('aria-label'), 'Transformação Slime: Ligado');
    for (let i = 0; i < 5; i++) ui.refresh();
    assert.equal(findByClass(ui.activePanel.waifuEquipSlots.children[0], 'html-game-ui__waifu-skin-toggle'), originalButton,
      'o botão permanece montado após a ativação');
    originalButton.click();
    assert.equal(game.skinManager.getSelectedSkin(), 'skin_01', 'o mesmo botão do painel desativa e restaura a Skin 1');
    assert.equal(originalButton.getAttribute('aria-pressed'), 'false');
    assert.equal(originalButton.children[originalButton.children.length - 1].textContent, 'DESLIGADO');
    assert.equal(originalButton.getAttribute('aria-label'), 'Transformação Slime: Desligado');
    assert.equal(findByClass(ui.root, 'html-game-ui__hud-ability'), null, 'não existe botão de transformação na HUD');
    const returnedProfile = ui.activePanel;
    assert.equal(findByClass(returnedProfile.node, 'html-game-ui__panel-back'), null, 'o Perfil não possui botão Voltar');
    returnedProfile.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 220, clientY: 220 });
    returnedProfile.content.dispatch('pointerup', { pointerType: 'touch', clientX: 320, clientY: 220 });
    assert.equal(returnedProfile.page, 1, 'arrastar para a direita retorna de Skills a Status');
    returnedProfile.content.dispatch('pointerdown', { pointerType: 'touch', clientX: 220, clientY: 220 });
    returnedProfile.content.dispatch('pointerup', { pointerType: 'touch', clientX: 320, clientY: 220 });
    assert.equal(returnedProfile.page, 0, 'arrastar novamente para a direita retorna de Status a Personagem');
    assert.equal(findByClass(returnedProfile.node, 'html-game-ui__close'), null, 'o Perfil não deve exibir botão X/Sair');
    assert.equal(findByClass(returnedProfile.node, 'html-game-ui__panel-back'), null, 'nenhuma página do Perfil exibe Voltar');
    ui.closePanel();
    assert.equal(ui.activePanel, null, 'o teste fecha o painel ao concluir a navegação');
    assert.equal(dom.root.querySelector('.html-game-ui__shade'), null);
    ui.destroy();
    assert.equal(dom.root.children.length, 0);
  } finally {
    dom.restore();
  }
});


test('painel Jaula exibe apenas cartas adquiridas sem nomes ou retângulos externos', () => {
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
    assert.equal(panel.cardGallery.page, 'gallery');
    const image = findByClass(panel.cardGallery.gallery, 'html-game-ui__card-image');
    assert.ok(image);
    assert.ok(image.src.endsWith('/assets/cards/waifus/card_slime.webp'));
    assert.equal(findByClass(panel.cardGallery.gallery, 'html-game-ui__waifu-card-frame'), null, 'a raridade já está na imagem e não recebe outra moldura');
    assert.equal(findByClass(panel.cardGallery.gallery, 'html-game-ui__card-name'), null, 'nome não é exibido na coleção');
    assert.ok(findByClass(panel.cardGallery.gallery, 'html-game-ui__waifu-card-quality-symbol'), 'selo da qualidade D é aplicado');
    const tile = findByClass(panel.cardGallery.gallery, 'html-game-ui__card-tile');
    assert.equal(findByClass(tile, 'html-game-ui__waifu-card-inscription-name').textContent, 'Plebeia Slime');
    const intimacyBadge = findByClass(tile, 'html-game-ui__waifu-card-inscription-level');
    assert.equal(intimacyBadge.textContent, '♥ 1', 'nível de intimidade aparece no canto superior direito da carta');
    assert.equal(intimacyBadge.parentNode.className, 'html-game-ui__waifu-card-art', 'o indicador não ocupa a inscrição inferior');
    assert.equal(findByClass(tile, 'html-game-ui__waifu-card-inscription-rarity'), null, 'raridade não aparece na inscrição');
    assert.equal(tile.getAttribute('aria-label'), 'Carta de Slime', 'o nome sem prefixo continua acessível por leitor de tela');
    assert.equal(findByClass(panel.cardGallery.gallery, 'html-game-ui__card-empty'), null);
    assert.match(panel.node.className, /html-game-ui__panel--vertical/);
    assert.match(panel.node.className, /html-game-ui__panel--waifus/);
    ui.destroy();
    assert.equal(dom.root.children.length, 0);
  } finally {
    dom.restore();
  }
});


test('coleção de waifus usa a galeria do Bestiário e preserva pilhas por qualidade', () => {
  const dom = installFakeDom();
  try {
    const game = { waifuCollection: [
      { waifuId:'slime-maiden', name:'Donzela Slime', quality:'D' },
      { waifuId:'slime-maiden', name:'Donzela Slime', quality:'D' },
      { waifuId:'slime-maiden', name:'Donzela Slime', quality:'A' }
    ] };
    const scene = { scale:{width:960,height:540}, scene:{get:name=>name==='Game'?game:null} };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('waifus');
    const panel = ui.activePanel;
    const tiles = findAllByClass(panel.cardGallery.gallery, 'html-game-ui__card-tile');
    assert.equal(tiles.length,2,'qualidades diferentes continuam em cartas separadas');
    assert.equal(findByClass(tiles[0], 'html-game-ui__card-quantity').textContent,'2');
    assert.equal(findByClass(tiles[1], 'html-game-ui__card-quantity'),null);
    assert.ok(findByClass(tiles[0], 'html-game-ui__card-image'));
    assert.match(panel.node.className,/html-game-ui__panel--waifus/);
    tiles[0].click();
    assert.equal(panel.cardGallery.page,'detail');
    const flip = findByClass(panel.cardGallery.gallery,'html-game-ui__card-flip');
    assert.ok(flip);
    flip.dispatch('pointerdown',{pointerType:'touch',pointerId:1,clientX:240,clientY:200});
    flip.dispatch('pointerup',{pointerType:'touch',pointerId:1,clientX:170,clientY:202});
    assert.equal(panel.cardGallery.flipped,true,'arrastar para a esquerda mostra o verso');
    assert.ok(findByClass(panel.cardGallery.gallery,'html-game-ui__card-detail-hints'));
    assert.ok(findByClass(panel.cardGallery.gallery,'html-game-ui__card-description'));
    const passiveList = findByClass(panel.cardGallery.gallery, 'html-game-ui__card-back-list');
    assert.ok(passiveList);
    const passiveRows = passiveList.children;
    assert.equal(passiveRows.length, 2, 'cada passiva aparece uma única vez');
    assert.equal(passiveRows[0].children[0].textContent, 'Vitalidade Gelatinosa');
    assert.equal(passiveRows[0].children[1].textContent, 'Vida máxima +100');
    assert.equal(passiveRows[1].children[0].textContent, 'Defesa Natural');
    assert.equal(passiveRows[1].children[1].textContent, 'Defesa +5');
    panel.handleBack();
    assert.equal(panel.cardGallery.page,'gallery');
    ui.destroy();
    assert.equal(dom.root.children.length,0);
  } finally { dom.restore(); }
});

test('gesto para a direita retorna à frente e setas de orientação existem no detalhe', () => {
  const source = readFileSync(new URL('../src/ui/cards/CardGallery.js', import.meta.url), 'utf8');
  const css = readHtmlGameUICss();
  assert.ok(source.includes('Math.abs(dx) >= 16'));
  assert.ok(source.includes('this.setFlipped(dx < 0)'));
  assert.match(source,/html-game-ui__card-detail-arrow/);
  assert.ok(css.includes('.html-game-ui__card-detail-hints'));
  assert.ok(css.includes('.html-game-ui__card-detail-arrow'));
});

test('galeria de waifus compartilha a grade responsiva de três colunas do Bestiário', () => {
  const source = readHtmlGameUICss();
  const grid = source.match(/\.html-game-ui__panel--waifus \.html-game-ui__card-grid\s*\{([^}]*)\}/s)?.[1] || '';
  assert.match(grid,/grid-template-columns:\s*repeat\(var\(--card-grid-max-columns,\s*3\),\s*minmax\(0,\s*1fr\)\)/);
  assert.match(grid,/grid-template-rows:\s*repeat\(2,\s*max-content\)/);
  assert.match(grid,/grid-auto-rows:\s*max-content/);
  assert.match(grid,/overflow-y:\s*auto/);
});

test('Jaula começa no topo do conteúdo e mantém rolagem vertical por toque', () => {
  const source = readHtmlGameUICss();
  const grid = source.match(/\.html-game-ui__panel--waifus \.html-game-ui__card-grid\s*\{([^}]*)\}/s)?.[1] || '';
  assert.match(grid, /align-content:\s*start/);
  assert.doesNotMatch(grid, /align-content:\s*center/);
  assert.match(grid, /overflow-y:\s*auto/);
  assert.match(grid, /overscroll-behavior-y:\s*contain/);
  assert.match(grid, /touch-action:\s*pan-y/);
});

test('layout do equipamento usa frame 2:3 independente dos botões e das ações', () => {
  const source = readHtmlGameUICss();
  const css = source.slice(source.lastIndexOf('/* Equipamento do Perfil:'));
  const grid = css.match(/\.html-game-ui__waifu-equip-slots\s*\{([^}]*)\}/s)?.[1] || '';
  const slot = css.match(/\.html-game-ui__waifu-equip-slot\s*\{([^}]*)\}/s)?.[1] || '';
  const frame = css.match(/\.html-game-ui__waifu-equip-card-frame\s*\{([^}]*)\}/s)?.[1] || '';
  const image = css.match(/\.html-game-ui__waifu-equip-card-frame \.html-game-ui__waifu-equip-card-image\s*\{([^}]*)\}/s)?.[1] || '';
  const action = css.match(/\.html-game-ui__waifu-equip-slot > \.html-game-ui__waifu-equip-equip\s*\{([^}]*)\}/s)?.[1] || '';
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
  assert.match(image, /object-fit:\s*cover/);
  assert.match(frame, /overflow:\s*hidden/);
  assert.match(action, /position:\s*relative/);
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
    const remove = findByClass(slot, 'html-game-ui__waifu-equip-equip');
    assert.ok(remove, 'REMOVER continua disponível');
    assert.equal(remove.parentNode, slot, 'REMOVER fica fora da moldura');
    const skin = findByClass(slot, 'html-game-ui__waifu-skin-toggle');
    assert.ok(skin);
    assert.equal(frame.parentNode, slot);
    assert.equal(skin.parentNode, slot);
    assert.ok(Array.from(slot.children).indexOf(frame) < Array.from(slot.children).indexOf(skin), 'a transformação aparece abaixo da carta equipada');
    assert.equal(findByClass(ui.root, 'html-game-ui__hud-ability'), null, 'a HUD não contém atalho de transformação');
    ui.destroy();
  } finally {
    dom.restore();
  }
});

test('detalhes das waifus são abertos por botão e usam a largura completa do perfil', () => {
  const source = readHtmlGameUICss();
  const ui = readHtmlGameUISource();
  const layout = source.slice(source.lastIndexOf('/* Perfil > equipamento: detalhes completos'));
  assert.match(layout, /\.html-game-ui__waifu-equip-details\s*\{[^}]*inset:\s*22% 12% 15%/s);
  assert.match(layout, /\.html-game-ui__waifu-equip-detail-description\s*\{[^}]*font-size:\s*clamp\(14px, 3\.1vw, 16px\)/s);
  assert.ok(ui.includes("imageButton('DETALHES'"));
  assert.ok(ui.includes('showWaifuDetails(index)'));
  assert.equal(ui.includes('html-game-ui__waifu-equip-ability-descriptions'), false);
});

test('botão DETALHES abre as habilidades da waifu em área ampla e permite voltar às cartas', () => {
  const dom = installFakeDom();
  try {
    const card = { instanceId: 'slime-details-test', waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D' };
    const game = {
      waifuCollection: [card],
      waifuEquipment: new WaifuEquipmentManager({ collection: [card], equippedIds: [card.instanceId] }),
      skinManager: { getSelectedSkin: () => 'skin_01', isSelectable: id => id === 'skin_2' }
    };
    const scene = { scale: { width: 390, height: 844 }, scene: { get: name => name === 'Game' ? game : null } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('profile');
    ui.activePanel.setPage(2);
    const panel = ui.activePanel;
    const slot = panel.waifuEquipSlots.children[0];
    const detailsButton = findByClass(slot, 'html-game-ui__waifu-equip-details-button');
    assert.ok(detailsButton, 'cada carta equipada oferece o botão DETALHES');
    detailsButton.click();
    assert.equal(panel.waifuEquipSlots.hidden, true);
    assert.equal(panel.waifuEquipDetails.hidden, false);
    assert.equal(findByClass(panel.waifuEquipDetails, 'html-game-ui__waifu-equip-details-title').textContent, 'Donzela Slime');
    assert.ok(findAllByClass(panel.waifuEquipDetails, 'html-game-ui__waifu-equip-detail-item').length > 0);
    assert.ok(findAllByClass(panel.waifuEquipDetails, 'html-game-ui__waifu-equip-detail-description').length > 0);
    findByClass(panel.waifuEquipDetails, 'html-game-ui__waifu-equip-details-back').click();
    assert.equal(panel.waifuEquipDetails.hidden, true);
    assert.equal(panel.waifuEquipSlots.hidden, false);
    ui.destroy();
  } finally { dom.restore(); }
});

test('camada de moldura usa a qualidade da instância sem alterar a arte original', () => {
  const dom = installFakeDom();
  try {
    const game = {
      waifuCollection: [
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D', instanceId: 'slime-d' },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'D', instanceId: 'slime-d-copy' },
        { waifuId: 'slime-maiden', name: 'Donzela Slime', quality: 'S', instanceId: 'slime-s' }
      ]
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: name => name === 'Game' ? game : null } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('waifus');
    const tiles = findAllByClass(ui.activePanel.cardGallery.gallery, 'html-game-ui__card-tile');
    assert.equal(tiles.length, 2, 'qualidades distintas formam pilhas distintas');
    const originals = tiles.map(tile => findByClass(tile, 'html-game-ui__card-image'));
    assert.ok(originals.every(image => image.src.endsWith('/card_slime.webp')));
    const seals = tiles.map(tile => findByClass(tile, 'html-game-ui__waifu-card-quality-symbol'));
    assert.ok(seals.every(Boolean), 'cada carta recebe somente o símbolo correspondente à sua qualidade');
    assert.ok(seals[0].src.endsWith('/simbolo_qualidade_D.webp'));
    assert.ok(seals[1].src.endsWith('/simbolo_qualidade_S.webp'));
    assert.ok(tiles.every(tile => findByClass(tile, 'html-game-ui__waifu-card-frame') === null));
    ui.destroy();
  } finally { dom.restore(); }
});

test('coleção waifu usa o painel 1440x2160 e preserva a proporção 2:3 das cartas', () => {
  const css = readHtmlGameUICss();
  const ui = readHtmlGameUISource();
  const layout = css.slice(css.lastIndexOf('/* Coleção de waifus — painel vertical 1440×2160'));
  assert.ok(readFileSync(new URL('../src/ui/core/PanelRegistry.js', import.meta.url), 'utf8').includes('Painel_1440x2160.webp'));
  assert.ok(layout.includes('aspect-ratio: 2 / 3'));
  assert.ok(layout.includes('object-fit: contain'), 'fundo preto opaco do painel é neutralizado');
  assert.ok(layout.includes('inset: var(--panel-content-inset, 15% 10% 16%)'));
  assert.ok(layout.includes('grid-template-columns: repeat(var(--card-grid-max-columns, 3), minmax(0, 1fr))'));
  assert.ok(layout.includes('grid-template-rows: repeat(2, max-content)'));
  assert.ok(layout.includes('flex: 0 0 auto'));
  assert.ok(layout.includes('height: auto'));
  assert.ok(layout.includes('position: static'));
  assert.ok(layout.includes('flex: 0 0 22px'));
  assert.ok(css.includes('.html-game-ui__waifu-card-quality-symbol'));
});


test('frente da carta não desenha moldura retangular externa à arte', () => {
  const css = readHtmlGameUICss();
  const selector = ':is(.html-game-ui__panel--bestiary, .html-game-ui__panel--waifus) .html-game-ui__card-face--front';
  const index = css.lastIndexOf(selector);
  const blockStart = css.indexOf('{', index);
  const blockEnd = css.indexOf('}', blockStart);
  const face = index >= 0 && blockStart >= 0 && blockEnd >= 0 ? css.slice(blockStart + 1, blockEnd) : '';
  assert.match(face, /border:\s*0/);
  assert.match(face, /border-radius:\s*0/);
  assert.match(face, /background:\s*transparent/);
  assert.match(face, /box-shadow:\s*none/);
});


test('Bestiário não mostra moldura externa nem nome duplicado abaixo da carta', () => {
  const dom = installFakeDom();
  try {
    const scene = { scale: { width: 960, height: 540 }, scene: { get: () => null } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('bestiary');
    const monstersCategory = findByClass(ui.activePanel.node, 'html-game-ui__bestiary-monsters');
    assert.ok(monstersCategory, 'o Bestiário começa pela seleção de categorias');
    monstersCategory.click();
    const gallery = ui.activePanel.cardGallery;
    const tiles = findAllByClass(gallery.gallery, 'html-game-ui__card-tile');
    assert.equal(tiles.length, 4);
    const slimeTile = tiles[0];
    assert.equal(findByClass(slimeTile, 'html-game-ui__card-name'), null);
    assert.equal(slimeTile.getAttribute('aria-label'), 'Carta de Slime');
    const slimeArt = findByClass(slimeTile, 'html-game-ui__waifu-card-art');
    assert.ok(slimeArt);
    assert.equal(slimeArt.getAttribute('data-presentation'), 'encyclopedia');
    assert.equal(findByClass(slimeTile, 'html-game-ui__waifu-card-inscription-name'), null);
    assert.equal(findByClass(slimeTile, 'html-game-ui__monster-card-inscription'), null);

    const orcTile = tiles[1];
    assert.equal(orcTile.getAttribute('aria-label'), 'Carta de Orc');
    assert.equal(findByClass(orcTile, 'html-game-ui__waifu-card-inscription-name'), null);
    orcTile.click();
    const flip = findByClass(gallery.gallery, 'html-game-ui__card-flip');
    assert.ok(flip);
    assert.ok(findByClass(flip, 'html-game-ui__card-face--front'), 'a frente da carta existe no DOM; sua ausência visual é garantida pelo CSS');
    assert.match(flip.getAttribute('aria-label'), /Mostrar verso da carta de Orc/);
    assert.equal(findByClass(flip, 'html-game-ui__card-detail-title').textContent, 'Orc');
    ui.destroy();
  } finally { dom.restore(); }
});

test('cartas e botões não desenham molduras retangulares externas', () => {
  const css = readHtmlGameUICss();
  const rule = selector => {
    const index = css.indexOf(selector);
    const start = css.indexOf('{', index);
    const end = css.indexOf('}', start);
    return index >= 0 && start >= 0 && end >= 0 ? css.slice(start + 1, end) : '';
  };
  const waifuArt = rule('.html-game-ui__waifu-card-art {');
  const inscriptionCss = readFileSync(new URL('../src/ui/styles/html-game-ui/house-inventory.css', import.meta.url), 'utf8');
  const inscriptionIndex = inscriptionCss.indexOf('.html-game-ui__waifu-card-inscription {');
  const inscriptionStart = inscriptionCss.indexOf('{', inscriptionIndex);
  const inscriptionEnd = inscriptionCss.indexOf('}', inscriptionStart);
  const inscription = inscriptionCss.slice(inscriptionStart + 1, inscriptionEnd);
  const cardTile = rule('.html-game-ui__card-tile {');
  const categoryButton = rule('.html-game-ui__panel--waifus .html-game-ui__bestiary-categories .html-game-ui__button');
  const statueCss = readFileSync(new URL('../src/ui/styles/html-game-ui/statue-exchange.css', import.meta.url), 'utf8');
  const statueIndex = statueCss.indexOf('.html-game-ui__statue-exchange-button {');
  const statueStart = statueCss.indexOf('{', statueIndex);
  const statueEnd = statueCss.indexOf('}', statueStart);
  const statueButton = statueCss.slice(statueStart + 1, statueEnd);
  for (const [name, declarations] of [['arte compartilhada', waifuArt], ['inscrição compartilhada', inscription], ['carta', cardTile], ['botão de categoria', categoryButton], ['botão da estátua', statueButton]]) {
    assert.ok(declarations, name + ' precisa ter uma regra de estilo');
    const border = declarations.match(/border:\s*([^;]+);/)?.[1]?.trim();
    assert.ok(!border || ['0', '0px', 'none'].includes(border), name + ' não deve desenhar uma borda externa');
  }
  assert.match(waifuArt, /overflow:\s*hidden/);
  assert.match(inscription, /left:\s*8%/);
  assert.match(inscription, /right:\s*8%/);
  assert.match(inscription, /bottom:\s*2\.2%/);
  assert.match(cardTile, /border-radius:\s*0/);
  assert.match(statueButton, /box-shadow:\s*none/);
});

test('tile do bestiário não recebe moldura retangular externa', () => {
  const css = readHtmlGameUICss();
  const layout = css.slice(css.lastIndexOf('/* Bestiário: somente a arte'));
  assert.match(layout, /\.html-game-ui__panel--bestiary \.html-game-ui__card-tile\s*\{[^}]*border:\s*0/s);
  assert.match(layout, /\.html-game-ui__panel--bestiary \.html-game-ui__card-name\s*\{\s*display:\s*none/s);
  assert.match(layout, /\.html-game-ui__card-flip\s*\{[^}]*font-size:\s*0/s);
});


test('verso do bestiário organiza título, status e atributos sem sobreposição', () => {
  const css = readHtmlGameUICss();
  const layout = css.slice(css.lastIndexOf('/* Bestiário: verso com hierarquia'));
  assert.match(layout, /card-face--back\s*\{[^}]*justify-content:\s*flex-start/s);
  assert.match(layout, /card-detail-title\s*\{[^}]*flex:\s*0 0 auto/s);
  assert.match(layout, /card-back-subtitle\s*\{[^}]*margin:\s*0 0 12px/s);
  assert.match(layout, /card-stats\s*\{[^}]*line-height:\s*1\.35/s);
  assert.match(layout, /card-detail-hint-text\s*\{\s*display:\s*none/s);
});


test('gestos horizontais dos painéis e cartas usam limiar mais sensível', () => {
  const ui = readHtmlGameUISource();
  const gallery = readFileSync(new URL('../src/ui/cards/CardGallery.js', import.meta.url), 'utf8');
  const css = readHtmlGameUICss();
  assert.ok(ui.includes('Math.abs(deltaX) < 18'), 'painéis respondem a arrastes a partir de 18px');
  assert.ok(ui.includes('Math.abs(deltaY) * 1.05'), 'painéis mantêm preferência por gesto horizontal');
  assert.ok(gallery.includes('Math.abs(dx) >= 16'), 'cartas respondem a arrastes a partir de 16px');
  assert.ok(gallery.includes('Math.abs(dy) * 1.05'), 'cartas mantêm proteção contra gesto vertical');
  const flipRule = css.match(/:is\(\.html-game-ui__panel--bestiary, \.html-game-ui__panel--waifus\) \.html-game-ui__card-flip\s*\{([^}]*)\}/s)?.[1] || '';
  assert.match(flipRule, /touch-action:\s*pan-y/);
});


test('descrições usam fonte legível e o título do verso não colide com o subtítulo', () => {
  const css = readHtmlGameUICss();
  const layout = css.slice(css.lastIndexOf('/* Descrições: tamanho reforçado'));
  assert.match(layout, /\.html-game-ui__card-description,[\s\S]*?font-size:\s*clamp\(14px,\s*3\.1vw,\s*16px\)/);
  assert.match(layout, /\.html-game-ui__card-detail-title\s*\{[^}]*flex:\s*0 0 auto/s);
  assert.match(layout, /\.html-game-ui__card-detail-title\s*\{[^}]*line-height:\s*1\.35/s);
  assert.match(layout, /\.html-game-ui__card-back-subtitle\s*\{[^}]*margin:\s*0 0 3px/s);
  assert.match(layout, /\.html-game-ui__card-face--back\s*\{[^}]*overflow-y:\s*auto/s);
});


test('menu chama a coleção de cartas de Jaula sem alterar a chave interna do painel', () => {
  const source = readHtmlGameUISource();
  assert.match(source, /\['Jaula','waifus'\]/);
  assert.doesNotMatch(source, /\['Waifus','waifus'\]/);
});

test('Casa usa a mesma configuração vertical da Jaula e mantém células individuais 2:3', () => {
  const registry = readFileSync(new URL('../src/ui/core/PanelRegistry.js', import.meta.url), 'utf8');
  const css = readHtmlGameUICss();
  const house = registry.match(/house:\s*\{([\s\S]*?)\n  \}/)?.[1] || '';
  const jaula = registry.match(/waifus:\s*\{([\s\S]*?)\n  \}/)?.[1] || '';
  assert.match(house, /className: 'html-game-ui__panel--vertical html-game-ui__panel--waifus'/);
  assert.match(house, /frameAsset: asset\('assets\/ui\/panels\/Painel_1440x2160\.webp'\)/);
  assert.match(house, /grid: \{ minColumnWidth: 68, maxColumns: 3, gap: 10 \}/);
  assert.match(jaula, /grid: \{ minColumnWidth: 68, maxColumns: 3, gap: 10 \}/);
  assert.match(css, /\.html-game-ui__panel--waifus \.html-game-ui__house-slot\s*\{[^}]*aspect-ratio: 2 \/ 3/s);
  assert.match(css, /\.html-game-ui__panel--waifus \.html-game-ui__house-grid\s*\{[^}]*overflow-y: auto/s);
  assert.match(css, /\.html-game-ui__panel--waifus \.html-game-ui__house-add\s*\{[^}]*background: rgba\(116,73,37,\.16\)/s);
});


test('a Casa não repete a qualidade em texto: o símbolo é seu único indicador visual', () => {
  const source = readHtmlGameUISource();
  assert.doesNotMatch(source, /Qualidade |quality\.name|qualityMultiplier/);
  assert.match(source, /Intimidade Nv[.]/);
});


test('detalhes da carta na Casa exibem valores-base e bônus de intimidade em campos separados', () => {
 const source = readFileSync(new URL('../src/ui/HtmlPanel.js', import.meta.url), 'utf8');
 const css = readHtmlGameUICss();
 assert.match(source,/html-game-ui__house-action-skills/);
 assert.match(source,/html-game-ui__house-action-skill-base/);
 assert.match(source,/html-game-ui__house-action-skill-bonus/);
 assert.match(source,/const base = scaleWaifuBaseValue\(ability\.damage, qualityId\);[\s\S]*?getIntimacyScaledValue\(base, ability\.intimacyDamagePerLevel, intimacy\.level\)/);
 assert.match(css,/html-game-ui__house-action-skill-bonus[\s\S]*?color:\s*#65D9FF/);
});

test('painel de detalhes da carta na Casa renderiza habilidade, passivas e ações', () => {
  const dom = installFakeDom();
  try {
    const card = { instanceId: 'slime-house-test', waifuId: 'slime-maiden', name: 'Donzela Slime', level: 1, quality: 'D' };
    const game = {
      waifuHouse: { getSlots: () => [{ slotId: 0, instanceId: card.instanceId, card }] },
      waifuIntimacy: { getProgress: () => ({ level: 16, experience: 0, experienceToNextLevel: 100, interactions: 0 }) }
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: name => name === 'Game' ? game : null } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('house');
    const panel = ui.activePanel;
    panel.houseActionSlot = 0;
    panel.houseMode = 'actions';
    panel.renderHouse();

    assert.ok(findByClass(panel.node, 'html-game-ui__house-action-summary'));
    assert.ok(findByClass(panel.node, 'html-game-ui__house-action-skills'));
    assert.equal(findAllByClass(panel.node, 'html-game-ui__house-action-skill').length, 3);
    assert.ok(findByClass(panel.node, 'html-game-ui__house-action-skill-meta'));
    assert.ok(findByClass(panel.node, 'html-game-ui__house-action-buttons'));
    ui.destroy();
  } finally {
    dom.restore();
  }
});

test('renderização dos detalhes não usa métodos de Array em HTMLCollection', () => {
  const source = readFileSync(new URL('../src/ui/HtmlPanel.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /\.children\.(?:at|map|filter|find|forEach)\(/);
  assert.match(source, /const activeSkill = appendSkill\([\s\S]*?activeSkill\.append\(/);
});

test('inventário mostra apenas rosa e quantidade até selecionar o item; detalhes aparecem sem caixas', () => {
  const dom = installFakeDom();
  let ui;
  try {
    const game = {
      itemInventory: { getQuantity: id => id === 'rose' ? 76 : 0 },
      waifuHouse: { getSlots: () => [{ slotId: 0, instanceId: 'slime-house', card: { instanceId: 'slime-house', waifuId: 'slime-maiden', name: 'Donzela Slime' } }] },
      giveGiftToWaifu: () => ({ changed: true })
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: name => name === 'Game' ? game : null } };
    ui = new HtmlGameUI(scene);
    ui.openPanel('inventory');
    const panel = ui.activePanel;
    assert.equal(findByClass(panel.node, 'html-game-ui__panel-back'), null);
    assert.equal(findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-hint'), null);
    assert.equal(findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-details'), null);
    const rose = findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-item');
    assert.equal(findByClass(rose, 'html-game-ui__inventory-item-icon').textContent, '🌹');
    assert.equal(findByClass(rose, 'html-game-ui__inventory-item-quantity').textContent, '76');
    rose.click();
    const details = findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-details');
    assert.ok(details);
    assert.equal(findByClass(details, 'html-game-ui__inventory-item-description').textContent, 'Dê de presente a uma waifu e ganhe 1 EXP de intimidade.');
    assert.equal(findByClass(details, 'html-game-ui__inventory-use'), null);
    assert.equal(details.children.length, 1, 'detalhes exibem somente a descrição');
    findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-item').click();
    assert.equal(findByClass(panel.inventoryPanel.inventoryList, 'html-game-ui__inventory-details'), null);
    ui.openPanel('waifus');
    assert.equal(findByClass(ui.activePanel.node, 'html-game-ui__panel-back'), null);
    ui.destroy();
  } finally { ui?.destroy(); dom.restore(); }
});
test('intimidade remove interação, mantém rosa com uso e conserva navegação de retorno da Casa', () => {
  const dom = installFakeDom();
  try {
    const card = { instanceId: 'slime-intimacy-ui', waifuId: 'slime-maiden', name: 'Donzela Slime', level: 1, quality: 'D' };
    const game = {
      waifuHouse: { getSlots: () => [{ slotId: 0, instanceId: card.instanceId, card }] },
      waifuIntimacy: { getProgress: () => ({ level: 26, experience: 25, experienceToNextLevel: 100 }) },
      itemInventory: { getQuantity: id => id === 'rose' ? 74 : 0 },
      giveGiftToWaifu: () => ({ changed: true })
    };
    const scene = { scale: { width: 960, height: 540 }, scene: { get: name => name === 'Game' ? game : null } };
    const ui = new HtmlGameUI(scene);
    ui.openPanel('house');
    const panel = ui.activePanel;
    panel.houseActionSlot = 0;
    panel.houseMode = 'intimacy';
    panel.renderHouse();
    assert.ok(findByClass(panel.node, 'html-game-ui__panel-back'));
    assert.equal(findByClass(panel.node, 'html-game-ui__intimacy-section-title').textContent, 'PRESENTES');
    assert.equal(findByClass(panel.node, 'html-game-ui__intimacy-interact'), null);
    assert.equal(findByClass(panel.node, 'html-game-ui__intimacy-help'), null);
    assert.equal(findByClass(panel.node, 'html-game-ui__house-cancel'), null);
    assert.equal(findByClass(panel.node, 'html-game-ui__intimacy-rose-icon').textContent, '🌹');
    assert.equal(findByClass(panel.node, 'html-game-ui__intimacy-rose-count').textContent, '74');
    assert.ok(findByClass(panel.node, 'html-game-ui__intimacy-use'));
    ui.destroy();
  } finally { dom.restore(); }
});


test('painel da estátua mantém título separado da carta e hierarquia tipográfica', () => {
  const panelCss = readFileSync(new URL('../src/ui/styles/html-game-ui/statue-exchange.css', import.meta.url), 'utf8');
  const rewardStart = panelCss.indexOf('.html-game-ui__statue-exchange-reward > .html-game-ui__waifu-card-art {');
  const rewardEnd = panelCss.indexOf('}', rewardStart);
  const reward = panelCss.slice(rewardStart, rewardEnd);
  assert.ok(reward.includes('height: auto'));
  assert.ok(reward.includes('aspect-ratio: 2 / 3'));
  assert.ok(!reward.includes('height: 100%'));
  assert.ok(panelCss.includes('width: clamp(104px, 29vw, 132px)'));
  assert.ok(panelCss.includes('Cormorant Garamond'));
  assert.ok(panelCss.includes('grid-template-rows: min-content min-content min-content min-content min-content'));
});

