#!/usr/bin/env bun
// orchestrator-chat.ts - Chat interface for the Orchestrator Agent
import { A2AClient } from "@a2a-js/sdk/client";
import type { Message, MessageSendParams } from "@a2a-js/sdk";
import { v4 as uuidv4 } from "uuid";
import * as readline from "readline";
import { stdin as input, stdout as output } from "process";

/**
 * Orchestrator Chat CLI - Talk to the orchestrator and watch it route requests
 */
class OrchestratorChatCLI {
  private client: A2AClient | null = null;
  private rl: readline.Interface;
  private orchestratorUrl = "http://localhost:4003/.well-known/agent-card.json";
  private conversationHistory: Array<{ role: 'user' | 'orchestrator', message: string, timestamp: Date }> = [];

  constructor() {
    this.rl = readline.createInterface({ input, output });
  }

  async initialize(): Promise<void> {
    try {
      console.log("🔄 Connecting to Orchestrator Agent...");
      this.client = await A2AClient.fromCardUrl(this.orchestratorUrl);
      console.log("✅ Connected to Orchestrator Agent successfully!");
    } catch (error) {
      console.error("❌ Failed to connect to Orchestrator Agent:", error);
      
      if (error instanceof Error && error.message.includes("ECONNREFUSED")) {
        console.log("\n💡 Make sure all agents are running:");
        console.log("   Terminal 1: bun start (AI Assistant - port 4001)");
        console.log("   Terminal 2: bun run analyst (Analyst - port 4002)");
        console.log("   Terminal 3: bun run orchestrator (Orchestrator - port 4003)");
        console.log("\n🔑 And ensure you have set your Google AI API key:");
        console.log("   export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here");
      }
      
      throw error;
    }
  }

  async sendMessage(messageText: string): Promise<string> {
    if (!this.client) {
      throw new Error("Client not initialized. Call initialize() first.");
    }

    try {
      const sendParams: MessageSendParams = {
        message: {
          messageId: uuidv4(),
          role: "user",
          parts: [{ kind: "text", text: messageText }],
          kind: "message",
        },
      };

      const response = await this.client.sendMessage(sendParams);

      if ("error" in response) {
        throw new Error(`Orchestrator error: ${response.error.message}`);
      }

      const result = response.result as Message;
      const textPart = result.parts.find(part => part.kind === "text");
      return textPart?.text || "[No text response]";

    } catch (error) {
      console.error("❌ Failed to send message:", error);
      throw error;
    }
  }

  private displayWelcome(): void {
    console.clear();
    console.log("🎭 Orchestrator Agent Chat");
    console.log("=" .repeat(70));
    console.log("🧠 Intelligent Request Router & Agent Coordinator");
    console.log("🎯 Send any request and watch it get routed to the right agent!");
    console.log("");
    console.log("🤖 Available Agents:");
    console.log("  • AI Assistant (port 4001) - General purpose, coding, explanations");
    console.log("  • Data Analyst (port 4002) - Data analysis, business intelligence");
    console.log("");
    console.log("💬 The orchestrator will:");
    console.log("  1. 🧠 Analyze your request using AI");
    console.log("  2. 🎯 Route it to the most appropriate agent");
    console.log("  3. 📋 Show you the routing decision and reasoning");
    console.log("  4. 🤖 Return the specialized agent's response");
    console.log("");
    console.log("📋 Available commands:");
    console.log("   /examples  - Show example requests for different agents");
    console.log("   /status    - Check agent connection status");
    console.log("   /history   - Show conversation history");
    console.log("   /clear     - Clear conversation history");
    console.log("   /help      - Show this help message");
    console.log("   /quit      - Exit the chat");
    console.log("=" .repeat(70));
    console.log("");
  }

  private displayExamples(): void {
    console.log("\n💡 Example Requests by Agent Type:");
    console.log("");
    console.log("🤖 AI Assistant Examples (General Purpose):");
    console.log("  • 'Explain how machine learning works'");
    console.log("  • 'Help me debug this Python code'");
    console.log("  • 'What are the best practices for API design?'");
    console.log("  • 'Write a function to sort an array'");
    console.log("  • 'Explain the difference between REST and GraphQL'");
    console.log("");
    console.log("📊 Data Analyst Examples (Analysis & Intelligence):");
    console.log("  • 'Analyze our conversion rate of 2.5% with 50,000 visitors'");
    console.log("  • 'What metrics should I track for an e-commerce business?'");
    console.log("  • 'Evaluate the risk of expanding to new markets'");
    console.log("  • 'Calculate the ROI of our marketing campaign'");
    console.log("  • 'Analyze performance trends in our quarterly data'");
    console.log("");
    console.log("🔄 Collaborative Examples (Multi-Agent):");
    console.log("  • 'Help me build a dashboard for tracking user engagement'");
    console.log("  • 'Design a system for monitoring API performance metrics'");
    console.log("  • 'Create a strategy for improving our conversion funnel'");
    console.log("");
  }

  private async checkAgentStatus(): Promise<void> {
    console.log("\n🔍 Checking Agent Status...");
    
    const agents = [
      { name: "AI Assistant", url: "http://localhost:4001/health" },
      { name: "Data Analyst", url: "http://localhost:4002/health" },
      { name: "Orchestrator", url: "http://localhost:4003/health" }
    ];

    for (const agent of agents) {
      try {
        const response = await fetch(agent.url);
        if (response.ok) {
          console.log(`✅ ${agent.name} - Online`);
        } else {
          console.log(`❌ ${agent.name} - Error (${response.status})`);
        }
      } catch (error) {
        console.log(`❌ ${agent.name} - Offline`);
      }
    }
    console.log("");
  }

  private displayHistory(): void {
    if (this.conversationHistory.length === 0) {
      console.log("\n📝 No conversation history yet. Start chatting!");
      return;
    }

    console.log("\n📝 Conversation History:");
    console.log("-".repeat(50));
    
    this.conversationHistory.forEach((entry, index) => {
      const timestamp = entry.timestamp.toLocaleTimeString();
      const icon = entry.role === 'user' ? '👤' : '🎭';
      const role = entry.role === 'user' ? 'You' : 'Orchestrator';
      
      console.log(`${index + 1}. [${timestamp}] ${icon} ${role}:`);
      console.log(`   ${entry.message.substring(0, 100)}${entry.message.length > 100 ? '...' : ''}`);
      console.log("");
    });
    
    console.log("-".repeat(50));
    console.log("");
  }

  private clearHistory(): void {
    this.conversationHistory = [];
    console.log("🗑️  Conversation history cleared!");
    console.log("");
  }

  private addToHistory(role: 'user' | 'orchestrator', message: string): void {
    this.conversationHistory.push({
      role,
      message,
      timestamp: new Date()
    });
  }

  private async handleUserInput(input: string): Promise<boolean> {
    const trimmedInput = input.trim();
    
    if (!trimmedInput) {
      return true;
    }

    // Handle commands
    if (trimmedInput.startsWith('/')) {
      const command = trimmedInput.toLowerCase();
      
      switch (command) {
        case '/help':
          this.displayWelcome();
          break;
          
        case '/examples':
          this.displayExamples();
          break;

        case '/status':
          await this.checkAgentStatus();
          break;
          
        case '/history':
          this.displayHistory();
          break;
          
        case '/clear':
          this.clearHistory();
          break;
          
        case '/quit':
        case '/exit':
          console.log("👋 Thanks for using the Orchestrator! Goodbye!");
          return false;
          
        default:
          console.log(`❓ Unknown command: ${trimmedInput}`);
          console.log("💡 Type /help to see available commands");
      }
      
      return true;
    }

    // Handle regular messages
    try {
      console.log("🎭 Orchestrator analyzing and routing...");
      
      this.addToHistory('user', trimmedInput);
      
      const orchestratorResponse = await this.sendMessage(trimmedInput);
      
      this.addToHistory('orchestrator', orchestratorResponse);
      
      console.log(`\n🎭 Orchestrator Response:`);
      console.log(orchestratorResponse);
      console.log("");
      
    } catch (error) {
      console.error("❌ Error:", error instanceof Error ? error.message : 'Unknown error');
      console.log("💡 Try rephrasing your message or check if all agents are running");
      console.log("");
    }

    return true;
  }

  async startChat(): Promise<void> {
    this.displayWelcome();

    while (true) {
      try {
        const userInput = await new Promise<string>((resolve) => {
          this.rl.question("👤 You: ", resolve);
        });

        const shouldContinue = await this.handleUserInput(userInput);
        
        if (!shouldContinue) {
          break;
        }
        
      } catch (error) {
        console.error("💥 Unexpected error:", error);
        console.log("🔄 Continuing chat...");
        console.log("");
      }
    }

    this.rl.close();
  }

  async cleanup(): Promise<void> {
    this.rl.close();
  }
}

// Main execution
async function main() {
  const chat = new OrchestratorChatCLI();
  
  try {
    await chat.initialize();
    await chat.startChat();
  } catch (error) {
    console.error("💥 Failed to start orchestrator chat:", error);
    process.exit(1);
  } finally {
    await chat.cleanup();
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n\n👋 Chat interrupted. Goodbye!");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n\n👋 Chat terminated. Goodbye!");
  process.exit(0);
});

// Start the chat
main().catch(console.error);
