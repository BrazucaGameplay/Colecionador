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
  assert.equal(player.toSaveData().stats.attack,5);
  player.setWaifuPassiveModifiers({});
  assert.equal(player.stats.attack,5);
  assert.equal(player.stats.maxHealth,100);
});

test('as cinco qualidades possuem moldura e selo D/C/B/A/S próprios', () => {
  const expected = {
    D: ['rank1_moldura.webp', 'simbolo_raridade_D.webp'],
    C: ['rank2_moldura.webp', 'simbolo_qualidade_C.webp'],
    B: ['moldura_rank3.webp', 'simbolo_qualidade_B.webp'],
    A: ['moldura_rank4.webp', 'simbolo_qualidade_A.webp'],
    S: ['moldura_rank5.webp', 'simbolo_qualidade_S.webp']
  };
  for (const [id, [frame, symbol]] of Object.entries(expected)) {
    assert.ok(WAIFU_QUALITIES[id].frameAsset.endsWith(frame));
    assert.ok(WAIFU_QUALITIES[id].symbolAsset.endsWith(symbol));
  }
});

test('as cinco molduras WebP têm canal alfa real e transparência declarada', () => {
  const files = [
    'rank1_moldura.webp',
    'rank2_moldura.webp',
    'moldura_rank3.webp',
    'moldura_rank4.webp',
    'moldura_rank5.webp'
  ];
  for (const file of files) {
    const bytes = readFileSync(new URL('../public/assets/cards/waifus/frames/' + file, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', file + ': contêiner RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file + ': formato WebP');
    let offset = 12;
    let extended = false;
    let alphaChunk = false;
    let alphaFlag = false;
    let width = 0;
    let height = 0;
    while (offset + 8 <= bytes.length) {
      const type = bytes.toString('ascii', offset, offset + 4);
      const size = bytes.readUInt32LE(offset + 4);
      const data = offset + 8;
      if (type === 'VP8X') {
        extended = true;
        alphaFlag = (bytes[data] & 0x10) !== 0;
        width = 1 + bytes.readUIntLE(data + 4, 3);
        height = 1 + bytes.readUIntLE(data + 7, 3);
      }
      if (type === 'ALPH') alphaChunk = true;
      offset = data + size + (size % 2);
    }
    assert.ok(extended, file + ': WebP extended');
    assert.ok(alphaFlag, file + ': flag alfa VP8X');
    assert.ok(alphaChunk, file + ': chunk ALPH');
    assert.ok(height > 0 && Math.abs(width / height - 2 / 3) < 0.01, file + ': proporção 2:3');
  }
});


test('composição da carta sobrepõe moldura à arte centralizada sem exigir janela alfa', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const art = css.match(/\.html-game-ui__waifu-card-art > \.html-game-ui__card-image,[\s\S]*?\{([^}]*)\}/)?.[1] || '';
  const frame = css.match(/\.html-game-ui__waifu-card-frame\s*\{([^}]*)\}/)?.[1] || '';
  assert.match(art, /object-fit:\s*cover/);
  assert.match(art, /object-position:\s*center/);
  assert.match(art, /z-index:\s*0/);
  assert.match(frame, /position:\s*absolute/);
  assert.match(frame, /inset:\s*0/);
  assert.match(frame, /object-fit:\s*fill/);
  assert.match(frame, /z-index:\s*1/);
});


test('Donzela Slime usa o retrato atualizado presente no bundle', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(slime.cardAsset, 'assets/cards/waifus/carta_slime.webp');
  assert.equal(existsSync(new URL('../public/' + slime.cardAsset, import.meta.url)), true);
});


test('arte da waifu e moldura mantêm a mesma escala de origem e a arte fica centralizada', () => {
  const css = readFileSync(new URL('../src/ui/styles/html-game-ui.css', import.meta.url), 'utf8');
  const layer = css.slice(css.lastIndexOf('/* Cartas waifu:'));
  const image = layer.match(/\.html-game-ui__waifu-card-art > \.html-game-ui__card-image,[\\s\\S]*?\\{([^}]*)\\}/)?.[1] || '';
  assert.match(image, /top:\\s*50%/);
  assert.match(image, /left:\\s*50%/);
  assert.match(image, /width:\\s*72\\.704918%/);
  assert.match(image, /height:\\s*76\\.775956%/);
  assert.match(image, /translate\\(-50%,\\s*-50%\\)/);
  assert.match(image, /object-fit:\\s*fill/);
});
