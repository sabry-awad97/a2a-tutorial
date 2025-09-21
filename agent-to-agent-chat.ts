#!/usr/bin/env bun
// agent-to-agent-chat.ts - Demonstrates A2A communication between two AI agents
import { A2AClient } from "@a2a-js/sdk/client";
import type { Message, MessageSendParams } from "@a2a-js/sdk";
import { v4 as uuidv4 } from "uuid";
import * as readline from "readline";
import { stdin as input, stdout as output } from "process";

/**
 * Agent-to-Agent Communication Demo
 * Shows how two AI agents can communicate and collaborate
 */
class AgentToAgentChat {
  private rl: readline.Interface;
  private aiAssistantClient: A2AClient | null = null;
  private analystClient: A2AClient | null = null;
  
  private readonly aiAssistantUrl = "http://localhost:4001/.well-known/agent-card.json";
  private readonly analystUrl = "http://localhost:4002/.well-known/agent-card.json";

  constructor() {
    this.rl = readline.createInterface({ input, output });
  }

  async initialize(): Promise<void> {
    try {
      console.log("🔄 Connecting to AI agents...");
      
      // Connect to both agents
      console.log("  📡 Connecting to AI Assistant Agent...");
      this.aiAssistantClient = await A2AClient.fromCardUrl(this.aiAssistantUrl);
      
      console.log("  📡 Connecting to Analyst Agent...");
      this.analystClient = await A2AClient.fromCardUrl(this.analystUrl);
      
      console.log("✅ Connected to both agents successfully!");
      
    } catch (error) {
      console.error("❌ Failed to connect to agents:", error);
      
      console.log("\n💡 Make sure both servers are running:");
      console.log("   Terminal 1: bun run start (AI Assistant on port 4001)");
      console.log("   Terminal 2: bun run analyst (Analyst Agent on port 4002)");
      console.log("\n🔑 And ensure you have set your Google AI API key:");
      console.log("   export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here");
      
      throw error;
    }
  }

  async sendToAgent(client: A2AClient, agentName: string, message: string): Promise<string> {
    try {
      const sendParams: MessageSendParams = {
        message: {
          messageId: uuidv4(),
          role: "user",
          parts: [{ kind: "text", text: message }],
          kind: "message",
        },
      };

      const response = await client.sendMessage(sendParams);

      if ("error" in response) {
        throw new Error(`${agentName} error: ${response.error.message}`);
      }

      const result = response.result as Message;
      const textPart = result.parts.find(part => part.kind === "text");
      return textPart?.text || "[No text response]";

    } catch (error) {
      console.error(`❌ Failed to send message to ${agentName}:`, error);
      throw error;
    }
  }

  private displayWelcome(): void {
    console.clear();
    console.log("🤖🔄🤖 Agent-to-Agent Communication Demo");
    console.log("=" .repeat(70));
    console.log("🧠 AI Assistant Agent (Port 4001) ↔️ 📊 Analyst Agent (Port 4002)");
    console.log("");
    console.log("💬 Watch two AI agents collaborate and communicate!");
    console.log("");
    console.log("📋 Available commands:");
    console.log("   /demo     - Run automated agent collaboration demo");
    console.log("   /custom   - Send custom message for agent collaboration");
    console.log("   /help     - Show this help message");
    console.log("   /quit     - Exit the demo");
    console.log("=" .repeat(70));
    console.log("");
  }

  async runCollaborationDemo(): Promise<void> {
    console.log("\n🚀 Starting Agent Collaboration Demo...");
    console.log("=" .repeat(50));

    const scenarios = [
      {
        title: "Business Analysis Collaboration",
        userQuery: "I need to analyze the performance of our e-commerce website. We have 10,000 monthly visitors, 2% conversion rate, and $50 average order value. What insights can you provide?",
        description: "AI Assistant will process the query, then Analyst will provide detailed analysis"
      },
      {
        title: "Technical Problem Solving",
        userQuery: "Our API response times have increased by 300% over the last month. Help me understand what might be causing this and how to investigate.",
        description: "Both agents will collaborate to provide comprehensive technical guidance"
      },
      {
        title: "Strategic Planning",
        userQuery: "We're planning to expand our SaaS product to the European market. What factors should we consider and what analysis do we need?",
        description: "AI Assistant provides general guidance, Analyst focuses on data requirements"
      }
    ];

    for (let i = 0; i < scenarios.length; i++) {
      const scenario = scenarios[i]!;
      console.log(`\n📋 Scenario ${i + 1}: ${scenario.title}`);
      console.log(`📝 ${scenario.description}`);
      console.log(`❓ User Query: "${scenario.userQuery}"`);
      console.log("\n" + "-".repeat(50));

      // Step 1: Send to AI Assistant
      console.log("\n🤖 AI Assistant Agent Response:");
      const aiResponse = await this.sendToAgent(this.aiAssistantClient!, "AI Assistant", scenario.userQuery);
      console.log(aiResponse);

      // Step 2: Send AI Assistant's response to Analyst for deeper analysis
      const analysisRequest = `Please analyze this response and provide additional insights: ${aiResponse}`;
      console.log("\n📊 Analyst Agent Response:");
      const analystResponse = await this.sendToAgent(this.analystClient!, "Analyst", analysisRequest);
      console.log(analystResponse);

      // Step 3: Send Analyst's insights back to AI Assistant for synthesis
      const synthesisRequest = `Based on this analysis: "${analystResponse}", provide a comprehensive summary and actionable recommendations for the original query: "${scenario.userQuery}"`;
      console.log("\n🤖 AI Assistant Final Synthesis:");
      const finalResponse = await this.sendToAgent(this.aiAssistantClient!, "AI Assistant", synthesisRequest);
      console.log(finalResponse);

      console.log("\n" + "=".repeat(50));
      
      if (i < scenarios.length - 1) {
        console.log("⏳ Moving to next scenario in 3 seconds...");
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    console.log("\n🎉 Agent Collaboration Demo completed!");
    console.log("💡 Try /custom to send your own message for agent collaboration");
  }

  async runCustomCollaboration(): Promise<void> {
    const userInput = await new Promise<string>((resolve) => {
      this.rl.question("💬 Enter your message for agent collaboration: ", resolve);
    });

    if (!userInput.trim()) {
      console.log("❌ Please enter a valid message");
      return;
    }

    console.log("\n🚀 Starting Custom Agent Collaboration...");
    console.log("=" .repeat(50));
    console.log(`❓ Your Query: "${userInput}"`);

    // Step 1: AI Assistant processes the query
    console.log("\n🤖 AI Assistant Agent Response:");
    const aiResponse = await this.sendToAgent(this.aiAssistantClient!, "AI Assistant", userInput);
    console.log(aiResponse);

    // Step 2: Analyst provides specialized analysis
    const analysisRequest = `Provide detailed analysis and insights for this query: "${userInput}". Consider the context from this initial response: ${aiResponse}`;
    console.log("\n📊 Analyst Agent Analysis:");
    const analystResponse = await this.sendToAgent(this.analystClient!, "Analyst", analysisRequest);
    console.log(analystResponse);

    // Step 3: AI Assistant synthesizes both perspectives
    const synthesisRequest = `Combine these perspectives to provide a comprehensive answer:
    
Original Query: "${userInput}"
AI Assistant Response: "${aiResponse}"
Analyst Insights: "${analystResponse}"

Provide a unified, actionable response that leverages both perspectives.`;
    
    console.log("\n🤖 AI Assistant Final Synthesis:");
    const finalResponse = await this.sendToAgent(this.aiAssistantClient!, "AI Assistant", synthesisRequest);
    console.log(finalResponse);

    console.log("\n" + "=".repeat(50));
    console.log("✅ Custom collaboration completed!");
  }

  async startDemo(): Promise<void> {
    this.displayWelcome();

    while (true) {
      try {
        const userInput = await new Promise<string>((resolve) => {
          this.rl.question("🎯 Command: ", resolve);
        });

        const command = userInput.trim().toLowerCase();

        switch (command) {
          case '/demo':
            await this.runCollaborationDemo();
            break;

          case '/custom':
            await this.runCustomCollaboration();
            break;

          case '/help':
            this.displayWelcome();
            break;

          case '/quit':
          case '/exit':
            console.log("👋 Thanks for exploring agent collaboration! Goodbye!");
            return;

          default:
            console.log(`❓ Unknown command: ${userInput}`);
            console.log("💡 Type /help to see available commands");
        }

      } catch (error) {
        console.error("💥 Unexpected error:", error);
        console.log("🔄 Continuing demo...");
      }
    }
  }

  async cleanup(): Promise<void> {
    this.rl.close();
  }
}

// Main execution
async function main() {
  const demo = new AgentToAgentChat();
  
  try {
    await demo.initialize();
    await demo.startDemo();
  } catch (error) {
    console.error("💥 Failed to start agent collaboration demo:", error);
    process.exit(1);
  } finally {
    await demo.cleanup();
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n\n👋 Demo interrupted. Goodbye!");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n\n👋 Demo terminated. Goodbye!");
  process.exit(0);
});

// Start the demo
main().catch(console.error);
