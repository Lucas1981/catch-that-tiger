import { Container } from 'pixi.js';
import { Renderer, LAYERS } from './graphics/Renderer';
import { runGameLoop } from './game/GameLoop';
import { GameState } from './game/GameState';
import { loadSpritesheet, loadGridMap } from './assets/loadAssets';
import { Grid } from './grid/Grid';
import { createGridView } from './grid/GridView';
import { ScrollEngine } from './scroll/ScrollEngine';
import { InputManager } from './input/InputManager';
import { createGameStatsUI } from './ui/GameStatsUI';

async function init(): Promise<void> {
  const renderer = new Renderer();
  await renderer.init();

  document.body.appendChild(renderer.canvas);

  const [spritesheetTexture, gridMapData] = await Promise.all([
    loadSpritesheet(),
    loadGridMap(),
  ]);

  const grid = new Grid(gridMapData);
  const scrollEngine = new ScrollEngine(
    grid.width,
    grid.height,
    renderer.width,
    renderer.height,
  );
  renderer.onResize((width, height) => scrollEngine.setViewSize(width, height));

  const gridView = createGridView(grid, spritesheetTexture);
  scrollEngine.world.addChild(gridView);

  renderer.getLayer(LAYERS.BACKGROUND).addChild(scrollEngine.world);

  const inputManager = new InputManager();

  const gameStatsUI = createGameStatsUI();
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
    overlay,
    initiationParams: {
      grid,
      spritesheetTexture,
    },
  });
}

init().catch((err) => console.error('Failed to init:', err));
