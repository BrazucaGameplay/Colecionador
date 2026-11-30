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

test('FPS ocupa uma cápsula inferior lateral e deixa livre o centro da navegação', () => {
  const fps = css.match(/\.html-game-ui__panel--menu \.html-game-ui__fps-button \{([\s\S]*?)\n\}/)?.[1] || '';

  assert.match(fps, /left:\s*14%/);
  assert.match(fps, /width:\s*20%/);
  assert.match(fps, /bottom:\s*17%/);
  assert.match(fps, /border-radius:\s*999px/);
  assert.doesNotMatch(fps, /background:\s*transparent/);
});

test('menu utiliza a nova moldura raster 3:2 registrada na main', () => {
  assert.match(registry, /painel_3x2_600x400\.webp/);
});
