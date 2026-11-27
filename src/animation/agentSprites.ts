import type { Texture } from 'pixi.js';
import { CONFIG } from '../config';
import { AnimationDefinition } from './AnimationDefinition';
import type { FrameRecord } from './FrameRecord';
import { SpritesheetFlyweight } from './SpritesheetFlyweight';

const TILE = CONFIG.tileSize;

function frame(x: number, y: number): FrameRecord {
  return { x, y, width: TILE, height: TILE };
}

/**
 * 128×128 cells on public/assets/spritesheet.png.
 * First frame of each agent is the slice the game already used.
 * Walk / alternate frames are the matching extra cells on the sheet.
 */
const CELLS = {
  playerStand: frame(256, 0),
  playerWalkA: frame(0, 256),
  playerWalkB: frame(128, 256),
  preyRedA: frame(0, 128),
  preyRedB: frame(256, 256),
  preyBlueA: frame(128, 128),
  preyBlueB: frame(128, 384),
  enemyGoldA: frame(256, 128),
  enemyGoldB: frame(0, 384),
  enemySilverA: frame(384, 0),
  enemySilverB: frame(384, 256),
  item: frame(384, 128),
} as const;

export interface AgentSpriteSet {
  sheet: SpritesheetFlyweight;
  playerStand: AnimationDefinition;
  playerWalk: AnimationDefinition;
  preyFast: AnimationDefinition;
  preySlow: AnimationDefinition;
  enemyFast: AnimationDefinition;
  enemySlow: AnimationDefinition;
  item: Texture;
}

let cachedSource: Texture | null = null;
let cachedSet: AgentSpriteSet | null = null;

function clip(
  name: string,
  indices: number[],
  offsetX: readonly number[] = [],
): AnimationDefinition {
  return new AnimationDefinition(name, indices, CONFIG.animationFramesPerStep, offsetX);
}

/**
 * The left-tilted walk pose is drawn 6px left of the other walk frame.
 * Nudging it right lines up the body and the leftmost paw. Applied in art
 * space so a left-facing mirror stays aligned too. The tail already touches
 * the cell edge, so this is a draw offset rather than a pixelsheet edit.
 */
const PLAYER_WALK_OFFSET_X = [0, 6] as const;

/** Build (or reuse) frame textures and animation clips for one spritesheet. */
export function getAgentSpriteSet(spritesheet: Texture): AgentSpriteSet {
  if (cachedSet && cachedSource === spritesheet) return cachedSet;

  const sheet = new SpritesheetFlyweight(spritesheet);
  const index = {
    playerStand: sheet.addFrame(CELLS.playerStand),
    playerWalkA: sheet.addFrame(CELLS.playerWalkA),
    playerWalkB: sheet.addFrame(CELLS.playerWalkB),
    preyRedA: sheet.addFrame(CELLS.preyRedA),
    preyRedB: sheet.addFrame(CELLS.preyRedB),
    preyBlueA: sheet.addFrame(CELLS.preyBlueA),
    preyBlueB: sheet.addFrame(CELLS.preyBlueB),
    enemyGoldA: sheet.addFrame(CELLS.enemyGoldA),
    enemyGoldB: sheet.addFrame(CELLS.enemyGoldB),
    enemySilverA: sheet.addFrame(CELLS.enemySilverA),
    enemySilverB: sheet.addFrame(CELLS.enemySilverB),
    item: sheet.addFrame(CELLS.item),
  };

  cachedSource = spritesheet;
  cachedSet = {
    sheet,
    playerStand: clip('player-stand', [index.playerStand]),
    playerWalk: clip('player-walk', [index.playerWalkA, index.playerWalkB], PLAYER_WALK_OFFSET_X),
    preyFast: clip('prey-red', [index.preyRedA, index.preyRedB]),
    preySlow: clip('prey-blue', [index.preyBlueA, index.preyBlueB]),
    enemyFast: clip('enemy-gold', [index.enemyGoldA, index.enemyGoldB]),
    enemySlow: clip('enemy-silver', [index.enemySilverA, index.enemySilverB]),
    item: sheet.getTexture(index.item),
  };
  return cachedSet;
}
