#!/usr/bin/env bun
// chat-cli.ts - Interactive CLI chat interface for the AI-powered A2A agent
import type { Message, MessageSendParams } from "@a2a-js/sdk";
import { A2AClient } from "@a2a-js/sdk/client";
import { stdin as input, stdout as output } from "process";
import * as readline from "readline";
import { v4 as uuidv4 } from "uuid";

class ChatCLI {
  private client: A2AClient | null = null;
  private rl: readline.Interface;
  private agentUrl = "http://localhost:4001/.well-known/agent-card.json";
  private conversationHistory: Array<{
    role: "user" | "agent";
    message: string;
    timestamp: Date;
  }> = [];

  constructor() {
    this.rl = readline.createInterface({ input, output });
  }

  async initialize(): Promise<void> {
    try {
      console.log("🔄 Connecting to AI Agent...");
      this.client = await A2AClient.fromCardUrl(this.agentUrl);
      console.log("✅ Connected to AI Agent successfully!");
    } catch (error) {
      console.error("❌ Failed to connect to AI Agent:", error);

      if (error instanceof Error && error.message.includes("ECONNREFUSED")) {
        console.log("\n💡 Make sure the AI server is running:");
        console.log("   bun run ai-server");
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
        throw new Error(`AI Agent error: ${response.error.message}`);
      }

      const result = response.result as Message;
      const textPart = result.parts.find((part) => part.kind === "text");
      const aiResponse = textPart?.text || "[No text response]";

      return aiResponse;
    } catch (error) {
      console.error("❌ Failed to send message:", error);
      throw error;
    }
  }

  private displayWelcome(): void {
    console.clear();
    console.log("🤖 A2A AI Chat CLI");
    console.log("=".repeat(60));
    console.log("🧠 Connected to Google Gemini-powered A2A Agent");
    console.log("💬 Type your messages and press Enter to chat");
    console.log("📋 Available commands:");
    console.log("   /help     - Show this help message");
    console.log("   /history  - Show conversation history");
    console.log("   /clear    - Clear conversation history");
    console.log("   /quit     - Exit the chat");
    console.log("=".repeat(60));
    console.log("");
  }

  private displayHelp(): void {
    console.log("\n📋 Chat Commands:");
    console.log("   /help     - Show available commands");
    console.log("   /history  - Display conversation history");
    console.log("   /clear    - Clear conversation history");
    console.log("   /quit     - Exit the chat");
    console.log("\n💡 Tips:");
    console.log(
      "   • Ask questions about programming, A2A protocol, or any topic"
    );
    console.log("   • Request code analysis or explanations");
    console.log("   • Get help with technical problems");
    console.log("   • The AI remembers context within this session");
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
      const icon = entry.role === "user" ? "👤" : "🤖";
      const role = entry.role === "user" ? "You" : "AI";

      console.log(
        `${index + 1}. [${timestamp}] ${icon} ${role}: ${entry.message}`
      );

      if (entry.role === "agent") {
        console.log(""); // Add spacing after AI responses
      }
    });

    console.log("-".repeat(50));
    console.log("");
  }

  private clearHistory(): void {
    this.conversationHistory = [];
    console.log("🗑️  Conversation history cleared!");
    console.log("");
  }

  private addToHistory(role: "user" | "agent", message: string): void {
    this.conversationHistory.push({
      role,
      message,
      timestamp: new Date(),
    });
  }

  private async handleUserInput(input: string): Promise<boolean> {
    const trimmedInput = input.trim();

    // Handle empty input
    if (!trimmedInput) {
      return true; // Continue the chat
    }

    // Handle commands
    if (trimmedInput.startsWith("/")) {
      const command = trimmedInput.toLowerCase();

      switch (command) {
        case "/help":
          this.displayHelp();
          break;

        case "/history":
          this.displayHistory();
          break;

        case "/clear":
          this.clearHistory();
          break;

        case "/quit":
        case "/exit":
          console.log("👋 Thanks for chatting! Goodbye!");
          return false; // Exit the chat

        default:
          console.log(`❓ Unknown command: ${trimmedInput}`);
          console.log("💡 Type /help to see available commands");
      }

      return true; // Continue the chat
    }

    // Handle regular messages
    try {
      console.log("🔄 Thinking...");

      // Add user message to history
      this.addToHistory("user", trimmedInput);

      // Send message to AI agent
      const aiResponse = await this.sendMessage(trimmedInput);

      // Add AI response to history
      this.addToHistory("agent", aiResponse);

      // Display the response
      console.log(`\n🤖 AI Agent:`);
      console.log(aiResponse);
      console.log("");
    } catch (error) {
      console.error(
        "❌ Error:",
        error instanceof Error ? error.message : "Unknown error"
      );
      console.log(
        "💡 Try rephrasing your message or check if the server is running"
      );
      console.log("");
    }

    return true; // Continue the chat
  }

  async startChat(): Promise<void> {
    this.displayWelcome();

    // Main chat loop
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
  const chat = new ChatCLI();

  try {
    await chat.initialize();
    await chat.startChat();
  } catch (error) {
    console.error("💥 Failed to start chat:", error);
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

// Always start the chat when this file is executed
main().catch(console.error);
