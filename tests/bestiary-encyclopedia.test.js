import test from 'node:test';
import assert from 'node:assert/strict';
import CardGallery from '../src/ui/cards/CardGallery.js';
import HtmlPanel from '../src/ui/HtmlPanel.js';
import { getPanelDefinition } from '../src/ui/core/PanelRegistry.js';
import { getBestiaryCatalog } from '../src/data/bestiary/index.js';
import { WAIFU_CATALOG } from '../src/data/waifus/catalog.js';
import { installFakeDom } from './helpers/fake-dom.js';

function openCard(host, index = 0) {
  const cards = host.querySelectorAll('.html-game-ui__card-tile');
  assert.ok(cards[index], 'carta esperada deve existir');
  cards[index].click();
  const back = host.querySelector('.html-game-ui__card-face--back');
  assert.ok(back, 'verso da carta deve ser renderizado');
  return back;
}

test('Bestiário apresenta habilidades do Boss com texto enciclopédico, sem valores de combate', () => {
  const dom = installFakeDom();
  let gallery;
  try {
    const host = dom.document.createElement('div');
    dom.root.append(host);
    gallery = new CardGallery(host, { category: 'bosses', encyclopedia: true });
    const back = openCard(host);
    const text = back.textContent;
    assert.match(text, /Concentra energia no solo/);
    assert.match(text, /abandona a cautela/);
    assert.doesNotMatch(text, /2 segundos|3 metros|3 segundos|8 segundos|40%|50%/);
    assert.equal(back.querySelector('.html-game-ui__card-stats'), null);
  } finally {
    gallery?.destroy();
    dom.restore();
  }
});

test('Bestiário não exibe atributos numéricos das espécies', () => {
  const dom = installFakeDom();
  let gallery;
  try {
    const host = dom.document.createElement('div');
    dom.root.append(host);
    const monsters = getBestiaryCatalog().monsters;
    for (const entry of monsters) {
      gallery?.destroy();
      gallery = new CardGallery(host, { entries: [entry], category: 'monsters', encyclopedia: true });
      const back = openCard(host);
      assert.equal(back.querySelector('.html-game-ui__card-stats'), null, entry.name);
      assert.doesNotMatch(back.textContent, /Vida máxima|Penetração|Velocidade de ataque|Ataque/);
    }
  } finally {
    gallery?.destroy();
    dom.restore();
  }
});

test('Bestiário de waifus usa descrições narrativas e não os valores configurados', () => {
  const dom = installFakeDom();
  let gallery;
  try {
    const host = dom.document.createElement('div');
    dom.root.append(host);
    const entries = WAIFU_CATALOG.map(card => ({ ...card, category: 'waifu' }));
    gallery = new CardGallery(host, {
      entries, category: 'waifus', encyclopedia: true, waifuPresentation: 'encyclopedia'
    });
    for (let index = 0; index < entries.length; index++) {
      if (index > 0) gallery.backToGallery();
      const back = openCard(host, index);
      const text = back.textContent;
      const card = WAIFU_CATALOG[index];
      if (card.activeAbility?.flavorDescription) assert.ok(text.includes(card.activeAbility.flavorDescription), card.name + ' habilidade ativa');
      for (const passive of card.passiveAbilities || []) {
        assert.ok(text.includes(passive.flavorDescription), card.name + ' ' + passive.name);
        if (passive.description) assert.ok(!text.includes(passive.description), card.name + ' não deve exibir descrição numérica operacional');
      }
      if (card.activeAbility?.description) assert.ok(!text.includes(card.activeAbility.description), card.name + ' não deve exibir descrição numérica operacional');
    }
  } finally {
    gallery?.destroy();
    dom.restore();
  }
});

test('HtmlPanel ativa o modo enciclopédico ao abrir a categoria Waifus do Bestiário', () => {
  const dom = installFakeDom();
  let gallery;
  try {
    const host = dom.document.createElement('div');
    dom.root.append(host);
    const panel = Object.create(HtmlPanel.prototype);
    panel.content = host;
    panel.definition = getPanelDefinition('bestiary');
    panel.updateBackButton = () => {};
    panel.openBestiaryCategory('waifus');
    gallery = panel.cardGallery;
    assert.equal(gallery.encyclopedia, true);
    const back = openCard(host);
    const hecathria = WAIFU_CATALOG[0];
    assert.ok(back.textContent.includes(hecathria.activeAbility.flavorDescription));
    for (const passive of hecathria.passiveAbilities) {
      assert.ok(back.textContent.includes(passive.flavorDescription));
      assert.ok(!back.textContent.includes(passive.description));
    }
    assert.ok(!back.textContent.includes(hecathria.activeAbility.description));
  } finally {
    gallery?.destroy();
    dom.restore();
  }
});


test('Bestiário apresenta descrições gerais de Orca e Azrathia sem função Tank', () => {
  const orca = WAIFU_CATALOG.find(card => card.id === 'orca');
  const azrathia = WAIFU_CATALOG.find(card => card.id === 'azrathia');
  assert.ok(orca?.description?.trim());
  assert.ok(azrathia?.description?.trim());
  assert.equal(Object.hasOwn(azrathia, 'role'), false);

  const dom = installFakeDom();
  let gallery;
  try {
    const host = dom.document.createElement('div');
    dom.root.append(host);
    gallery = new CardGallery(host, {
      entries: [orca, azrathia].map(card => ({ ...card, category: 'waifu' })),
      category: 'waifus',
      encyclopedia: true,
      waifuPresentation: 'encyclopedia'
    });
    const orcaBack = openCard(host, 0);
    assert.ok(orcaBack.textContent.includes(orca.description));
    assert.doesNotMatch(orcaBack.textContent, /FUNÇÃO|Tank/i);
    gallery.backToGallery();
    const azrathiaBack = openCard(host, 1);
    assert.ok(azrathiaBack.textContent.includes(azrathia.description));
    assert.doesNotMatch(azrathiaBack.textContent, /FUNÇÃO|Tank/i);
  } finally {
    gallery?.destroy();
    dom.restore();
  }
});


test('Jaula exibe descrição e efeitos das passivas da Hécathria sem campos vazios', () => {
  const dom = installFakeDom();
  let gallery;
  try {
    const host = dom.document.createElement('div');
    dom.root.append(host);
    const hecathria = WAIFU_CATALOG.find(card => card.id === 'hecathria');
    gallery = new CardGallery(host, {
      entries: [{ ...hecathria, category: 'waifu' }], category: 'waifus', waifuPresentation: 'collection'
    });
    const back = openCard(host);
    const text = back.textContent;
    assert.ok(text.includes(hecathria.description));
    for (const passive of hecathria.passiveAbilities) assert.ok(text.includes(passive.valueDescription || passive.statusSummary || passive.description));
    assert.ok(text.includes(hecathria.activeAbility.flavorDescription));
    assert.ok(text.includes(hecathria.activeAbility.description));
  } finally {
    gallery?.destroy();
    dom.restore();
  }
});
