/**
 * Game configuration constants.
 */
export const CONFIG = {
  /** Background color for the game (hex). */
  backgroundColor: 0x1a1a2e,
  /** Tile size in pixels (spritesheet frames are 128x128). */
  tileSize: 128,
  /** Camera movement speed in pixels per frame (for testing scroll). */
  cameraSpeed: 8,
  /** Player movement speed in pixels per frame. */
  playerSpeed: 13,
  /** Prey speeds: fast (red), slow (blue). */
  preySpeed: { fast: 11, slow: 9 },
  /** Enemy speeds: fast (gold), slow (silver). */
  enemySpeed: { fast: 11, slow: 9 },
  /** Game frames to hold each animation sprite before advancing. */
  animationFramesPerStep: 8,
  /** Draw each living agent's hitbox as a red rectangle over its sprite. */
  debugShowHitboxes: false,
  /** Freeze prey, enemies, and items by forcing their speed to 0. */
  suspendNonPlayerAgentMovements: false,
} as const;
