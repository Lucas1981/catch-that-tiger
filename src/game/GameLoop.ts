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
import { dequeueSounds } from "../sound/SoundQueue";

/** Target frame interval in ms (~16.67ms for 60 FPS). */
const TARGET_FRAME_MS = 1000 / 60;

export interface GameLoopOptions {
  renderer: Renderer;
  initialState?: GameState;
  scrollEngine?: ScrollEngine;
  inputManager?: InputManager;
  agents?: Agent[];
  updateGameStats?: (agents: Agent[]) => void;
  /** Score readout. Hidden with the level until a round is on screen. */
  gameStats?: Container;
  /** Where the level is attached once a round starts. It stays off this layer on the title. */
  worldLayer?: Container;
  overlay?: Container;
  titleScreenTexture?: Texture;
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
    gameStats,
    worldLayer,
    overlay,
    titleScreenTexture,
    initiationParams,
  } = options;

  const agents = [...agentsInput];

  let gameState = initialState;
  let lastFrameTime = performance.now();

  const showLevel = (state: GameState): void => {
    const playing =
      state === GameState.RUNNING ||
      state === GameState.LOST ||
      state === GameState.WON;
    if (scrollEngine) {
      if (playing && worldLayer) {
        scrollEngine.world.visible = true;
        if (scrollEngine.world.parent !== worldLayer) {
          worldLayer.addChild(scrollEngine.world);
        }
      } else {
        scrollEngine.world.visible = false;
        scrollEngine.world.removeFromParent();
      }
    }
    if (gameStats) gameStats.visible = playing;
  };

  const setGameState = (state: GameState): void => {
    gameState = state;
    showLevel(state);
  };

  showLevel(gameState);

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
        if (overlay && titleScreenTexture && initiationParams) {
          handleTitle(
            renderer,
            setGameState,
            overlay,
            initiationParams.spritesheetTexture,
            titleScreenTexture,
          );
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

    dequeueSounds();
  };

  const loop = (now: number): void => {
    requestAnimationFrame(loop);

    const elapsed = now - lastFrameTime;
    if (elapsed < TARGET_FRAME_MS) return;

    lastFrameTime = now;
    tick();
  };

  // Build the title before yielding, so the first paint after loading is the title.
  tick();
  lastFrameTime = performance.now();
  requestAnimationFrame(loop);
}
