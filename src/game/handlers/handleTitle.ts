import { Container, Graphics, Text } from 'pixi.js';
import type { Renderer } from '../../graphics/Renderer';
import { GameState } from '../GameState';
import type { GameStateSetter } from '../GameState';
import { waitForFreshKeyPress } from './waitForFreshKeyPress';

/**
 * Handler for the TITLE state. Shows black overlay with title and
 * "Press any key to start", waits for a fresh key press, then transitions to INITIATION.
 */
export function handleTitle(
  renderer: Renderer,
  setGameState: GameStateSetter,
  overlay: Container
): void {
  const width = renderer.width;
  const height = renderer.height;

  if (overlay.children.length === 0) {
    const bg = new Graphics().rect(0, 0, width, height).fill(0x000000);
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
    overlay.addChild(subText);

    waitForFreshKeyPress(() => {
      overlay.removeChildren();
      setGameState(GameState.INITIATION);
    });
  }

  const bg = overlay.children[0] as Graphics;
  const layoutKey = `${width}x${height}`;
  if (bg.label !== layoutKey) {
    bg.clear().rect(0, 0, width, height).fill(0x000000);
    bg.label = layoutKey;
  }

  const titleText = overlay.children[1] as Text;
  const subText = overlay.children[2] as Text;
  titleText.position.set(width / 2, height / 2 - 30);
  subText.position.set(width / 2, height / 2 + 30);
}
