import { readFileSync } from 'node:fs';

const files = ['core.css', 'combat-hud.css', 'cards.css', 'waifus.css', 'profile-cards.css', 'house-inventory.css'];

export function readHtmlGameUICss() {
  return files.map(file => readFileSync(new URL('../../src/ui/styles/html-game-ui/' + file, import.meta.url), 'utf8')).join('\n');
}

export function readHtmlGameUISource() {
  return readFileSync(new URL('../../src/ui/HtmlGameUI.js', import.meta.url), 'utf8') + '\n' +
    readFileSync(new URL('../../src/ui/HtmlPanel.js', import.meta.url), 'utf8');
}
