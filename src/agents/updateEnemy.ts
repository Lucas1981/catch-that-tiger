import type { Agent } from './Agent';
import type { AgentBehaviour } from './types';
import type { Grid } from '../grid/Grid';
import { resolveAgentGridCollision } from '../collision/CollisionDetector';

const DIRECTION_INTERVAL = 16;

function hitboxCenter(agent: Agent): { x: number; y: number } {
  const h = agent.hitbox;
  return {
    x: agent.x + h.x + h.width / 2,
    y: agent.y + h.y + h.height / 2,
  };
}

/**
 * Sprite origin that puts this agent's hitbox center on the target center.
 * Chase aims at centers, so arrival has to land there too. Copying the
 * player's x/y leaves a gap when the hitbox offsets differ, and the enemy
 * then steps toward the center and snaps back.
 */
function originAligningCenter(agent: Agent, center: number, axis: 'x' | 'y'): number {
  const h = agent.hitbox;
  if (axis === 'x') return center - h.x - h.width / 2;
  return center - h.y - h.height / 2;
}

function randomDirection(): -1 | 0 | 1 {
  const r = Math.random();
  if (r < 1 / 3) return -1;
  if (r < 2 / 3) return 0;
  return 1;
}

/**
 * Creates the updateEnemy behaviour. Enemies chase the player across the full scene.
 * Direction changes every 16 frames.
 */
export function createUpdateEnemyBehaviour(
  getPlayer: () => Agent | undefined,
  grid: Grid
): AgentBehaviour {
  const timers = new Map<Agent, number>();

  return (agent: Agent): void => {
    if (!agent.isAlive()) return;

    let count = timers.get(agent) ?? 0;
    count++;
    timers.set(agent, count);
    if (count >= DIRECTION_INTERVAL) {
      timers.set(agent, 0);
      const player = getPlayer();
      const agentCenter = hitboxCenter(agent);

      if (player?.isAlive()) {
        const playerCenter = hitboxCenter(player);
        const dx = playerCenter.x - agentCenter.x;
        const dy = playerCenter.y - agentCenter.y;
        agent.directionX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
        agent.directionY = dy > 0 ? 1 : dy < 0 ? -1 : 0;
      } else {
        agent.directionX = randomDirection();
        agent.directionY = randomDirection();
      }
    }

    const player = getPlayer();
    const s = agent.speed;
    const stepX = agent.directionX * s;
    const stepY = agent.directionY * s;

    if (player?.isAlive()) {
      const agentCenter = hitboxCenter(agent);
      const playerCenter = hitboxCenter(player);

      const overshootX =
        (agent.directionX > 0 && agentCenter.x < playerCenter.x && agentCenter.x + stepX >= playerCenter.x) ||
        (agent.directionX < 0 && agentCenter.x > playerCenter.x && agentCenter.x + stepX <= playerCenter.x);
      const overshootY =
        (agent.directionY > 0 && agentCenter.y < playerCenter.y && agentCenter.y + stepY >= playerCenter.y) ||
        (agent.directionY < 0 && agentCenter.y > playerCenter.y && agentCenter.y + stepY <= playerCenter.y);

      if (overshootX) {
        agent.x = originAligningCenter(agent, playerCenter.x, 'x');
      } else {
        agent.x += stepX;
      }
      resolveAgentGridCollision(agent, grid, 'x');
      if (overshootX) agent.directionX = 0;

      if (overshootY) {
        agent.y = originAligningCenter(agent, playerCenter.y, 'y');
      } else {
        agent.y += stepY;
      }
      resolveAgentGridCollision(agent, grid, 'y');
      if (overshootY) agent.directionY = 0;
    } else {
      agent.x += stepX;
      resolveAgentGridCollision(agent, grid, 'x');
      agent.y += stepY;
      resolveAgentGridCollision(agent, grid, 'y');
    }
  };
}
