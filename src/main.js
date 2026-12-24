import * as Phaser from 'phaser';
import { initErrorMonitoring } from './monitoring/posthog.js';
import { GAME_WIDTH, GAME_HEIGHT } from './core/config/index.js';
import LoadingScreen from './core/lifecycle/LoadingScreen.js';
import CanvasResolutionController from './core/rendering/CanvasResolutionController.js';
import CloudAccount from './core/auth/CloudAccount.js';
import Boot from './scenes/Boot.js';
import Preload from './scenes/Preload.js';
import Game from './scenes/Game.js';
import GameUI from './scenes/GameUI.js';

initErrorMonitoring();
const cloudAccount = new CloudAccount();

// A camada HTML é exibida antes da criação do canvas Phaser.
new LoadingScreen();

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  transparent: true,
  // Arte ilustrada (não pixel art): manter interpolação linear e subpixel.
  render: {
    antialias: true,
    antialiasGL: true,
    pixelArt: false,
    roundPixels: false
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    autoRound: false,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  input: {
    keyboard: false
  },
  scene: [Boot, Preload, Game, GameUI]
};

let game = null;
const startGame = () => {
  if (game || !globalThis.colecionadorCloudAccount?.uid || !globalThis.colecionadorCloudAccount?.state) return;
  game = new Phaser.Game(config);
  game.events.once(Phaser.Core.Events.READY, () => {
    game.canvasResolutionController = new CanvasResolutionController(game).start();
  });
};
window.addEventListener('colecionador:cloud-account', startGame);
cloudAccount.start().then(startGame);
