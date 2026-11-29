import { CONFIG } from '../config';
import type { Agent } from '../agents/Agent';
import { AgentType } from '../agents/types';

/**
 * Force every non-player agent's speed to 0 while the debug flag is on.
 * Movement is `direction * speed`, so they stay in place. The player is unchanged.
 */
export function suspendNonPlayerAgentMovements(agents: readonly Agent[]): void {
  if (!CONFIG.suspendNonPlayerAgentMovements) return;

  for (const agent of agents) {
    if (agent.type !== AgentType.PLAYER) agent.speed = 0;
  }
}
