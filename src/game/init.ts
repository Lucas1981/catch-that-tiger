import { CONFIG } from '../config';
import type { Grid } from '../grid/Grid';
import type { ScrollEngine } from '../scroll/ScrollEngine';
import type { InputManager } from '../input/InputManager';
import type { Texture } from 'pixi.js';
import type { Agent } from '../agents/Agent';
import {
  createPlayer,
  generatePrey,
  generateEnemies,
  createItems,
} from '../agents/AgentFactory';

export interface InitContext {
  scrollEngine: ScrollEngine;
  agents: Agent[];
}

/**
 * Initiate or reset the playing field. Clears old agents from the world,
 * creates new player, prey, enemies, and items. Call on first load and when
 * returning from LOST or WON.
 */
export function initiateNewGame(
  grid: Grid,
  spritesheetTexture: Texture,
  inputManager: InputManager,
  scrollEngine: ScrollEngine
): InitContext {
  while (scrollEngine.world.children.length > 1) {
    scrollEngine.world.removeChildAt(1);
  }

  const worldSizePx = grid.width * CONFIG.tileSize;
  const centerX = worldSizePx / 2;
  const centerY = worldSizePx / 2;

  const player = createPlayer(
    centerX,
    centerY,
    scrollEngine.world,
    spritesheetTexture,
    inputManager,
    grid
  );

  const getPlayer = () => player;

  const prey = generatePrey(
    6,
    6,
    scrollEngine.world,
    spritesheetTexture,
    grid,
    getPlayer,
    [player]
  );

  const enemies = generateEnemies(
    1,
    1,
    scrollEngine.world,
    spritesheetTexture,
    grid,
    getPlayer,
    [player, ...prey]
  );

  const items = createItems(scrollEngine.world, spritesheetTexture);

  const agents = [player, ...prey, ...enemies, ...items];

  scrollEngine.follow(player.x, player.y);

  return { scrollEngine, agents };
}
