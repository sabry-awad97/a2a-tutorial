import type { IAgentRouter, AgentRoutingDecision, AgentType } from '../../domain/interfaces/agent-router.interface.js';
import type { IAIService } from '../../domain/interfaces/ai-service.interface.js';

/**
 * Intelligent agent router using AI to analyze requests and route to appropriate agents
 * Follows the Single Responsibility Principle for routing logic
 */
export class IntelligentAgentRouter implements IAgentRouter {
  constructor(private readonly aiService: IAIService) {}

  async routeMessage(userMessage: string): Promise<AgentRoutingDecision> {
    try {
      const routingPrompt = this.createRoutingPrompt(userMessage);
      const aiResponse = await this.aiService.generateResponse(routingPrompt);
      
      return this.parseRoutingDecision(aiResponse, userMessage);
    } catch (error) {
      console.error("❌ Error in routing decision:", error);
      
      // Fallback to AI Assistant for general queries
      return {
        recommendedAgent: 'ai-assistant' as AgentType,
        confidence: 0.5,
        reasoning: "Defaulting to AI Assistant due to routing error",
        useCollaboration: false
      };
    }
  }

  private createRoutingPrompt(userMessage: string): string {
    return `As an intelligent agent router, analyze this user message and determine the best agent to handle it.

Available Agents:
1. "ai-assistant" - General-purpose AI for broad questions, explanations, coding help, creative tasks, technical guidance
2. "analyst" - Specialized in data analysis, business intelligence, metrics, performance evaluation, risk assessment, financial analysis

User Message: "${userMessage}"

IMPORTANT: You must respond with ONLY a JSON object using these EXACT agent names: "ai-assistant" or "analyst"

Required JSON format:
{
  "recommendedAgent": "ai-assistant",
  "confidence": 0.95,
  "reasoning": "Brief explanation of why this agent is best suited",
  "useCollaboration": false,
  "collaborationAgents": []
}

Routing Guidelines:
- Use "analyst" for: data analysis, business metrics, KPIs, performance evaluation, statistical analysis, risk assessment, financial analysis, ROI calculations, conversion rates, business intelligence
- Use "ai-assistant" for: general questions, coding help, explanations, creative tasks, technical guidance, tutorials, debugging, best practices

Quality Guidelines:
- Set useCollaboration to true if the query would benefit from multiple agent perspectives
- Confidence should be high (0.8+) for clear matches, lower (0.6-0.7) for borderline cases
- Keep reasoning concise but informative
- Always use lowercase agent names with hyphens: "ai-assistant" or "analyst"

Respond with ONLY the JSON object, no other text or formatting.`;
  }

  private parseRoutingDecision(aiResponse: string, originalMessage: string): AgentRoutingDecision {
    try {
      console.log("🔍 Raw AI routing response:", aiResponse);
      
      // Extract JSON from the response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.log("❌ No JSON found in AI response");
        throw new Error("No JSON found in AI response");
      }

      console.log("📋 Extracted JSON:", jsonMatch[0]);
      const decision = JSON.parse(jsonMatch[0]);
      
      // Validate the decision structure
      if (!decision.recommendedAgent || typeof decision.confidence !== 'number') {
        throw new Error("Invalid decision structure");
      }

      // Ensure agent type is valid and normalize
      const validAgents = ['ai-assistant', 'analyst'];
      let normalizedAgent = decision.recommendedAgent;
      
      // Normalize different possible agent names
      if (decision.recommendedAgent === 'AI_ASSISTANT' || decision.recommendedAgent === 'ai_assistant') {
        normalizedAgent = 'ai-assistant';
      } else if (decision.recommendedAgent === 'ANALYST' || decision.recommendedAgent === 'analyst') {
        normalizedAgent = 'analyst';
      }
      
      if (!validAgents.includes(normalizedAgent)) {
        console.log(`⚠️ Invalid agent specified: ${decision.recommendedAgent}, defaulting to AI Assistant`);
        decision.recommendedAgent = 'ai-assistant';
        decision.reasoning = "Invalid agent specified, defaulting to AI Assistant";
      } else {
        decision.recommendedAgent = normalizedAgent;
      }

      // Ensure confidence is within valid range
      decision.confidence = Math.max(0, Math.min(1, decision.confidence));

      return {
        recommendedAgent: decision.recommendedAgent as AgentType,
        confidence: decision.confidence,
        reasoning: decision.reasoning || "No reasoning provided",
        useCollaboration: decision.useCollaboration || false,
        collaborationAgents: decision.collaborationAgents || []
      };

    } catch (error) {
      console.error("❌ Error parsing routing decision:", error);
      console.log("Raw AI response:", aiResponse);
      
      // Fallback decision based on simple keyword matching
      return this.createFallbackDecision(originalMessage);
    }
  }

  private createFallbackDecision(userMessage: string): AgentRoutingDecision {
    const message = userMessage.toLowerCase();
    
    // Keywords that suggest analyst agent
    const analystKeywords = [
      'analyze', 'analysis', 'data', 'metrics', 'performance', 'statistics',
      'business', 'revenue', 'conversion', 'rate', 'percentage', 'trend',
      'risk', 'assessment', 'evaluate', 'measure', 'kpi', 'dashboard',
      'report', 'insight', 'intelligence', 'forecast', 'predict'
    ];

    const hasAnalystKeywords = analystKeywords.some(keyword => message.includes(keyword));

    if (hasAnalystKeywords) {
      return {
        recommendedAgent: 'analyst' as AgentType,
        confidence: 0.7,
        reasoning: "Detected data analysis keywords, routing to Analyst",
        useCollaboration: false
      };
    }

    return {
      recommendedAgent: 'ai-assistant' as AgentType,
      confidence: 0.6,
      reasoning: "General query, routing to AI Assistant",
      useCollaboration: false
    };
  }
}
