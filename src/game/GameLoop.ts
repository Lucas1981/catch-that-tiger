import type { Container } from 'pixi.js';
import type { Renderer } from "../graphics/Renderer";
import type { ScrollEngine } from "../scroll/ScrollEngine";
import type { InputManager } from "../input/InputManager";
import type { Agent } from "../agents/Agent";
import type { Grid } from "../grid/Grid";
import type { Texture } from 'pixi.js';
import { GameState } from "./GameState";
import { handleTitle } from "./handlers/handleTitle";
import { handleRunning } from "./handlers/handleRunning";
import { handleLost } from "./handlers/handleLost";
import { handleWon } from "./handlers/handleWon";
import { handleInitiation } from "./handlers/handleInitiation";
import type { InitiationContext } from "./handlers/handleInitiation";

/** Target frame interval in ms (~16.67ms for 60 FPS). */
const TARGET_FRAME_MS = 1000 / 60;

export interface GameLoopOptions {
  renderer: Renderer;
  initialState?: GameState;
  scrollEngine?: ScrollEngine;
  inputManager?: InputManager;
  agents?: Agent[];
  updateGameStats?: (agents: Agent[]) => void;
  overlay?: Container;
  /** Required when using INITIATION state. */
  initiationParams?: {
    grid: Grid;
    spritesheetTexture: Texture;
  };
}

/**
 * Main game loop with 60 FPS throttling.
 * Tracks elapsed time between frames and only runs one tick per ~16.67ms.
 */
export function runGameLoop(options: GameLoopOptions): void {
  const {
    renderer,
    initialState = GameState.TITLE,
    scrollEngine,
    inputManager,
    agents: agentsInput = [],
    updateGameStats,
    overlay,
    initiationParams,
  } = options;

  const agents = [...agentsInput];

  let gameState = initialState;
  let lastFrameTime = performance.now();

  const setGameState = (state: GameState): void => {
    gameState = state;
  };

  const initiationContext: InitiationContext | undefined =
    scrollEngine &&
    inputManager &&
    initiationParams
      ? {
          grid: initiationParams.grid,
          spritesheetTexture: initiationParams.spritesheetTexture,
          inputManager,
          scrollEngine,
          agents,
        }
      : undefined;

  const tick = (): void => {
    switch (gameState) {
      case GameState.TITLE:
        if (overlay) {
          handleTitle(renderer, setGameState, overlay);
        }
        break;
      case GameState.INITIATION:
        if (initiationContext) {
          handleInitiation(renderer, setGameState, initiationContext);
        }
        break;
      case GameState.RUNNING:
        handleRunning(renderer, setGameState, {
          scrollEngine,
          inputManager,
          agents,
          updateGameStats,
        });
        break;
      case GameState.LOST:
        if (overlay) {
          handleLost(renderer, setGameState, overlay);
        }
        break;
      case GameState.WON:
        if (overlay) {
          handleWon(renderer, setGameState, overlay);
        }
        break;
      default:
        break;
    }
  };

  const loop = (now: number): void => {
    requestAnimationFrame(loop);

    const elapsed = now - lastFrameTime;
    if (elapsed < TARGET_FRAME_MS) return;

    lastFrameTime = now;
    tick();
  };

  requestAnimationFrame(loop);
}
