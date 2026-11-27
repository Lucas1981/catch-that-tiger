import { Container } from 'pixi.js';
import { CONFIG } from '../config';
import type { Direction } from '../input/types';

/**
 * Camera position in world pixels. Supports sub-tile granularity.
 */
export interface Camera {
  x: number;
  y: number;
}

/**
 * Scroll engine: manages camera position and a world container whose
 * transform applies the camera offset for scrolling.
 */
export class ScrollEngine {
  readonly world: Container;
  private _camera: Camera;
  private viewWidth: number;
  private viewHeight: number;
  private maxX = 0;
  private maxY = 0;
  private readonly worldWidth: number;
  private readonly worldHeight: number;

  constructor(
    gridWidthTiles: number,
    gridHeightTiles: number,
    viewWidth: number,
    viewHeight: number,
  ) {
    this.world = new Container();
    this.world.label = 'scrollWorld';

    const tileSize = CONFIG.tileSize;
    this.worldWidth = gridWidthTiles * tileSize;
    this.worldHeight = gridHeightTiles * tileSize;

    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this._camera = { x: 0, y: 0 };
    this.setViewSize(viewWidth, viewHeight);
  }

  /** Match the camera window to the browser viewport. */
  setViewSize(width: number, height: number): void {
    this.viewWidth = width;
    this.viewHeight = height;
    this.maxX = Math.max(0, this.worldWidth - width);
    this.maxY = Math.max(0, this.worldHeight - height);
    this._camera.x = Math.max(0, Math.min(this.maxX, this._camera.x));
    this._camera.y = Math.max(0, Math.min(this.maxY, this._camera.y));
    this.applyCamera();
  }

  get camera(): Readonly<Camera> {
    return this._camera;
  }

  /** Move camera by direction. Pixel delta per axis; call once per frame. */
  move(direction: Direction, pixelsPerFrame: number): void {
    this._camera.x += direction.x * pixelsPerFrame;
    this._camera.y += direction.y * pixelsPerFrame;
    this._camera.x = Math.max(0, Math.min(this.maxX, this._camera.x));
    this._camera.y = Math.max(0, Math.min(this.maxY, this._camera.y));
    this.applyCamera();
  }

  /**
   * Center camera on target position, clamped to scene bounds.
   * When near an edge, camera stops moving so the target can approach the edge.
   */
  follow(targetX: number, targetY: number): void {
    const halfWidth = this.viewWidth / 2;
    const halfHeight = this.viewHeight / 2;

    const idealX = targetX - halfWidth;
    const idealY = targetY - halfHeight;

    this._camera.x = Math.max(0, Math.min(this.maxX, idealX));
    this._camera.y = Math.max(0, Math.min(this.maxY, idealY));
    this.applyCamera();
  }

  private applyCamera(): void {
    // Whole pixels, so a tile edge never lands between screen pixels.
    this.world.x = -Math.round(this._camera.x);
    this.world.y = -Math.round(this._camera.y);
  }
}
