import { readHtmlGameUICss, readHtmlGameUISource } from './helpers/html-game-ui-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readHtmlGameUICss();
const registry = readFileSync(new URL('../src/ui/core/PanelRegistry.js', import.meta.url), 'utf8');

test('menu principal usa painel CSS azul-marinho sem moldura raster', () => {
  const menu = css.match(/\.html-game-ui__panel--menu \{([\s\S]*?)\n\}/)?.[1] || '';
  assert.doesNotMatch(registry, /frameAsset:/);

  assert.match(menu, /width:\s*min\(560px/);
  assert.match(menu, /aspect-ratio:\s*1\.34/);
  assert.match(menu, /border:\s*1px solid rgba\(129,180,220/);
  assert.match(menu, /linear-gradient\(160deg, #101f35/);
  assert.match(menu, /max-height:\s*calc\(100% - 16px\)/);
});

test('FPS usa texto discreto sem criar uma caixa que cubra a navegação', () => {
  const fps = css.match(/\.html-game-ui__panel--menu \.html-game-ui__fps-button \{([\s\S]*?)\n\}/)?.[1] || '';

  assert.match(fps, /left:\s*14%/);
  assert.match(fps, /width:\s*20%/);
  assert.match(fps, /bottom:\s*17%/);
  assert.match(fps, /border-radius:\s*0/);
  assert.match(fps, /background:\s*transparent/);
  assert.match(fps, /box-shadow:\s*none/);
});

test('menu oferece contato direto com o suporte pelo e-mail oficial', () => {
  const source = readHtmlGameUISource();
  assert.ok(source.includes('FALAR COM SUPORTE'));
  assert.ok(source.includes('mailto:gambiarraworks@gmail.com'));
  assert.ok(source.includes('Suporte — Harem Paradise'));
  assert.ok(css.includes('grid-template-rows: repeat(4, minmax(44px, 1fr))'));
  assert.ok(css.includes('.html-game-ui__menu-option--support { grid-column: 1 / -1; }'));
});

test('menu não mantém referência a moldura raster antiga', () => {
  assert.doesNotMatch(registry, /painel_3x2_600x400|frameAsset:/);
});
