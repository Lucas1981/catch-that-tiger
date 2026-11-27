import { Container, Text } from 'pixi.js';
import type { Agent } from '../agents/Agent';
import { AgentType } from '../agents/types';

const PADDING = 16;
const FONT_SIZE = 24;

export interface GameStatsUI {
  container: Container;
  update(agents: Agent[]): void;
}

/**
 * Create a game stats UI showing mice to catch and snacks eaten.
 * Position: top-left of screen.
 */
export function createGameStatsUI(): GameStatsUI {
  const text = new Text({
    text: 'Mice to catch: 0 | Snacks eaten: 0',
    style: {
      fontFamily: 'Arial',
      fontSize: FONT_SIZE,
      fill: 0xffffff,
    },
  });
  text.x = PADDING;
  text.y = PADDING;

  const container = new Container();
  container.addChild(text);

  function update(agents: Agent[]): void {
    const miceToCatch = agents.filter(
      (a) => a.type === AgentType.PREY && a.isAlive()
    ).length;
    const snacksEaten = agents.filter(
      (a) => a.type === AgentType.ITEM && !a.isAlive()
    ).length;
    text.text = `Mice to catch: ${miceToCatch} | Snacks eaten: ${snacksEaten}`;
  }

  return { container, update };
}
