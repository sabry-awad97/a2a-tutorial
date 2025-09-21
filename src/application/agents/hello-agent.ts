import { v4 as uuidv4 } from "uuid";
import type { Message } from "@a2a-js/sdk";
import type { RequestContext, ExecutionEventBus } from "@a2a-js/sdk/server";
import type { IAgentExecutor } from "../../domain/interfaces/agent-executor.interface.js";
import type { IAIService } from "../../domain/interfaces/ai-service.interface.js";
import type { IMessageExtractor } from "../../domain/interfaces/message-extractor.interface.js";

/**
 * AI Agent Executor implementing SOLID principles
 * - Single Responsibility: Handles AI agent execution logic
 * - Open/Closed: Extensible through dependency injection
 * - Liskov Substitution: Implements IAgentExecutor interface
 * - Interface Segregation: Uses focused interfaces
 * - Dependency Inversion: Depends on abstractions, not concretions
 */
export class AIAgentExecutor implements IAgentExecutor {
  constructor(
    private readonly aiService: IAIService,
    private readonly messageExtractor: IMessageExtractor
  ) {}

  async execute(
    requestContext: RequestContext,
    eventBus: ExecutionEventBus
  ): Promise<void> {
    try {
      console.log(" AI Agent processing request");
      
      // Extract user message using injected service
      const userMessage = this.messageExtractor.extractMessage(requestContext);
      
      if (!userMessage) {
        await this.sendErrorResponse(
          eventBus,
          requestContext.contextId,
          "No valid message found in request"
        );
        return;
      }

      console.log(` Processing: "${userMessage}"`);

      // Generate AI response using injected service
      const aiResponse = await this.aiService.generateResponse(userMessage);

      // Send response
      await this.sendResponse(eventBus, requestContext.contextId, aiResponse);

    } catch (error) {
      console.error(" Error in AI Agent:", error);
      await this.sendErrorResponse(
        eventBus,
        requestContext.contextId,
        `Processing error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async cancelTask(): Promise<void> {
    console.log(" AI Agent task cancellation requested");
  }

  private async sendResponse(
    eventBus: ExecutionEventBus,
    contextId: string,
    text: string
  ): Promise<void> {
    const responseMessage: Message = {
      kind: "message",
      messageId: uuidv4(),
      role: "agent",
      parts: [{ kind: "text", text }],
      contextId,
    };

    eventBus.publish(responseMessage);
    eventBus.finished();
  }

  private async sendErrorResponse(
    eventBus: ExecutionEventBus,
    contextId: string,
    errorMessage: string
  ): Promise<void> {
    const response: Message = {
      kind: "message",
      messageId: uuidv4(),
      role: "agent",
      parts: [{ 
        kind: "text", 
        text: `I apologize, but ${errorMessage}. Please try rephrasing your request.`
      }],
      contextId,
    };

    eventBus.publish(response);
    eventBus.finished();
  }
}
