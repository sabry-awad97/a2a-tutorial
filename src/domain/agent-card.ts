import type { AgentCard } from "@a2a-js/sdk";

/**
 * Domain configuration for the AI Agent.
 * This represents the agent's identity and capabilities following DDD principles.
 */
export const createAIAgentCard = (serverUrl: string): AgentCard => ({
  name: "AI Assistant Agent",
  description: "An intelligent agent powered by Google Gemini that can help with various tasks, answer questions, and provide assistance.",
  protocolVersion: "0.3.0",
  version: "1.0.0",
  url: serverUrl,
  skills: [
    { 
      id: "chat", 
      name: "Intelligent Chat", 
      description: "Engage in intelligent conversation and answer questions", 
      tags: ["chat", "ai", "assistant"] 
    },
    {
      id: "analysis",
      name: "Text Analysis",
      description: "Analyze and summarize text content",
      tags: ["analysis", "nlp", "summarization"]
    },
    {
      id: "help",
      name: "General Help",
      description: "Provide help and guidance on various topics",
      tags: ["help", "support", "guidance"]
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
