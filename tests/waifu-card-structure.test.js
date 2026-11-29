import test from 'node:test';
import assert from 'node:assert/strict';
import { WAIFU_CATALOG, validateWaifuDefinition } from '../src/data/waifus/catalog.js';
import { aggregatePassiveAbilities } from '../src/systems/waifus/WaifuAbilitySystem.js';
import Player from '../src/entities/Player.js';

test('Donzela Slime segue o contrato de uma habilidade, até cinco passivas e uma skin', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(validateWaifuDefinition(slime), true);
  assert.equal(slime.passiveAbilities.length, 0);
  assert.equal(slime.activeAbility.id, 'blue-slime-projectile');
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

test('Player aplica passivas temporárias sem gravá-las nos atributos-base', () => {
  const player = new Player();
  player.setWaifuPassiveModifiers({attack:{flat:2,percent:10},maxHealth:{flat:20,percent:0}});
  assert.ok(Math.abs(player.stats.attack-7.7)<1e-10);
  assert.equal(player.stats.maxHealth,120);
  assert.equal(player.toSaveData().stats.attack,5);
  player.setWaifuPassiveModifiers({});
  assert.equal(player.stats.attack,5);
  assert.equal(player.stats.maxHealth,100);
});
