import type { Texture } from 'pixi.js';
import type { AnimationDefinition } from './AnimationDefinition';
import type { SpritesheetFlyweight } from './SpritesheetFlyweight';

/**
 * Plays an animation in game-frame steps. Call tick() once per game frame.
 */
export class Animator {
  private definition: AnimationDefinition | null = null;
  private step = 0;
  private elapsed = 0;

  constructor(private readonly sheet: SpritesheetFlyweight) {}

  /** Switch clip. Replaying the clip already running does not restart it. */
  play(definition: AnimationDefinition): void {
    if (this.definition === definition) return;
    this.definition = definition;
    this.step = 0;
    this.elapsed = 0;
  }

  tick(): void {
    const definition = this.definition;
    if (!definition || definition.frameIndices.length <= 1) return;

    this.elapsed += 1;
    if (this.elapsed < definition.framesPerStep) return;

    this.elapsed = 0;
    this.step = (this.step + 1) % definition.frameIndices.length;
  }

  currentTexture(): Texture {
    if (!this.definition) {
      throw new Error('Animator has no animation');
    }
    const index = this.definition.frameIndices[this.step] ?? this.definition.frameIndices[0];
    return this.sheet.getTexture(index);
  }

  /** Horizontal nudge for the frame currently showing, in unflipped art space. */
  currentOffsetX(): number {
    if (!this.definition) return 0;
    return this.definition.offsetX[this.step] ?? 0;
  }
}
