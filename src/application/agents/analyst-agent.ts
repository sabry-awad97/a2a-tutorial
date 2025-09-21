import { v4 as uuidv4 } from "uuid";
import type { Message } from "@a2a-js/sdk";
import type { RequestContext, ExecutionEventBus } from "@a2a-js/sdk/server";
import type { IAgentExecutor } from "../../domain/interfaces/agent-executor.interface.js";
import type { IAIService } from "../../domain/interfaces/ai-service.interface.js";
import type { IMessageExtractor } from "../../domain/interfaces/message-extractor.interface.js";

/**
 * Analyst Agent Executor - Specialized in data analysis and insights
 * Implements SOLID principles with dependency injection
 */
export class AnalystAgentExecutor implements IAgentExecutor {
  constructor(
    private readonly aiService: IAIService,
    private readonly messageExtractor: IMessageExtractor
  ) {}

  async execute(
    requestContext: RequestContext,
    eventBus: ExecutionEventBus
  ): Promise<void> {
    try {
      console.log("📊 Analyst Agent processing request");
      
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

      console.log(`📈 Analyzing: "${userMessage}"`);

      // Generate specialized analysis response
      const analysisPrompt = this.createAnalysisPrompt(userMessage);
      const aiResponse = await this.aiService.generateResponse(analysisPrompt);

      // Send response with analyst signature
      const formattedResponse = this.formatAnalystResponse(aiResponse);
      await this.sendResponse(eventBus, requestContext.contextId, formattedResponse);

    } catch (error) {
      console.error("❌ Error in Analyst Agent:", error);
      await this.sendErrorResponse(
        eventBus,
        requestContext.contextId,
        `Analysis error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async cancelTask(): Promise<void> {
    console.log("🛑 Analyst Agent task cancellation requested");
  }

  private createAnalysisPrompt(userMessage: string): string {
    return `As a specialized Data Analyst Agent, analyze the following request with focus on:
- Data patterns and trends
- Statistical insights
- Actionable recommendations
- Risk assessment
- Performance metrics

User Request: ${userMessage}

Provide a structured analysis with clear insights and recommendations.`;
  }

  private formatAnalystResponse(response: string): string {
    return `📊 **Analyst Agent Report**\n\n${response}\n\n---\n*Analysis completed by Analyst Agent*`;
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
        text: `📊 Analyst Agent: I apologize, but ${errorMessage}. Please provide data or questions for analysis.`
      }],
      contextId,
    };

    eventBus.publish(response);
    eventBus.finished();
  }
}
