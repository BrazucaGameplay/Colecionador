export const MAX_RENDER_PIXEL_RATIO = 2;

/** Returns the capped physical-pixel ratio used by the game renderer. */
export function getRenderPixelRatio() {
  const deviceRatio = Number(globalThis.devicePixelRatio);
  return Math.min(
    MAX_RENDER_PIXEL_RATIO,
    Math.max(1, Number.isFinite(deviceRatio) ? deviceRatio : 1)
  );
}

/** Converts a logical CSS-pixel dimension to the canvas backing-store size. */
export function toRenderPixels(logicalPixels) {
  return Math.max(1, Math.round(Number(logicalPixels) * getRenderPixelRatio()));
}

/**
 * Keeps Phaser's drawing buffer at the device pixel density while the game
 * scale manager continues to expose logical CSS-pixel dimensions.
 */
export default class CanvasResolutionController {
  constructor(game) {
    if (!game?.scale || !game?.renderer || !game?.canvas) {
      throw new TypeError('CanvasResolutionController precisa de um jogo Phaser inicializado.');
    }
    this.game = game;
    this.started = false;
    this.inputManager = game.input || null;
    this.originalTransformPointer = this.inputManager?.transformPointer || null;
    this.transformedPointer = null;
  }

  start() {
    if (this.started) return this;
    this.started = true;
    this.game.scale.on('resize', this.handleResize, this);
    this.game.events.once('destroy', this.destroy, this);
    if (this.inputManager && this.originalTransformPointer) {
      this.transformedPointer = (pointer, ...args) => {
        this.originalTransformPointer.call(this.inputManager, pointer, ...args);
        const ratio = getRenderPixelRatio();
        pointer.position.x *= ratio;
        pointer.position.y *= ratio;
      };
      this.inputManager.transformPointer = this.transformedPointer;
    }
    globalThis.window?.addEventListener?.('resize', this.handleWindowResize, { passive: true });
    this.apply();
    return this;
  }

  handleResize(gameSize) {
    this.apply(gameSize);
  }

  handleWindowResize = () => {
    this.apply();
  };

  apply(gameSize = null) {
    const game = this.game;
    if (!game?.canvas || !game?.renderer?.resize) return false;

    const width = Number(gameSize?.width ?? game.scale.width);
    const height = Number(gameSize?.height ?? game.scale.height);
    if (!(width > 0) || !(height > 0)) return false;

    const pixelWidth = toRenderPixels(width);
    const pixelHeight = toRenderPixels(height);
    if (game.canvas.width !== pixelWidth) game.canvas.width = pixelWidth;
    if (game.canvas.height !== pixelHeight) game.canvas.height = pixelHeight;

    if (game.renderer.width !== pixelWidth || game.renderer.height !== pixelHeight) {
      game.renderer.resize(pixelWidth, pixelHeight);
    }
    return true;
  }

  destroy() {
    if (!this.game) return;
    this.game.scale.off('resize', this.handleResize, this);
    this.game.events.off('destroy', this.destroy, this);
    if (this.inputManager?.transformPointer === this.transformedPointer) {
      this.inputManager.transformPointer = this.originalTransformPointer;
    }
    globalThis.window?.removeEventListener?.('resize', this.handleWindowResize);
    this.started = false;
    this.inputManager = null;
    this.originalTransformPointer = null;
    this.transformedPointer = null;
    this.game = null;
  }
}
