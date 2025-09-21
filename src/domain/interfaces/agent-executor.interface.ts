import type { RequestContext, ExecutionEventBus } from "@a2a-js/sdk/server";

/**
 * Interface for agent executors following the Single Responsibility Principle
 */
export interface IAgentExecutor {
  /**
   * Execute the agent's main functionality
   */
  execute(requestContext: RequestContext, eventBus: ExecutionEventBus): Promise<void>;

  /**
   * Handle task cancellation
   */
  cancelTask(): Promise<void>;
}
