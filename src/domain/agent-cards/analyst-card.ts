import type { AgentCard } from "@a2a-js/sdk";

/**
 * Domain configuration for the Analyst Agent.
 * Specialized in data analysis, insights, and recommendations
 */
export const createAnalystAgentCard = (serverUrl: string): AgentCard => ({
  name: "Data Analyst Agent",
  description: "Specialized AI agent for data analysis, statistical insights, and business intelligence. Provides structured analysis and actionable recommendations.",
  protocolVersion: "0.3.0",
  version: "1.0.0",
  url: serverUrl,
  skills: [
    { 
      id: "data-analysis", 
      name: "Data Analysis", 
      description: "Analyze datasets and identify patterns, trends, and insights", 
      tags: ["analysis", "data", "statistics", "insights"] 
    },
    {
      id: "business-intelligence",
      name: "Business Intelligence",
      description: "Provide business insights and strategic recommendations",
      tags: ["business", "intelligence", "strategy", "recommendations"]
    },
    {
      id: "risk-assessment",
      name: "Risk Assessment",
      description: "Evaluate risks and provide mitigation strategies",
      tags: ["risk", "assessment", "mitigation", "security"]
    },
    {
      id: "performance-metrics",
      name: "Performance Metrics",
      description: "Calculate and interpret key performance indicators",
      tags: ["metrics", "kpi", "performance", "measurement"]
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
