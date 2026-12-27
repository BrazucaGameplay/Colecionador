import { defineConfig } from 'vite';
import { GAME_VERSION } from './src/core/config/game-version.js';

const isProduction = process.env.VITE_DEPLOY_TARGET === 'production';

export default defineConfig({
  // GitHub Pages usa subcaminho; o domínio oficial usa a raiz.
  base: isProduction ? '/' : '/Colecionador/',
  plugins: [
    {
      name: 'inject-game-version',
      transformIndexHtml(html) {
        return html.replaceAll('__APP_VERSION__', GAME_VERSION);
      },
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'app-version.json',
          source: JSON.stringify({
            version: GAME_VERSION,
            commit: process.env.VITE_COMMIT_SHA || null
          }) + '\n'
        });
      }
    }
  ],
  server: { host: true, port: 5173 },
  build: { outDir: 'dist', assetsInlineLimit: 0 }
});
