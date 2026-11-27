/**
 * A named sequence of spritesheet frame indices.
 * `framesPerStep` is how many game frames to hold each sprite before advancing.
 */
export class AnimationDefinition {
  constructor(
    readonly name: string,
    readonly frameIndices: readonly number[],
    readonly framesPerStep: number,
    /** Pixels to nudge each frame right in art space. Mirrors with facing. */
    readonly offsetX: readonly number[] = [],
  ) {}
}
