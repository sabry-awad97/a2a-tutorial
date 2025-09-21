import { v4 as uuidv4 } from "uuid";
import type { Message } from "@a2a-js/sdk";
import type { RequestContext, ExecutionEventBus } from "@a2a-js/sdk/server";
import { A2AClient } from "@a2a-js/sdk/client";
import type { IAgentExecutor } from "../../domain/interfaces/agent-executor.interface.js";
import type { IMessageExtractor } from "../../domain/interfaces/message-extractor.interface.js";
import type { IAgentRouter, AgentType, AgentEndpoint } from "../../domain/interfaces/agent-router.interface.js";

/**
 * Orchestrator Agent Executor - Routes requests to appropriate specialized agents
 * Implements SOLID principles with dependency injection and intelligent routing
 */
export class OrchestratorAgentExecutor implements IAgentExecutor {
  private agentClients: Map<AgentType, A2AClient> = new Map();
  private readonly agentEndpoints: AgentEndpoint[] = [
    {
      type: 'ai-assistant' as AgentType,
      name: 'AI Assistant Agent',
      url: 'http://localhost:4001/.well-known/agent-card.json',
      port: 4001,
      specialization: ['general-purpose', 'coding', 'explanations', 'creative'],
      capabilities: ['chat', 'analysis', 'help']
    },
    {
      type: 'analyst' as AgentType,
      name: 'Data Analyst Agent',
      url: 'http://localhost:4002/.well-known/agent-card.json',
      port: 4002,
      specialization: ['data-analysis', 'business-intelligence', 'metrics'],
      capabilities: ['data-analysis', 'business-intelligence', 'risk-assessment', 'performance-metrics']
    }
  ];

  constructor(
    private readonly messageExtractor: IMessageExtractor,
    private readonly agentRouter: IAgentRouter
  ) {}

  async execute(
    requestContext: RequestContext,
    eventBus: ExecutionEventBus
  ): Promise<void> {
    try {
      console.log("🎯 Orchestrator Agent processing request");
      
      // Extract user message
      const userMessage = this.messageExtractor.extractMessage(requestContext);
      
      if (!userMessage) {
        await this.sendErrorResponse(
          eventBus,
          requestContext.contextId,
          "No valid message found in request"
        );
        return;
      }

      console.log(`🧠 Orchestrator analyzing: "${userMessage}"`);

      // Get routing decision from intelligent router
      const routingDecision = await this.agentRouter.routeMessage(userMessage);
      
      console.log(`🎯 Routing decision: ${routingDecision.recommendedAgent} (confidence: ${routingDecision.confidence})`);
      console.log(`💭 Reasoning: ${routingDecision.reasoning}`);

      // Initialize agent clients if needed
      await this.initializeAgentClients();

      if (routingDecision.useCollaboration && routingDecision.collaborationAgents?.length) {
        // Handle collaborative response
        await this.handleCollaborativeRequest(userMessage, routingDecision, eventBus, requestContext.contextId);
      } else {
        // Handle single agent routing
        await this.handleSingleAgentRequest(userMessage, routingDecision, eventBus, requestContext.contextId);
      }

    } catch (error) {
      console.error("❌ Error in Orchestrator Agent:", error);
      await this.sendErrorResponse(
        eventBus,
        requestContext.contextId,
        `Orchestration error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async cancelTask(): Promise<void> {
    console.log("🛑 Orchestrator Agent task cancellation requested");
  }

  private async initializeAgentClients(): Promise<void> {
    for (const endpoint of this.agentEndpoints) {
      if (!this.agentClients.has(endpoint.type)) {
        try {
          console.log(`🔗 Connecting to ${endpoint.name}...`);
          const client = await A2AClient.fromCardUrl(endpoint.url);
          this.agentClients.set(endpoint.type, client);
          console.log(`✅ Connected to ${endpoint.name}`);
        } catch (error) {
          console.error(`❌ Failed to connect to ${endpoint.name}:`, error);
        }
      }
    }
  }

  private async handleSingleAgentRequest(
    userMessage: string,
    routingDecision: any,
    eventBus: ExecutionEventBus,
    contextId: string
  ): Promise<void> {
    const targetAgent = routingDecision.recommendedAgent as AgentType;
    const client = this.agentClients.get(targetAgent);
    
    if (!client) {
      await this.sendErrorResponse(
        eventBus,
        contextId,
        `Target agent ${targetAgent} is not available`
      );
      return;
    }

    try {
      // Send message to target agent
      const response = await this.sendToAgent(client, userMessage);
      
      // Format orchestrator response
      const orchestratorResponse = this.formatOrchestratorResponse(
        response,
        targetAgent,
        routingDecision.reasoning,
        routingDecision.confidence
      );

      await this.sendResponse(eventBus, contextId, orchestratorResponse);

    } catch (error) {
      console.error(`❌ Error communicating with ${targetAgent}:`, error);
      await this.sendErrorResponse(
        eventBus,
        contextId,
        `Failed to get response from ${targetAgent}`
      );
    }
  }

  private async handleCollaborativeRequest(
    userMessage: string,
    routingDecision: any,
    eventBus: ExecutionEventBus,
    contextId: string
  ): Promise<void> {
    const responses: Array<{ agent: AgentType; response: string }> = [];

    // Get responses from all collaboration agents
    for (const agentType of [routingDecision.recommendedAgent, ...routingDecision.collaborationAgents]) {
      const client = this.agentClients.get(agentType as AgentType);
      
      if (client) {
        try {
          const response = await this.sendToAgent(client, userMessage);
          responses.push({ agent: agentType as AgentType, response });
        } catch (error) {
          console.error(`❌ Error getting response from ${agentType}:`, error);
        }
      }
    }

    // Format collaborative response
    const collaborativeResponse = this.formatCollaborativeResponse(
      responses,
      routingDecision.reasoning,
      userMessage
    );

    await this.sendResponse(eventBus, contextId, collaborativeResponse);
  }

  private async sendToAgent(client: A2AClient, message: string): Promise<string> {
    const sendParams = {
      message: {
        messageId: uuidv4(),
        role: "user" as const,
        parts: [{ kind: "text" as const, text: message }],
        kind: "message" as const,
      },
    };

    const response = await client.sendMessage(sendParams);

    if ("error" in response) {
      throw new Error(`Agent error: ${response.error.message}`);
    }

    const result = response.result as Message;
    const textPart = result.parts.find(part => part.kind === "text");
    return textPart?.text || "[No text response]";
  }

  private formatOrchestratorResponse(
    agentResponse: string,
    targetAgent: AgentType,
    reasoning: string,
    confidence: number
  ): string {
    const agentName = targetAgent === 'ai-assistant' ? 'AI Assistant' : 'Data Analyst';
    const confidenceEmoji = confidence >= 0.8 ? '🎯' : confidence >= 0.6 ? '🤔' : '❓';
    
    return `🎭 **Orchestrator Agent Response**

${confidenceEmoji} **Routing Decision**: Directed to ${agentName}
📋 **Reasoning**: ${reasoning}
📊 **Confidence**: ${Math.round(confidence * 100)}%

---

**${agentName} Response:**
${agentResponse}

---
*Orchestrated by Orchestrator Agent - Intelligent request routing*`;
  }

  private formatCollaborativeResponse(
    responses: Array<{ agent: AgentType; response: string }>,
    reasoning: string,
    originalQuery: string
  ): string {
    let collaborativeResponse = `🎭 **Orchestrator Agent - Collaborative Response**

📋 **Routing Decision**: Multi-agent collaboration recommended
💭 **Reasoning**: ${reasoning}
❓ **Original Query**: "${originalQuery}"

---

`;

    responses.forEach(({ agent, response }) => {
      const agentName = agent === 'ai-assistant' ? '🤖 AI Assistant' : '📊 Data Analyst';
      collaborativeResponse += `**${agentName} Perspective:**
${response}

---

`;
    });

    collaborativeResponse += `🎯 **Orchestrator Summary**: Multiple expert perspectives provided above for comprehensive coverage of your request.

*Orchestrated by Orchestrator Agent - Multi-agent collaboration*`;

    return collaborativeResponse;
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
        text: `🎭 Orchestrator Agent: I apologize, but ${errorMessage}. Please try rephrasing your request.`
      }],
      contextId,
    };

    eventBus.publish(response);
    eventBus.finished();
  }
}
