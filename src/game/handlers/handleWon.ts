import { Container, Text } from 'pixi.js';
import type { Renderer } from '../../graphics/Renderer';
import { GameState } from '../GameState';
import type { GameStateSetter } from '../GameState';
import { waitForFreshKeyPress } from './waitForFreshKeyPress';

/**
 * Handler for the WON state (caught all mice).
 * Shows message, waits for a fresh key press (after any held keys are released),
 * then transitions to TITLE.
 */
export function handleWon(
  renderer: Renderer,
  setGameState: GameStateSetter,
  overlay: Container
): void {
  if (overlay.children.length === 0) {
    const text = new Text({
      text: 'You caught all the mice! Well done! Press any key to play again.',
      style: {
        fontFamily: 'Arial',
        fontSize: 32,
        fill: 0xffffff,
        align: 'center',
      },
    });
    text.anchor.set(0.5);
    overlay.addChild(text);

    waitForFreshKeyPress(() => {
      overlay.removeChildren();
      setGameState(GameState.TITLE);
    });
  }

  const text = overlay.children[0] as Text;
  text.position.set(renderer.width / 2, renderer.height / 2);
}
