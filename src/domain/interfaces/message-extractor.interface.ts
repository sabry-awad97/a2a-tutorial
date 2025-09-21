import type { RequestContext } from "@a2a-js/sdk/server";

/**
 * Interface for message extraction following the Single Responsibility Principle
 */
export interface IMessageExtractor {
  /**
   * Extract user message from request context
   */
  extractMessage(requestContext: RequestContext): string | null;
}
