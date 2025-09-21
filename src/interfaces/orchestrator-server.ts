#!/usr/bin/env node

import express from "express";
import { DefaultRequestHandler, InMemoryTaskStore } from "@a2a-js/sdk/server";
import { A2AExpressApp } from "@a2a-js/sdk/server/express";
import { OrchestratorAgentExecutor } from "../application/agents/orchestrator-agent.js";
import { GeminiAIService } from "../infrastructure/ai/gemini-ai.service.js";
import { A2AMessageExtractor } from "../infrastructure/message/a2a-message-extractor.js";
import { IntelligentAgentRouter } from "../infrastructure/routing/intelligent-router.js";
import { createOrchestratorAgentCard } from "../domain/agent-cards/orchestrator-card.js";

/**
 * Orchestrator Agent Server - Intelligent routing and coordination
 */
class OrchestratorAgentServer {
  private readonly port: number;
  private readonly serverUrl: string;

  constructor(port: number = 4003) {
    this.port = port;
    this.serverUrl = `http://localhost:${port}`;
  }

  async start(): Promise<void> {
    try {
      console.log("🔄 Starting Orchestrator Agent Server...");

      // Dependency injection following SOLID principles
      const aiService = new GeminiAIService({
        maxTokens: 300, // Focused tokens for routing decisions
        temperature: 0.1, // Very low temperature for consistent routing
      });
      
      const messageExtractor = new A2AMessageExtractor();
      const agentRouter = new IntelligentAgentRouter(aiService);
      const agentExecutor = new OrchestratorAgentExecutor(messageExtractor, agentRouter);

      // Create agent card and request handler
      const agentCard = createOrchestratorAgentCard(this.serverUrl);
      const requestHandler = new DefaultRequestHandler(
        agentCard,
        new InMemoryTaskStore(),
        agentExecutor
      );

      // Setup Express app
      const appBuilder = new A2AExpressApp(requestHandler);
      const expressApp = appBuilder.setupRoutes(express());

      // Health check with routing status
      expressApp.get('/health', (req, res) => {
        res.json({ 
          status: 'healthy', 
          timestamp: new Date().toISOString(),
          service: 'Orchestrator Agent Server',
          role: 'Intelligent Request Router & Agent Coordinator',
          connectedAgents: [
            { name: 'AI Assistant', port: 4001, status: 'available' },
            { name: 'Data Analyst', port: 4002, status: 'available' }
          ]
        });
      });

      // Routing status endpoint
      expressApp.get('/routing-status', (req, res) => {
        res.json({
          orchestrator: {
            name: 'Orchestrator Agent',
            port: this.port,
            capabilities: ['intelligent-routing', 'multi-agent-collaboration']
          },
          availableAgents: [
            {
              type: 'ai-assistant',
              name: 'AI Assistant Agent',
              port: 4001,
              specialization: ['general-purpose', 'coding', 'explanations'],
              url: 'http://localhost:4001'
            },
            {
              type: 'analyst',
              name: 'Data Analyst Agent', 
              port: 4002,
              specialization: ['data-analysis', 'business-intelligence'],
              url: 'http://localhost:4002'
            }
          ],
          routingStrategy: 'AI-powered intelligent analysis with fallback keyword matching'
        });
      });

      // Start server
      expressApp.listen(this.port, () => {
        console.log(`🎭 Orchestrator Agent Server started!`);
        console.log(`📍 URL: ${this.serverUrl}`);
        console.log(`🔗 Agent Card: ${this.serverUrl}/.well-known/agent-card.json`);
        console.log(`🧠 AI Model: Google Gemini 1.5 Flash (Routing Mode)`);
        console.log(`🎯 Role: Intelligent Request Router & Agent Coordinator`);
        console.log(`📊 Routing Status: ${this.serverUrl}/routing-status`);
        console.log("");
        console.log("🔗 Connected Agents:");
        console.log("  • AI Assistant Agent (port 4001) - General purpose");
        console.log("  • Data Analyst Agent (port 4002) - Data analysis");
        console.log("");
        console.log("💡 Send any request to this orchestrator and it will");
        console.log("   intelligently route it to the most appropriate agent!");
      });

      this.setupGracefulShutdown();

    } catch (error) {
      console.error("💥 Failed to start Orchestrator Agent server:", error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const shutdown = (signal: string) => {
      console.log(`\n🛑 ${signal} received. Shutting down Orchestrator Agent...`);
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  }
}

// Start server
const server = new OrchestratorAgentServer();
server.start().catch(console.error);
