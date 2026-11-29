import { Graphics, type Container } from 'pixi.js';
import { CONFIG } from '../config';
import type { Agent } from '../agents/Agent';

const DEBUG_LABEL = 'debugHitboxes';

/**
 * Draw living agents' hitboxes as red rectangles in world space, above their sprites.
 * No-op (and removes any overlay) when CONFIG.debugShowHitboxes is false.
 */
export function syncDebugHitboxes(world: Container, agents: readonly Agent[]): void {
  const existing = world.children.find((child) => child.label === DEBUG_LABEL);

  if (!CONFIG.debugShowHitboxes) {
    existing?.removeFromParent();
    return;
  }

  const graphics = existing instanceof Graphics ? existing : new Graphics();
  graphics.label = DEBUG_LABEL;
  graphics.eventMode = 'none';
  world.addChild(graphics);

  graphics.clear();
  for (const agent of agents) {
    if (!agent.isAlive()) continue;
    const { x, y, width, height } = agent.hitbox;
    graphics.rect(agent.x + x, agent.y + y, width, height);
  }
  graphics.stroke({ width: 2, color: 0xff0000 });
}
