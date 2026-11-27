import { CONFIG } from '../config';
import type { Agent } from '../agents/Agent';

/**
 * Apply the current animation frame and horizontal facing to the agent's sprite.
 * Art faces right. directionX === -1 mirrors it. directionX === 0 keeps the last facing,
 * including while the player is idle.
 */
export function syncAgentSprite(agent: Agent): void {
  const view = agent.view;
  if (!view) return;

  view.visible = agent.isAlive();

  if (agent.directionX < 0) agent.facingX = -1;
  else if (agent.directionX > 0) agent.facingX = 1;

  if (agent.isAlive() && agent.animator && agent.locomotion) {
    const moving = agent.directionX !== 0 || agent.directionY !== 0;
    const definition =
      !moving && agent.locomotion.idle
        ? agent.locomotion.idle
        : agent.locomotion.moving;
    agent.animator.play(definition);
    agent.animator.tick();
    view.texture = agent.animator.currentTexture();
  }

  const width = CONFIG.tileSize;
  const offsetX = agent.animator?.currentOffsetX() ?? 0;
  if (agent.facingX < 0) {
    view.scale.x = -1;
    view.x = agent.x + width - offsetX;
  } else {
    view.scale.x = 1;
    view.x = agent.x + offsetX;
  }
  view.y = agent.y;
}
