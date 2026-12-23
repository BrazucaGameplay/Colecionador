import { readHtmlGameUICss, readHtmlGameUISource } from './helpers/html-game-ui-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { WAIFU_CATALOG, validateWaifuDefinition, getWaifuDefinition } from '../src/data/waifus/catalog.js';
import { WAIFU_QUALITIES } from '../src/data/waifus/classification.js';
import { aggregatePassiveAbilities } from '../src/systems/abilities/PassiveModifierAggregator.js';
import AbilityRuntime from '../src/systems/abilities/AbilityRuntime.js';
import EffectRegistry from '../src/systems/abilities/EffectRegistry.js';
import TargetingResolver from '../src/systems/abilities/TargetingResolver.js';
import WaifuEquipmentManager from '../src/systems/waifus/WaifuEquipmentManager.js';
import { getIntimacyScaledValue } from '../src/data/waifus/catalog.js';
import Player from '../src/entities/Player.js';

test('todas as cartas do catálogo cumprem o contrato de passivas de atributo ou declarativas', () => {
  for (const definition of WAIFU_CATALOG) assert.equal(validateWaifuDefinition(definition), true, definition.id);
});

test('Slime segue o contrato de uma habilidade, até cinco passivas e uma skin', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(validateWaifuDefinition(slime), true);
  assert.equal(slime.passiveAbilities.length, 2);
  assert.deepEqual(slime.passiveAbilities.map(item => [item.effect.stat,item.effect.mode,item.effect.value]), [['maxHealth','flat',100],['defense','flat',5]]);
  assert.equal(slime.activeAbility.id, 'blue-slime-projectile');
  assert.deepEqual({damage:slime.activeAbility.damage,cooldownMs:slime.activeAbility.cooldownMs,energyCost:slime.activeAbility.energyCost}, {damage:10,cooldownMs:10000,energyCost:10});
  assert.equal(slime.activeAbility.damage, 10);
  assert.equal(slime.activeAbility.intimacyDamagePerLevel, 1);
  assert.equal(slime.passiveAbilities[0].effect.intimacyPerLevel, 5);
  assert.equal(slime.passiveAbilities[1].effect.intimacyPerLevel, 0.5);
  assert.equal(slime.skin.id, 'slime-skin-transformation');
  const six = Array.from({length:6},(_,i)=>({id:String(i),name:'P',effect:{stat:'attack',mode:'flat',value:1}}));
  assert.equal(validateWaifuDefinition({id:'invalid',passiveAbilities:six}), false);
  assert.equal(validateWaifuDefinition({id:'invalid',passiveAbilities:[{id:'x',name:'P',effect:{stat:'unknown',mode:'flat',value:1}}]}), false);
});

test('agregador soma passivas planas, percentuais e escala por nível', () => {
  const cards = [{waifuId:'a',instanceId:'a-1'},{waifuId:'b',instanceId:'b-1'}];
  const definitions = {
    a:{passiveAbilities:[{effect:{stat:'attack',mode:'flat',value:2,intimacyPerLevel:1}},{effect:{stat:'attack',mode:'percent',value:5}}]},
    b:{passiveAbilities:[{effect:{stat:'attack',mode:'flat',value:1}}]}
  };
  assert.deepEqual(aggregatePassiveAbilities(cards,id=>definitions[id],id=>id==='a-1'?3:1),{attack:{flat:5,percent:5}});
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
  const css = readHtmlGameUICss();
  const layer = css.slice(css.lastIndexOf('/* Cartas waifu:'));
  const art = layer.match(/\.html-game-ui__waifu-card-art > \.html-game-ui__card-image,[\s\S]*?\{([^}]*)\}/)?.[1] || '';
  assert.match(art, /inset:\s*0/);
  assert.match(art, /width:\s*100%/);
  assert.match(art, /height:\s*100%/);
  assert.match(art, /object-fit:\s*contain/);
  assert.match(layer, /\.html-game-ui__waifu-card-quality-symbol/);
  assert.doesNotMatch(layer, /waifu-card-frame|waifu-card-rarity/);
});

test('Slime usa a arte WebP oficial presente no bundle', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(slime.name, 'Slime');
  assert.equal(slime.cardAsset, 'assets/cards/waifus/card_slime.webp');
  assert.equal(slime.rarity, 'Comum', 'a raridade fixa da waifu fica registrada no catálogo');
  assert.equal(existsSync(new URL('../public/' + slime.cardAsset, import.meta.url)), true);
});




test('a arte waifu mantém o nome na inscrição e posiciona intimidade no canto superior direito', () => {
  const source = readFileSync(new URL('../src/rendering/cards/WaifuCardLayers.js', import.meta.url), 'utf8');
  const css = readHtmlGameUICss();
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(slime.displaySpeciesName, 'Slime');
  assert.match(source, /html-game-ui__waifu-card-inscription-name/);
  assert.match(source, /html-game-ui__waifu-card-inscription-level/);
  assert.match(source, /aria-label', 'Intimidade nível '/);
  assert.match(source, /getWaifuCardDisplayName/);
  assert.match(source, /displaySpeciesName/);
  assert.doesNotMatch(source, /RARIDADE:/);
  assert.equal(slime.name, 'Slime');
  assert.equal(Object.hasOwn(slime, 'showInBestiary'), false);
  assert.ok(css.includes('.html-game-ui__waifu-card-inscription {'));
  assert.ok(css.includes('position: absolute; z-index: 2; left: 8%; right: 8%; bottom: 2.2%; height: 13.2%;'));
  assert.match(source, /wrapper\.append\(intimacy\)/);
  assert.match(source, /intimacy\.style\.boxShadow/);
  assert.ok(css.includes('top: 3cqw;'));
  assert.ok(css.includes('right: 3cqw;'));
  assert.ok(css.includes('min-width: 29cqw;'));
});


test('bônus de intimidade da Donzela Slime escala a partir do nível 2', () => {
  assert.deepEqual(getIntimacyScaledValue(10,1,16),{base:10,bonus:15,total:25});
  assert.deepEqual(getIntimacyScaledValue(100,5,16),{base:100,bonus:75,total:175});
  assert.deepEqual(getIntimacyScaledValue(5,.5,16),{base:5,bonus:7.5,total:12.5});
  assert.deepEqual(getIntimacyScaledValue(10,1,1),{base:10,bonus:0,total:10});
});
test('intimidade aumenta as passivas reais das cartas equipadas', () => {
  const modifiers=aggregatePassiveAbilities([{instanceId:'slime-16',waifuId:'slime-maiden',level:1}],undefined,id=>id==='slime-16'?16:1);
  assert.deepEqual(modifiers,{maxHealth:{flat:175,percent:0},defense:{flat:12.5,percent:0}});
  const player=new Player();player.setWaifuPassiveModifiers(modifiers);
  assert.equal(player.stats.maxHealth,275);assert.equal(player.stats.defense,12.5);
});
test('AbilityRuntime aplica o bônus de dano da intimidade na ativação', () => {
  const card = { instanceId: 'slime-16', waifuId: 'slime-maiden', name: 'Donzela Slime' };
  const equipment = new WaifuEquipmentManager({ collection: [card] });
  equipment.equip(card.instanceId);
  let launched = null;
  const registry = new EffectRegistry();
  registry.register('blue-slime-projectile', context => { launched = context; return true; });
  const runtime = new AbilityRuntime({
    equipment,
    getDefinition: getWaifuDefinition,
    getIntimacyLevel: () => 16,
    registry,
    targeting: new TargetingResolver(),
    services: {
      caster: { alive: true },
      energy: { current: () => 10, spend: () => true, restore: () => {} },
    }
  });
  assert.equal(runtime.activate('slime-16', { id: 'target', alive: true }, 0).changed, true);
  assert.equal(launched.ability.baseDamage, 10);
  assert.equal(launched.ability.intimacyBonus, 15);
  assert.equal(launched.ability.damage, 25);
  runtime.destroy();
  registry.destroy();
  equipment.destroy();
});

test('nome da carta cresce e acompanha a cor da qualidade D/C/B/A/S', () => {
  const css = readHtmlGameUICss();
  assert.ok(css.includes('font-size: clamp(8px, 5cqw, 20px);'));
  const expected = {
    D: '#D8E2F0',
    C: '#79D99B',
    B: '#78C7F2',
    A: '#C9A0F4',
    S: '#F4CF70'
  };
  for (const [quality, color] of Object.entries(expected)) {
    assert.ok(
      css.includes('.html-game-ui__waifu-card-art[data-quality="' + quality + '"] .html-game-ui__waifu-card-inscription-name { color: ' + color + '; }'),
      'a qualidade ' + quality + ' usa a cor própria no nome'
    );
  }
});
