import { readHtmlGameUICss, readHtmlGameUISource } from './helpers/html-game-ui-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readHtmlGameUICss();
const registry = readFileSync(new URL('../src/ui/core/PanelRegistry.js', import.meta.url), 'utf8');

test('menu principal usa estrutura vertical adaptável com rolagem própria', () => {
  assert.match(registry, /html-game-ui__panel--main-menu/);
  assert.match(css, /\.html-game-ui__menu-layout\s*\{[\s\S]*?flex-direction:\s*column/);
  assert.match(css, /\.html-game-ui__panel--main-menu \.html-game-ui__menu-grid\s*\{[\s\S]*?overflow-y:\s*auto/);
  assert.match(css, /\.html-game-ui__panel--main-menu \.html-game-ui__menu-grid\s*\{[\s\S]*?touch-action:\s*pan-y/);
  assert.match(css, /grid-auto-rows:\s*minmax\(52px,\s*auto\)/);
  assert.match(css, /\.html-game-ui__panel--main-menu\s*\{[\s\S]*?height:\s*min\(/);
  assert.doesNotMatch(css, /\.html-game-ui__panel--main-menu\s*\{[^}]*aspect-ratio:\s*1\.34/);
});

test('menu mantém nove opções e a opção legal ocupa a largura completa', () => {
  const source = readHtmlGameUISource();
  for (const label of ['VESTIÁRIO', 'RANKING', 'CORREIO', 'ÁLBUM', 'CONQUISTAS', 'ÁUDIO', 'CONFIGURAÇÕES DE HUD', 'INFORMAÇÕES LEGAIS']) {
    assert.ok(source.includes(label), 'Opção ausente: ' + label);
  }
  assert.ok(source.includes("option(target?.enabled ? 'FPS ON' : 'FPS'" ));
  assert.match(css, /\.html-game-ui__panel--main-menu \.html-game-ui__menu-option--legal\s*\{\s*grid-column:\s*1\s*\/\s*-1/);
});
