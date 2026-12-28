import * as Phaser from 'phaser';
import { initErrorMonitoring } from './monitoring/posthog.js';
import { GAME_WIDTH, GAME_HEIGHT } from './core/config/index.js';
import LoadingScreen from './core/lifecycle/LoadingScreen.js';
import StartScreen from './ui/StartScreen.js';
import CanvasResolutionController from './core/rendering/CanvasResolutionController.js';
import CloudAccount from './core/auth/CloudAccount.js';
import UpdateManager from './core/lifecycle/UpdateManager.js';
import Boot from './scenes/Boot.js';
import Preload from './scenes/Preload.js';
import Game from './scenes/Game.js';
import GameUI from './scenes/GameUI.js';
import { initializePlaygamaBottomBanner } from './core/ads/PlaygamaBottomBannerAd.js';

initErrorMonitoring();
initializePlaygamaBottomBanner();

const loadingScreen = new LoadingScreen();
const cloudAccount = new CloudAccount();

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  transparent: true,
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
const updateManager = new UpdateManager({ getGame: () => game }).start();
const startGame = () => {
  const account = globalThis.colecionadorCloudAccount;
  if (game || !account?.uid || !account?.state) return;
  startScreen.hide();
  loadingScreen.show('Preparando sua aventura...');
  game = new Phaser.Game(config);
  game.events.once(Phaser.Core.Events.READY, () => {
    game.canvasResolutionController = new CanvasResolutionController(game).start();
  });
};

const startScreen = new StartScreen({
  cloudAccount,
  loadingScreen,
  onContinue: startGame
});

cloudAccount.start().then(() => startScreen.onAuthReady());
