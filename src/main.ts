import { Container } from 'pixi.js';
import { Renderer, LAYERS } from './graphics/Renderer';
import { runGameLoop } from './game/GameLoop';
import { GameState } from './game/GameState';
import { loadSpritesheet, loadTitleScreen, loadGridMap } from './assets/loadAssets';
import { loadSounds } from './sound/SoundQueue';
import { Grid } from './grid/Grid';
import { createGridView } from './grid/GridView';
import { ScrollEngine } from './scroll/ScrollEngine';
import { InputManager } from './input/InputManager';
import { createGameStatsUI } from './ui/GameStatsUI';

async function init(): Promise<void> {
  const renderer = new Renderer();
  await renderer.init();

  const [spritesheetTexture, titleScreenTexture, gridMapData] = await Promise.all([
    loadSpritesheet(),
    loadTitleScreen(),
    loadGridMap(),
    loadSounds(),
  ]);

  const grid = new Grid(gridMapData);
  const scrollEngine = new ScrollEngine(
    grid.width,
    grid.height,
    renderer.width,
    renderer.height,
  );
  renderer.onResize((width, height) => scrollEngine.setViewSize(width, height));

  // Built now, but kept off the stage until a round starts.
  const gridView = createGridView(grid, spritesheetTexture);
  scrollEngine.world.addChild(gridView);

  const inputManager = new InputManager();

  const gameStatsUI = createGameStatsUI();
  gameStatsUI.container.visible = false;
  renderer.getLayer(LAYERS.UI).addChild(gameStatsUI.container);

  const overlay = new Container();
  renderer.getLayer(LAYERS.UI).addChild(overlay);

  runGameLoop({
    renderer,
    initialState: GameState.TITLE,
    scrollEngine,
    inputManager,
    agents: [],
    updateGameStats: gameStatsUI.update,
    gameStats: gameStatsUI.container,
    worldLayer: renderer.getLayer(LAYERS.BACKGROUND),
    overlay,
    titleScreenTexture,
    initiationParams: {
      grid,
      spritesheetTexture,
    },
  });

  // The page stays black until this draw. The canvas is inserted only once
  // the title is in the buffer, so the level never gets a frame of its own.
  renderer.render();
  document.body.appendChild(renderer.canvas);
  renderer.start();
}

init().catch((err) => console.error('Failed to init:', err));
