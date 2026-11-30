import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { WAIFU_CATALOG, validateWaifuDefinition } from '../src/data/waifus/catalog.js';
import { WAIFU_QUALITIES } from '../src/data/waifus/classification.js';
import { aggregatePassiveAbilities } from '../src/systems/waifus/WaifuAbilitySystem.js';
import Player from '../src/entities/Player.js';

test('Donzela Slime segue o contrato de uma habilidade, até cinco passivas e uma skin', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(validateWaifuDefinition(slime), true);
  assert.equal(slime.passiveAbilities.length, 2);
  assert.deepEqual(slime.passiveAbilities.map(item => [item.effect.stat,item.effect.mode,item.effect.value]), [['maxHealth','flat',100],['defense','flat',5]]);
  assert.equal(slime.activeAbility.id, 'blue-slime-projectile');
  assert.deepEqual({damage:slime.activeAbility.damage,cooldownMs:slime.activeAbility.cooldownMs,energyCost:slime.activeAbility.energyCost}, {damage:10,cooldownMs:10000,energyCost:10});
  assert.equal(slime.activeAbility.description, 'Dano: 10 | Recarga: 10 s | Energia: 10');
  assert.equal(slime.passiveAbilities[0].description, 'Vida máxima: +100');
  assert.equal(slime.passiveAbilities[1].description, 'Defesa: +5');
  assert.equal(slime.skin.id, 'slime-skin-transformation');
  const six = Array.from({length:6},(_,i)=>({id:String(i),name:'P',effect:{stat:'attack',mode:'flat',value:1}}));
  assert.equal(validateWaifuDefinition({id:'invalid',passiveAbilities:six}), false);
  assert.equal(validateWaifuDefinition({id:'invalid',passiveAbilities:[{id:'x',name:'P',effect:{stat:'unknown',mode:'flat',value:1}}]}), false);
});

test('agregador soma passivas planas, percentuais e escala por nível', () => {
  const cards = [{waifuId:'a',level:3},{waifuId:'b',level:1}];
  const definitions = {
    a:{passiveAbilities:[{effect:{stat:'attack',mode:'flat',value:2,perLevel:1}},{effect:{stat:'attack',mode:'percent',value:5}}]},
    b:{passiveAbilities:[{effect:{stat:'attack',mode:'flat',value:1}}]}
  };
  assert.deepEqual(aggregatePassiveAbilities(cards,id=>definitions[id]),{attack:{flat:5,percent:5}});
});

test('passivas da Donzela Slime aplicam +100 de vida máxima e +5 de defesa ao jogador', () => {
  const modifiers = aggregatePassiveAbilities([{waifuId:'slime-maiden',level:1}]);
  assert.deepEqual(modifiers,{maxHealth:{flat:100,percent:0},defense:{flat:5,percent:0}});
  const player = new Player();
  player.setWaifuPassiveModifiers(modifiers);
  assert.equal(player.maxHealth,200);
  assert.equal(player.stats.maxHealth,200);
  assert.equal(player.stats.defense,5);
  player.setWaifuPassiveModifiers({});
  assert.equal(player.maxHealth,100);
  assert.equal(player.stats.defense,0);
});

test('Player aplica passivas temporárias sem gravá-las nos atributos-base', () => {
  const player = new Player();
  player.setWaifuPassiveModifiers({attack:{flat:2,percent:10},maxHealth:{flat:20,percent:0}});
  assert.ok(Math.abs(player.stats.attack-7.7)<1e-10);
  assert.equal(player.stats.maxHealth,120);
  assert.equal(player.baseStats.attack,5);
  assert.deepEqual(player.toSaveData().attributes,{strength:0,vitality:0,agility:0,innerPower:0});
  player.setWaifuPassiveModifiers({});
  assert.equal(player.stats.attack,5);
  assert.equal(player.stats.maxHealth,100);
});

test('as cinco qualidades apontam somente para os símbolos oficiais', () => {
  const expected = { D:'simbolo_qualidade_D.webp', C:'simbolo_qualidade_C.webp', B:'simbolo_qualidade_B.webp', A:'simbolo_qualidade_A.webp', S:'simbolo_qualidade_S.webp' };
  for (const [id, filename] of Object.entries(expected)) {
    assert.ok(WAIFU_QUALITIES[id].symbolAsset.endsWith(filename));
    assert.equal(Object.hasOwn(WAIFU_QUALITIES[id], 'frameAsset'), false);
    assert.equal(existsSync(new URL('../public/' + WAIFU_QUALITIES[id].symbolAsset, import.meta.url)), true);
  }
});

test('a carta final ocupa a caixa inteira e não recebe moldura adicional', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const layer = css.slice(css.lastIndexOf('/* Cartas waifu:'));
  const art = layer.match(/\.html-game-ui__waifu-card-art > \.html-game-ui__card-image,[\s\S]*?\{([^}]*)\}/)?.[1] || '';
  assert.match(art, /inset:\s*0/);
  assert.match(art, /width:\s*100%/);
  assert.match(art, /height:\s*100%/);
  assert.match(art, /object-fit:\s*contain/);
  assert.match(layer, /\.html-game-ui__waifu-card-quality-symbol/);
  assert.doesNotMatch(layer, /waifu-card-frame|waifu-card-rarity/);
});

test('Donzela Slime usa o retrato atualizado presente no bundle', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(slime.cardAsset, 'assets/cards/waifus/card_slime.webp');
  assert.equal(Object.hasOwn(slime, 'rarity'), false, 'a raridade fica incorporada à arte, não nos dados do jogo');
  assert.equal(existsSync(new URL('../public/' + slime.cardAsset, import.meta.url)), true);
});




test('a arte waifu recebe inscrição de nome e intimidade dentro da própria carta', () => {
  const source = readFileSync(new URL('../src/rendering/cards/WaifuCardLayers.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(slime.cardDisplayName, 'Waifu Slime');
  assert.match(source, /html-game-ui__waifu-card-inscription-name/);
  assert.match(source, /cardDisplayName/);
  assert.ok(source.includes("level.textContent = 'Intimidade Nv. ' + intimacyLevel;"));
  assert.match(css, /\\.html-game-ui__waifu-card-inscription\\s*\\{[^}]*position:\\s*absolute/s);
  assert.match(css, /\\.html-game-ui__waifu-card-inscription\\s*\\{[^}]*bottom:\\s*2\\.2%/s);
});
