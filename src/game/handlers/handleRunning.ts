import { AgentType } from "../../agents/types";
import type { Agent } from "../../agents/Agent";
import type { Renderer } from "../../graphics/Renderer";
import type { ScrollEngine } from "../../scroll/ScrollEngine";
import type { InputManager } from "../../input/InputManager";
import { GameState } from "../GameState";
import type { GameStateSetter } from "../GameState";
import { resolveAgentAgentCollisions } from "../../collision/AgentCollision";
import { syncAgentSprite } from "../../animation/syncAgentSprite";
import { syncDebugHitboxes } from "../../debug/syncDebugHitboxes";
import { suspendNonPlayerAgentMovements } from "../../debug/suspendNonPlayerAgentMovements";
import { enqueueSound, SoundId } from "../../sound/SoundQueue";

export interface RunningContext {
  scrollEngine?: ScrollEngine;
  inputManager?: InputManager;
  agents?: Agent[];
  updateGameStats?: (agents: Agent[]) => void;
}

/**
 * Handler for the RUNNING state (active gameplay).
 * Updates all agents, resolves grid collisions, camera follows player.
 */
export function handleRunning(
  _renderer: Renderer,
  setGameState: GameStateSetter,
  context?: RunningContext,
): void {
  const { scrollEngine, agents = [], updateGameStats } = context ?? {};

  suspendNonPlayerAgentMovements(agents);

  for (const agent of agents) {
    agent.update();
  }

  resolveAgentAgentCollisions(agents);

  if (updateGameStats) updateGameStats(agents);

  const player = agents.find((a) => a.type === AgentType.PLAYER);
  if (player && scrollEngine) {
    scrollEngine.follow(player.x, player.y);
  }

  if (player && !player.isAlive()) {
    setGameState(GameState.LOST);
    return;
  }

  const alivePreyCount = agents.filter(
    (a) => a.type === AgentType.PREY && a.isAlive()
  ).length;
  if (alivePreyCount === 0) {
    enqueueSound(SoundId.Purr);
    setGameState(GameState.WON);
    return;
  }

  for (const agent of agents) {
    syncAgentSprite(agent);
  }

  if (scrollEngine) {
    syncDebugHitboxes(scrollEngine.world, agents);
  }
}
