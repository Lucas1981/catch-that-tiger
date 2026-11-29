import { Sprite, Texture } from "pixi.js";
import type { Container } from "pixi.js";
import { CONFIG } from "../config";
import { Animator } from "../animation/Animator";
import type { SpritesheetFlyweight } from "../animation/SpritesheetFlyweight";
import { getAgentSpriteSet } from "../animation/agentSprites";
import { Agent } from "./Agent";
import type { AgentLocomotion } from "./Agent";
import { AgentType, AgentState } from "./types";
import { createUpdatePlayerBehaviour } from "./updatePlayer";
import { createUpdatePreyBehaviour } from "./updatePrey";
import { createUpdateEnemyBehaviour } from "./updateEnemy";
import type { InputManager } from "../input/InputManager";
import type { Grid } from "../grid/Grid";

const TILE_SIZE = CONFIG.tileSize;
const PREY_RANGE_TILES = 8;

function tilesOccupiedBy(agent: Agent): Set<string> {
  const h = agent.hitbox;
  const left = agent.x + h.x;
  const top = agent.y + h.y;
  const right = left + h.width;
  const bottom = top + h.height;
  const minGx = Math.floor(left / TILE_SIZE);
  const maxGx = Math.floor((right - 1) / TILE_SIZE);
  const minGy = Math.floor(top / TILE_SIZE);
  const maxGy = Math.floor((bottom - 1) / TILE_SIZE);
  const out = new Set<string>();
  for (let gy = minGy; gy <= maxGy; gy++)
    for (let gx = minGx; gx <= maxGx; gx++) out.add(`${gx},${gy}`);
  return out;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getValidSpawnPositions(
  grid: Grid,
  occupied: Set<string>,
  playerCenterX: number,
  playerCenterY: number,
  minDistPx: number,
): [number, number][] {
  const valid: [number, number][] = [];
  const minDistSq = minDistPx * minDistPx;
  for (let gy = 0; gy < grid.height; gy++) {
    for (let gx = 0; gx < grid.width; gx++) {
      if (grid.getTileAt(gx, gy) !== 0) continue;
      if (occupied.has(`${gx},${gy}`)) continue;
      const cx = gx * TILE_SIZE + TILE_SIZE / 2;
      const cy = gy * TILE_SIZE + TILE_SIZE / 2;
      const dx = cx - playerCenterX;
      const dy = cy - playerCenterY;
      if (dx * dx + dy * dy < minDistSq) continue;
      valid.push([gx, gy]);
    }
  }
  return shuffle(valid);
}

function attachAnimatedSprite(
  agent: Agent,
  world: Container,
  sheet: SpritesheetFlyweight,
  locomotion: AgentLocomotion,
): void {
  const animator = new Animator(sheet);
  animator.play(locomotion.idle ?? locomotion.moving);
  const sprite = new Sprite(animator.currentTexture());
  sprite.x = agent.x;
  sprite.y = agent.y;
  world.addChild(sprite);
  agent.animator = animator;
  agent.locomotion = locomotion;
  agent.view = sprite;
}

export type PreyVariant = "fast" | "slow";
export type EnemyVariant = "fast" | "slow";

/**
 * Create a player agent with sprite representation.
 * Adds the sprite to the world container for correct scrolling.
 * Uses createUpdatePlayerBehaviour for input-driven movement.
 */
export function createPlayer(
  x: number,
  y: number,
  world: Container,
  spritesheetTexture: Texture,
  inputManager: InputManager,
  grid: Grid,
): Agent {
  const sprites = getAgentSpriteSet(spritesheetTexture);
  const agent = new Agent({
    type: AgentType.PLAYER,
    x,
    y,
    state: AgentState.ALIVE,
    speed: CONFIG.playerSpeed,
    directionX: 0,
    directionY: 0,
    hitbox: { x: 32, y: 48, width: 63, height: 63 },
    behaviours: [createUpdatePlayerBehaviour(inputManager, grid)],
  });

  attachAnimatedSprite(agent, world, sprites.sheet, {
    idle: sprites.playerStand,
    moving: sprites.playerWalk,
  });
  return agent;
}

/**
 * Create a prey agent. Fast = red, slow = blue. Uses createUpdatePreyBehaviour.
 * Alternates its two spritesheet frames for the whole time it is alive.
 */
export function createPrey(
  x: number,
  y: number,
  variant: PreyVariant,
  world: Container,
  spritesheetTexture: Texture,
  grid: Grid,
  getPlayer: () => Agent | undefined,
): Agent {
  const sprites = getAgentSpriteSet(spritesheetTexture);
  const speed = CONFIG.preySpeed[variant];
  const loop = variant === "fast" ? sprites.preyFast : sprites.preySlow;

  const agent = new Agent({
    type: AgentType.PREY,
    x,
    y,
    state: AgentState.ALIVE,
    speed,
    directionX: 0,
    directionY: 0,
    hitbox: { x: 32, y: 32, width: 64, height: 64 },
    behaviours: [createUpdatePreyBehaviour(getPlayer, grid, PREY_RANGE_TILES)],
  });

  attachAnimatedSprite(agent, world, sprites.sheet, { moving: loop });
  return agent;
}

/**
 * Generate prey with random placement. Spawns on passable tiles, avoids other
 * agents and positions within PREY_RANGE_TILES of the player.
 */
export function generatePrey(
  countFast: number,
  countSlow: number,
  world: Container,
  spritesheetTexture: Texture,
  grid: Grid,
  getPlayer: () => Agent | undefined,
  existingAgents: Agent[],
): Agent[] {
  const player = getPlayer();
  const playerCenterX = player
    ? player.x + player.hitbox.x + player.hitbox.width / 2
    : -9999;
  const playerCenterY = player
    ? player.y + player.hitbox.y + player.hitbox.height / 2
    : -9999;
  const minDistPx = PREY_RANGE_TILES * TILE_SIZE;

  let occupied = new Set<string>();
  for (const a of existingAgents) {
    for (const k of tilesOccupiedBy(a)) occupied.add(k);
  }

  const validPositions = getValidSpawnPositions(
    grid,
    occupied,
    playerCenterX,
    playerCenterY,
    minDistPx,
  );

  const result: Agent[] = [];
  const toSpawn: PreyVariant[] = [
    ...Array(countFast).fill("fast"),
    ...Array(countSlow).fill("slow"),
  ];

  let posIndex = 0;
  for (const variant of toSpawn) {
    if (posIndex >= validPositions.length) break;
    const [gx, gy] = validPositions[posIndex++];
    const x = gx * TILE_SIZE;
    const y = gy * TILE_SIZE;
    const agent = createPrey(
      x,
      y,
      variant,
      world,
      spritesheetTexture,
      grid,
      getPlayer,
    );
    result.push(agent);
  }

  return result;
}

/**
 * Create an enemy agent. Fast = gold, slow = silver. Chases the player across the full scene.
 * Alternates its two spritesheet frames for the whole time it is alive.
 */
export function createEnemy(
  x: number,
  y: number,
  variant: EnemyVariant,
  world: Container,
  spritesheetTexture: Texture,
  grid: Grid,
  getPlayer: () => Agent | undefined,
): Agent {
  const sprites = getAgentSpriteSet(spritesheetTexture);
  const speed = CONFIG.enemySpeed[variant];
  const loop = variant === "fast" ? sprites.enemyFast : sprites.enemySlow;

  const agent = new Agent({
    type: AgentType.ENEMY,
    x,
    y,
    state: AgentState.ALIVE,
    speed,
    directionX: 0,
    directionY: 0,
    hitbox: { x: 32, y: 32, width: 64, height: 64 },
    behaviours: [createUpdateEnemyBehaviour(getPlayer, grid)],
  });

  attachAnimatedSprite(agent, world, sprites.sheet, { moving: loop });
  return agent;
}

/**
 * Create an item agent. Static, does not move. Sprite at (384, 128).
 */
export function createItem(
  x: number,
  y: number,
  world: Container,
  spritesheetTexture: Texture,
): Agent {
  const texture = getAgentSpriteSet(spritesheetTexture).item;

  const sprite = new Sprite(texture);
  sprite.x = x;
  sprite.y = y;
  world.addChild(sprite);

  const agent = new Agent({
    type: AgentType.ITEM,
    x,
    y,
    state: AgentState.ALIVE,
    speed: 0,
    directionX: 0,
    directionY: 0,
    hitbox: { x: 32, y: 32, width: 64, height: 64 },
    behaviours: [],
  });

  agent.view = sprite;
  return agent;
}

/** Static item spawn positions [gx, gy] (8 items). */
const ITEM_POSITIONS: [number, number][] = [
  [10, 1],
  [13, 1],
  [5, 5],
  [18, 5],
  [5, 18],
  [18, 18],
  [10, 22],
  [13, 22],
];

/**
 * Create item agents at their static positions. Items are autonomous agents, not grid tiles.
 */
export function createItems(
  world: Container,
  spritesheetTexture: Texture,
): Agent[] {
  return ITEM_POSITIONS.map(([gx, gy]) => {
    const x = gx * TILE_SIZE;
    const y = gy * TILE_SIZE;
    return createItem(x, y, world, spritesheetTexture);
  });
}

/**
 * Generate enemies with random placement. Passable tiles, avoids other agents,
 * minDistFromPlayerTiles away from the player.
 */
export function generateEnemies(
  countFast: number,
  countSlow: number,
  world: Container,
  spritesheetTexture: Texture,
  grid: Grid,
  getPlayer: () => Agent | undefined,
  existingAgents: Agent[],
  minDistFromPlayerTiles = 12,
): Agent[] {
  const player = getPlayer();
  const playerCenterX = player
    ? player.x + player.hitbox.x + player.hitbox.width / 2
    : -9999;
  const playerCenterY = player
    ? player.y + player.hitbox.y + player.hitbox.height / 2
    : -9999;
  const minDistPx = minDistFromPlayerTiles * TILE_SIZE;

  let occupied = new Set<string>();
  for (const a of existingAgents) {
    for (const k of tilesOccupiedBy(a)) occupied.add(k);
  }

  const validPositions = getValidSpawnPositions(
    grid,
    occupied,
    playerCenterX,
    playerCenterY,
    minDistPx,
  );

  const result: Agent[] = [];
  const toSpawn: EnemyVariant[] = [
    ...Array(countFast).fill("fast"),
    ...Array(countSlow).fill("slow"),
  ];

  let posIndex = 0;
  for (const variant of toSpawn) {
    if (posIndex >= validPositions.length) break;
    const [gx, gy] = validPositions[posIndex++];
    const x = gx * TILE_SIZE;
    const y = gy * TILE_SIZE;
    const agent = createEnemy(
      x,
      y,
      variant,
      world,
      spritesheetTexture,
      grid,
      getPlayer,
    );
    result.push(agent);
  }

  return result;
}
