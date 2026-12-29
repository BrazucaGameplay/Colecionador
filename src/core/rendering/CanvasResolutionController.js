export const MAX_RENDER_PIXEL_RATIO = 2;

/** Returns the capped physical-pixel ratio used by the game renderer. */
export function getRenderPixelRatio() {
  const deviceRatio = Number(globalThis.devicePixelRatio);
  return Math.min(
    MAX_RENDER_PIXEL_RATIO,
    Math.max(1, Number.isFinite(deviceRatio) ? deviceRatio : 1)
  );
}

/** Returns the canvas's real CSS viewport, independent of Phaser scene scale snapshots. */
export function getCanvasLogicalSize(game) {
  const rect = game?.canvas?.getBoundingClientRect?.();
  const width = Number(rect?.width);
  const height = Number(rect?.height);
  return {
    width: width > 0 ? width : Number(game?.scale?.width) || 1,
    height: height > 0 ? height : Number(game?.scale?.height) || 1
  };
}

/** Returns the physical-pixel ratio actually used by the canvas backing store. */
export function getCanvasPixelRatio(game) {
  const logicalSize = getCanvasLogicalSize(game);
  const ratioX = Number(game?.canvas?.width) / logicalSize.width;
  const ratioY = Number(game?.canvas?.height) / logicalSize.height;
  const ratios = [ratioX, ratioY].filter(value => Number.isFinite(value) && value > 0);
  return ratios.length ? Math.min(...ratios) : getRenderPixelRatio();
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
    globalThis.window?.addEventListener?.('focus', this.handleResume, { passive: true });
    globalThis.window?.addEventListener?.('pageshow', this.handleResume, { passive: true });
    globalThis.document?.addEventListener?.('visibilitychange', this.handleVisibilityChange);
    this.visualViewport = globalThis.window?.visualViewport || null;
    this.visualViewport?.addEventListener?.('resize', this.handleViewportResize, { passive: true });
    this.visualViewport?.addEventListener?.('scroll', this.handleViewportResize, { passive: true });
    this.apply();
    return this;
  }

  handleResize(gameSize) {
    this.apply(gameSize);
  }

  handleWindowResize = () => {
    this.handleViewportResize();
  };

  handleVisibilityChange = () => {
    if (!globalThis.document?.hidden) this.handleResume();
  };

  // Re-measure after the browser has restored layout and compositing on resume.
  handleResume = () => {
    if (!this.game || globalThis.document?.hidden) return;
    if (this.resumeFrame !== null && this.resumeFrame !== undefined) {
      globalThis.cancelAnimationFrame?.(this.resumeFrame);
    }
    const requestFrame = globalThis.requestAnimationFrame;
    if (typeof requestFrame !== 'function') {
      this.handleViewportResize();
      return;
    }
    this.resumeFrame = requestFrame(() => {
      this.resumeFrame = requestFrame(() => {
        this.resumeFrame = null;
        if (this.game && !globalThis.document?.hidden) this.handleViewportResize();
      });
    });
  };

  // Android Chrome can change the visible viewport without a reliable window resize.
  handleViewportResize = () => {
    const viewport = this.visualViewport;
    const width = Number(viewport?.width);
    const height = Number(viewport?.height);
    if (!(width > 0) || !(height > 0) || !this.game) {
      this.apply();
      return;
    }

    const scale = this.game.scale;
    if (Math.abs(scale.width - width) > 0.5 || Math.abs(scale.height - height) > 0.5) {
      scale.resize(width, height);
    }
    this.apply({ width, height });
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
    // The HUD scene may have initialized its camera before this controller
    // resized the backing store. Notify it after the physical dimensions settle.
    game.events.emit('canvasresolutionchange', {
      width,
      height,
      pixelWidth,
      pixelHeight,
      pixelRatio: getRenderPixelRatio()
    });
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
    globalThis.window?.removeEventListener?.('focus', this.handleResume);
    globalThis.window?.removeEventListener?.('pageshow', this.handleResume);
    globalThis.document?.removeEventListener?.('visibilitychange', this.handleVisibilityChange);
    if (this.resumeFrame !== null && this.resumeFrame !== undefined) {
      globalThis.cancelAnimationFrame?.(this.resumeFrame);
    }
    this.resumeFrame = null;
    this.visualViewport?.removeEventListener?.('resize', this.handleViewportResize);
    this.visualViewport?.removeEventListener?.('scroll', this.handleViewportResize);
    this.visualViewport = null;
    this.started = false;
    this.inputManager = null;
    this.originalTransformPointer = null;
    this.transformedPointer = null;
    this.game = null;
  }
}
