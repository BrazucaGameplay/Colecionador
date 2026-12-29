import { readHtmlGameUICss, readHtmlGameUISource } from './helpers/html-game-ui-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readHtmlGameUICss();
const registry = readFileSync(new URL('../src/ui/core/PanelRegistry.js', import.meta.url), 'utf8');

test('menu principal respeita a área segura e preserva a moldura inteira', () => {
  const menu = css.match(/\.html-game-ui__panel--menu \{([\s\S]*?)\n\}/)?.[1] || '';
  const menuArt = css.match(/\.html-game-ui__panel--menu \.html-game-ui__panel-art \{([\s\S]*?)\n\}/)?.[1] || '';

  assert.match(menu, /width:\s*min\(560px/);
  assert.match(menu, /env\(safe-area-inset-top\)/);
  assert.match(menu, /env\(safe-area-inset-bottom\)/);
  assert.match(menu, /aspect-ratio:\s*3\s*\/\s*2/);
  assert.match(menu, /max-height:\s*calc\(100% - 16px\)/);
  assert.match(menuArt, /object-fit:\s*contain/);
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

test('menu utiliza a nova moldura raster 3:2 registrada na main', () => {
  assert.match(registry, /painel_3x2_600x400\.webp/);
});
