import type { Agent } from '../../agents/Agent';
import type { Renderer } from '../../graphics/Renderer';
import type { Grid } from '../../grid/Grid';
import type { ScrollEngine } from '../../scroll/ScrollEngine';
import type { InputManager } from '../../input/InputManager';
import type { Texture } from 'pixi.js';
import { GameState } from '../GameState';
import type { GameStateSetter } from '../GameState';
import { initiateNewGame } from '../init';
import { enqueueSound, SoundId } from '../../sound/SoundQueue';

export interface InitiationContext {
  grid: Grid;
  spritesheetTexture: Texture;
  inputManager: InputManager;
  scrollEngine: ScrollEngine;
  agents: Agent[];
}

/**
 * Handler for the INITIATION state. Resets or initializes the playing field,
 * then transitions to RUNNING.
 */
export function handleInitiation(
  _renderer: Renderer,
  setGameState: GameStateSetter,
  context: InitiationContext
): void {
  const { grid, spritesheetTexture, inputManager, scrollEngine } = context;

  const { agents } = initiateNewGame(
    grid,
    spritesheetTexture,
    inputManager,
    scrollEngine
  );

  context.agents.length = 0;
  context.agents.push(...agents);

  enqueueSound(SoundId.NewGame);
  setGameState(GameState.RUNNING);
}
