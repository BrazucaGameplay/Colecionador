import { defineConfig } from 'vite';
import { GAME_VERSION } from './src/core/config/game-version.js';

export default defineConfig({
  // GitHub Pages publica este projeto no subcaminho /Colecionador/.
  base: '/Colecionador/',
  plugins: [
    {
      name: 'inject-game-version',
      transformIndexHtml(html) {
        return html.replaceAll('__APP_VERSION__', GAME_VERSION);
      }
    }
  ],
  server: { host: true, port: 5173 },
  build: { outDir: 'dist', assetsInlineLimit: 0 }
});
