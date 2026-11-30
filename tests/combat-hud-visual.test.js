import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { WAIFU_CATALOG } from '../src/data/waifus/catalog.js';
import { readHtmlGameUICss, readHtmlGameUISource } from './helpers/html-game-ui-source.js';

test('HUD usa ícone específico da habilidade e não o retrato da carta', () => {
  const slime = WAIFU_CATALOG.find(item => item.id === 'slime-maiden');
  assert.equal(slime.activeAbility.icon, 'assets/ui/abilities/ability_slime.webp');
  assert.equal(existsSync(new URL('../public/' + slime.activeAbility.icon, import.meta.url)), true);
  const system = readFileSync(new URL('../src/systems/waifus/WaifuAbilitySystem.js', import.meta.url), 'utf8');
  assert.ok(system.includes('icon: ability.icon ||'));
});

test('HUD mantém o símbolo único de espada e o anel usa o progresso real do autoataque', () => {
  const source = readHtmlGameUISource();
  const css = readHtmlGameUICss();
  assert.ok(source.includes("createElementNS('http://www.w3.org/2000/svg', 'svg')"));\n  assert.ok(source.includes('html-game-ui__auto-attack-sword'));
  assert.ok(source.includes("setProperty('--cooldown-progress', String(progress))"));
  assert.ok(css.includes('.html-game-ui__auto-attack'));
  assert.ok(css.includes('var(--cooldown-progress, 1)'));
});

test('inscrição da carta amplia o nome e associa a cor à qualidade D/C/B/A/S', () => {
  const css = readHtmlGameUICss();
  for (const quality of ['D','C','B','A','S']) {
    assert.ok(css.includes('data-quality="' + quality + '"'));
  }
  assert.ok(css.includes('font-size: clamp(9px, 5.2cqw, 21px)'));
});
