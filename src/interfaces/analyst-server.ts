#!/usr/bin/env node

import express from "express";
import { DefaultRequestHandler, InMemoryTaskStore } from "@a2a-js/sdk/server";
import { A2AExpressApp } from "@a2a-js/sdk/server/express";
import { AnalystAgentExecutor } from "../application/agents/analyst-agent.js";
import { GeminiAIService } from "../infrastructure/ai/gemini-ai.service.js";
import { A2AMessageExtractor } from "../infrastructure/message/a2a-message-extractor.js";
import { createAnalystAgentCard } from "../domain/agent-cards/analyst-card.js";

/**
 * Analyst Agent Server - Specialized in data analysis and insights
 */
class AnalystAgentServer {
  private readonly port: number;
  private readonly serverUrl: string;

  constructor(port: number = 4002) {
    this.port = port;
    this.serverUrl = `http://localhost:${port}`;
  }

  async start(): Promise<void> {
    try {
      console.log("🔄 Starting Analyst Agent Server...");

      // Dependency injection following SOLID principles
      const aiService = new GeminiAIService({
        maxTokens: 800, // More tokens for detailed analysis
        temperature: 0.3, // Lower temperature for more focused analysis
      });
      const messageExtractor = new A2AMessageExtractor();
      const agentExecutor = new AnalystAgentExecutor(aiService, messageExtractor);

      // Create agent card and request handler
      const agentCard = createAnalystAgentCard(this.serverUrl);
      const requestHandler = new DefaultRequestHandler(
        agentCard,
        new InMemoryTaskStore(),
        agentExecutor
      );

      // Setup Express app
      const appBuilder = new A2AExpressApp(requestHandler);
      const expressApp = appBuilder.setupRoutes(express());

      // Health check
      expressApp.get('/health', (req, res) => {
        res.json({ 
          status: 'healthy', 
          timestamp: new Date().toISOString(),
          service: 'Analyst Agent Server',
          specialization: 'Data Analysis & Business Intelligence'
        });
      });

      // Start server
      expressApp.listen(this.port, () => {
        console.log(`📊 Analyst Agent Server started!`);
        console.log(`📍 URL: ${this.serverUrl}`);
        console.log(`🔗 Agent Card: ${this.serverUrl}/.well-known/agent-card.json`);
        console.log(`🧠 AI Model: Google Gemini 1.5 Flash (Analysis Mode)`);
        console.log(`🎯 Specialization: Data Analysis & Business Intelligence`);
      });

      this.setupGracefulShutdown();

    } catch (error) {
      console.error("💥 Failed to start Analyst Agent server:", error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const shutdown = (signal: string) => {
      console.log(`\n🛑 ${signal} received. Shutting down Analyst Agent...`);
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  }
}

// Start server
const server = new AnalystAgentServer();
server.start().catch(console.error);
