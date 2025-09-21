import type { AgentCard } from "@a2a-js/sdk";

/**
 * Domain configuration for the Orchestrator Agent.
 * Intelligent routing and coordination of specialized agents
 */
export const createOrchestratorAgentCard = (serverUrl: string): AgentCard => ({
  name: "Orchestrator Agent",
  description: "Intelligent agent orchestrator that analyzes requests and routes them to the most appropriate specialized agents. Provides unified access to multiple AI capabilities through smart routing and collaboration.",
  protocolVersion: "0.3.0",
  version: "1.0.0",
  url: serverUrl,
  skills: [
    { 
      id: "intelligent-routing", 
      name: "Intelligent Routing", 
      description: "Analyze requests and route to the most appropriate specialized agent", 
      tags: ["routing", "orchestration", "intelligence", "coordination"] 
    },
    {
      id: "multi-agent-collaboration",
      name: "Multi-Agent Collaboration",
      description: "Coordinate multiple agents for comprehensive responses",
      tags: ["collaboration", "coordination", "multi-agent", "synthesis"]
    },
    {
      id: "unified-interface",
      name: "Unified Interface",
      description: "Single point of access to all specialized agent capabilities",
      tags: ["interface", "gateway", "unified", "access"]
    },
    {
      id: "request-analysis",
      name: "Request Analysis",
      description: "Analyze and categorize incoming requests for optimal routing",
      tags: ["analysis", "categorization", "nlp", "understanding"]
    }
  ],
  capabilities: {
    streaming: false,
    pushNotifications: false,
    stateTransitionHistory: false,
  },
  defaultInputModes: ["text/plain"],
  defaultOutputModes: ["text/plain"],
});
