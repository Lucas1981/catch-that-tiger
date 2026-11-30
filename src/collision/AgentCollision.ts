import { AgentType } from "../agents/types";
import type { Agent } from "../agents/Agent";
import { enqueueSound, SoundId } from "../sound/SoundQueue";

function popPrey(prey: Agent): void {
  if (!prey.isAlive()) return;
  prey.kill();
  enqueueSound(SoundId.Pop);
}

function catchPlayer(player: Agent): void {
  if (!player.isAlive()) return;
  player.kill();
  enqueueSound(SoundId.Meow);
}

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
 * Resolve agent-agent collisions: player+prey → kill prey, enemy+player → kill player.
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
        popPrey(b);
      } else if (a.type === AgentType.PREY && b.type === AgentType.PLAYER) {
        popPrey(a);
      } else if (a.type === AgentType.ENEMY && b.type === AgentType.PLAYER) {
        catchPlayer(b);
      } else if (a.type === AgentType.PLAYER && b.type === AgentType.ENEMY) {
        catchPlayer(a);
      }
    }
  }
}
