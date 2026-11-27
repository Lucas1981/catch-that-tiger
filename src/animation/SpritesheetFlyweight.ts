import { Rectangle, Texture } from 'pixi.js';
import type { FrameRecord } from './FrameRecord';

/**
 * Shared spritesheet. Frame records are registered once and reused as textures.
 */
export class SpritesheetFlyweight {
  private readonly frames: Texture[] = [];

  constructor(private readonly sheet: Texture) {}

  /** Register a frame and return its index. */
  addFrame(frame: FrameRecord): number {
    const texture = new Texture({
      source: this.sheet.source,
      frame: new Rectangle(frame.x, frame.y, frame.width, frame.height),
    });
    this.frames.push(texture);
    return this.frames.length - 1;
  }

  getTexture(index: number): Texture {
    const texture = this.frames[index];
    if (!texture) {
      throw new Error(`Frame index ${index} is not on the spritesheet`);
    }
    return texture;
  }
}
