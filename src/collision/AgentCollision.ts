import { AgentType } from "../agents/types";
import type { Agent } from "../agents/Agent";

function hitboxOverlaps(a: Agent, b: Agent): boolean {
  const aLeft = a.x + a.hitbox.x;
  const aRight = aLeft + a.hitbox.width;
  const aTop = a.y + a.hitbox.y;
  const aBottom = aTop + a.hitbox.height;

  const bLeft = b.x + b.hitbox.x;
  const bRight = bLeft + b.hitbox.width;
  const bTop = b.y + b.hitbox.y;
  const bBottom = bTop + b.hitbox.height;

  return aLeft < bRight && aRight > bLeft && aTop < bBottom && aBottom > bTop;
}

/**
 * Resolve agent-agent collisions: player+prey → kill prey, player+item → kill item,
 * enemy+player → kill player.
 */
export function resolveAgentAgentCollisions(agents: Agent[]): void {
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (!a.isAlive()) continue;

    for (let j = i + 1; j < agents.length; j++) {
      const b = agents[j];
      if (!b.isAlive()) continue;
      if (!hitboxOverlaps(a, b)) continue;

      if (a.type === AgentType.PLAYER && b.type === AgentType.PREY) {
        b.kill();
      } else if (a.type === AgentType.PREY && b.type === AgentType.PLAYER) {
        a.kill();
      } else if (a.type === AgentType.PLAYER && b.type === AgentType.ITEM) {
        b.kill();
      } else if (a.type === AgentType.ITEM && b.type === AgentType.PLAYER) {
        a.kill();
      } else if (a.type === AgentType.ENEMY && b.type === AgentType.PLAYER) {
        b.kill();
      } else if (a.type === AgentType.PLAYER && b.type === AgentType.ENEMY) {
        a.kill();
      }
    }
  }
}
