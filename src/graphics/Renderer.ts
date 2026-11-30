import { Application, Container } from 'pixi.js';
import { CONFIG } from '../config';

/**
 * Layer IDs for render ordering. First added = bottom (back).
 */
export const LAYERS = {
  BACKGROUND: 'background',
  AGENTS: 'agents',
  UI: 'ui',
} as const;

type LayerId = (typeof LAYERS)[keyof typeof LAYERS];

/**
 * Wraps the PixiJS Application and provides layered containers for rendering.
 * Uses PixiJS v8 best practices: async init(), resizeTo for responsive canvas.
 */
export class Renderer {
  readonly app: Application;
  private layers = new Map<LayerId, Container>();

  constructor() {
    this.app = new Application();
  }

  /**
   * Initialize the renderer. Call once before use.
   * The canvas tracks the browser viewport.
   */
  async init(): Promise<void> {
    await this.app.init({
      resizeTo: window,
      backgroundColor: CONFIG.backgroundColor,
      antialias: false,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1,
      autoStart: false,
    });

    this.setupLayers();
  }

  /** Draw the current stage once. Used before the canvas is shown. */
  render(): void {
    this.app.render();
  }

  /** Begin the render loop. Call after the first frame is ready to show. */
  start(): void {
    this.app.start();
  }

  /** Viewport width in CSS pixels. */
  get width(): number {
    return this.app.screen.width;
  }

  /** Viewport height in CSS pixels. */
  get height(): number {
    return this.app.screen.height;
  }

  /** Fired after the canvas has been resized to the window. */
  onResize(listener: (width: number, height: number) => void): void {
    this.app.renderer.on('resize', () => {
      listener(this.width, this.height);
    });
  }

  private setupLayers(): void {
    const order: LayerId[] = [LAYERS.BACKGROUND, LAYERS.AGENTS, LAYERS.UI];
    for (const id of order) {
      const container = new Container();
      container.label = id;
      this.layers.set(id, container);
      this.app.stage.addChild(container);
    }
  }

  /** Get a layer container by ID. */
  getLayer(id: LayerId): Container {
    const layer = this.layers.get(id);
    if (!layer) throw new Error(`Unknown layer: ${id}`);
    return layer;
  }

  /** The root stage (all layers). */
  get stage(): Container {
    return this.app.stage;
  }

  /** The canvas element to append to the DOM. */
  get canvas(): HTMLCanvasElement {
    return this.app.canvas;
  }
}
