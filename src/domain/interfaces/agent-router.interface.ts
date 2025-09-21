/**
 * Interface for agent routing logic following SOLID principles
 */
export interface IAgentRouter {
  /**
   * Analyze a user message and determine the best agent to handle it
   * @param userMessage - The message to analyze
   * @returns The recommended agent type and confidence score
   */
  routeMessage(userMessage: string): Promise<AgentRoutingDecision>;
}

/**
 * Agent routing decision with confidence scoring
 */
export interface AgentRoutingDecision {
  /** The recommended agent to handle the request */
  recommendedAgent: AgentType;
  /** Confidence score (0-1) for the routing decision */
  confidence: number;
  /** Reasoning behind the routing decision */
  reasoning: string;
  /** Whether to use multiple agents for collaboration */
  useCollaboration: boolean;
  /** Secondary agents to involve if collaboration is recommended */
  collaborationAgents?: AgentType[];
}

/**
 * Available agent types in the system
 */
export enum AgentType {
  AI_ASSISTANT = 'ai-assistant',
  ANALYST = 'analyst',
  ORCHESTRATOR = 'orchestrator'
}

/**
 * Agent endpoint configuration
 */
export interface AgentEndpoint {
  type: AgentType;
  name: string;
  url: string;
  port: number;
  specialization: string[];
  capabilities: string[];
}
