#!/usr/bin/env node

import { DefaultRequestHandler, InMemoryTaskStore } from "@a2a-js/sdk/server";
import { A2AExpressApp } from "@a2a-js/sdk/server/express";
import express from "express";
import { AIAgentExecutor } from "../application/agents/hello-agent.js";
import { createAIAgentCard } from "../domain/agent-card.js";
import { GeminiAIService } from "../infrastructure/ai/gemini-ai.service.js";
import { A2AMessageExtractor } from "../infrastructure/message/a2a-message-extractor.js";

/**
 * AI Agent Server following SOLID principles and clean architecture
 */
class AIAgentServer {
  private readonly port: number;
  private readonly serverUrl: string;

  constructor(port: number = 4001) {
    this.port = port;
    this.serverUrl = `http://localhost:${port}`;
  }

  async start(): Promise<void> {
    try {
      // Environment validation is handled by environmentConfig singleton

      console.log("🔄 Starting AI Agent Server...");

      // Dependency injection following SOLID principles
      const aiService = new GeminiAIService();
      const messageExtractor = new A2AMessageExtractor();
      const agentExecutor = new AIAgentExecutor(aiService, messageExtractor);

      // Create agent card and request handler
      const agentCard = createAIAgentCard(this.serverUrl);
      const requestHandler = new DefaultRequestHandler(
        agentCard,
        new InMemoryTaskStore(),
        agentExecutor
      );

      // Setup Express app
      const appBuilder = new A2AExpressApp(requestHandler);
      const expressApp = appBuilder.setupRoutes(express());

      // Health check
      expressApp.get("/health", (req, res) => {
        res.json({
          status: "healthy",
          timestamp: new Date().toISOString(),
          service: "AI Agent Server",
        });
      });

      // Start server
      expressApp.listen(this.port, () => {
        console.log(`🚀 AI Agent Server started!`);
        console.log(`📍 URL: ${this.serverUrl}`);
        console.log(
          `🔗 Agent Card: ${this.serverUrl}/.well-known/agent-card.json`
        );
        console.log(`🧠 AI Model: Google Gemini 1.5 Flash`);
      });

      this.setupGracefulShutdown();
    } catch (error) {
      console.error("💥 Failed to start server:", error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const shutdown = (signal: string) => {
      console.log(`\n🛑 ${signal} received. Shutting down...`);
      process.exit(0);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  }
}

// Start server
const server = new AIAgentServer();
server.start().catch(console.error);
