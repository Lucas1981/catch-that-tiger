import { Container, Graphics, Text } from 'pixi.js';
import type { Renderer } from '../../graphics/Renderer';
import { GameState } from '../GameState';
import type { GameStateSetter } from '../GameState';
import { CONFIG } from '../../config';
import { waitForFreshKeyPress } from './waitForFreshKeyPress';

/**
 * Handler for the TITLE state. Shows black overlay with title and
 * "Press any key to start", waits for a fresh key press, then transitions to INITIATION.
 */
export function handleTitle(
  _renderer: Renderer,
  setGameState: GameStateSetter,
  overlay: Container
): void {
  if (overlay.children.length > 0) return;

  const bg = new Graphics()
    .rect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height)
    .fill(0x000000);
  overlay.addChild(bg);

  const titleText = new Text({
    text: 'Catch Those Mice!',
    style: {
      fontFamily: 'Arial',
      fontSize: 48,
      fill: 0xffffff,
      align: 'center',
    },
  });
  titleText.anchor.set(0.5);
  titleText.x = CONFIG.canvas.width / 2;
  titleText.y = CONFIG.canvas.height / 2 - 30;
  overlay.addChild(titleText);

  const subText = new Text({
    text: 'Press any key to start',
    style: {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xcccccc,
      align: 'center',
    },
  });
  subText.anchor.set(0.5);
  subText.x = CONFIG.canvas.width / 2;
  subText.y = CONFIG.canvas.height / 2 + 30;
  overlay.addChild(subText);

  waitForFreshKeyPress(() => {
    overlay.removeChildren();
    setGameState(GameState.INITIATION);
  });
}
