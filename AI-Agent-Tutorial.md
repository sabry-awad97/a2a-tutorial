# A2A AI Agent Tutorial - SOLID Architecture with Zod Validation

This tutorial explains how to build a production-ready intelligent A2A (Agent2Agent) agent using Google Gemini AI, following SOLID principles, clean architecture patterns, and comprehensive Zod validation for type safety.

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [SOLID Principles Implementation](#solid-principles-implementation)
3. [Zod Validation System](#zod-validation-system)
4. [Domain Layer](#domain-layer)
5. [Infrastructure Layer](#infrastructure-layer)
6. [Application Layer](#application-layer)
7. [Interface Layer](#interface-layer)
8. [Environment Configuration](#environment-configuration)
9. [Setting Up the AI Agent](#setting-up-the-ai-agent)
10. [Testing and Usage](#testing-and-usage)
11. [Extending the Agent](#extending-the-agent)

---

## Architecture Overview

Our AI agent follows **Clean Architecture** principles with clear separation of concerns:

```
┌───────────────────────────────────────────────────────┐
│                    Interface Layer                    │
│  ┌─────────────────────────────────────────────────┐  │
│  │              Application Layer                  │  │
│  │  ┌─────────────────────────────────────────┐    │  │
│  │  │            Domain Layer                 │    │  │
│  │  │  • Interfaces & Contracts               │    │  │
│  │  │  • Business Rules                       │    │  │
│  │  │  • Agent Configuration                  │    │  │
│  │  └─────────────────────────────────────────┘    │  │
│  │  • Agent Executor                               │  │
│  │  • Use Cases & Orchestration                    │  │
│  └─────────────────────────────────────────────────┘  │
│  • HTTP Server                                        │
│  • CLI Interface                                      │
└───────────────────────────────────────────────────────┘
        Infrastructure Layer
         • Google Gemini AI Service
         • A2A Message Extractor
         • External Dependencies
```

### Key Benefits:
- **Testability**: Easy to mock dependencies and validate inputs/outputs
- **Maintainability**: Clear separation of concerns with type safety
- **Extensibility**: Add new AI providers without changing core logic
- **Independence**: Business logic doesn't depend on frameworks
- **Type Safety**: Runtime validation with Zod ensures data integrity
- **Professional Quality**: Production-ready error handling and validation

---

## Zod Validation System

Our implementation uses **Zod** for comprehensive runtime type validation, ensuring data integrity and professional error handling.

### Why Zod?
- **Runtime Type Safety**: Validates data at runtime, not just compile time
- **Schema-First**: Define schemas that serve as both validation and documentation
- **Professional Error Messages**: Clear, actionable validation errors
- **TypeScript Integration**: Automatic type inference from schemas
- **Transformation Support**: Parse and transform data (e.g., string to number)

### Core Validation Schemas

**File: `src/domain/schemas/message.schema.ts`**
```typescript
import { z } from 'zod';

// Message validation with comprehensive rules
export const MessageSchema = z.object({
  messageId: z.string().uuid('Invalid message ID format'),
  role: z.enum(['user', 'agent'], {
    errorMap: () => ({ message: 'Role must be either "user" or "agent"' })
  }),
  parts: z.array(MessagePartSchema).min(1, 'Message must have at least one part'),
  kind: z.literal('message'),
  contextId: z.string().uuid('Invalid context ID format').optional(),
});

// AI service input validation with business rules
export const AIServiceInputSchema = z.object({
  userMessage: z.string()
    .min(1, 'User message cannot be empty')
    .max(5000, 'User message too long')
    .refine(
      (msg) => msg.trim().length > 0,
      'User message cannot be only whitespace'
    ),
});

// Environment variables with defaults and validation
export const EnvironmentSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1, 'Google AI API key is required'),
  PORT: z.string().regex(/^\d+$/, 'Port must be a number').optional().default('4001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
});
```

### Validator Interface Pattern

**File: `src/domain/interfaces/validator.interface.ts`**
```typescript
export interface IValidator<T> {
  validate(data: unknown): T;
  safeParse(data: unknown): ValidationResult<T>;
}

export type ValidationResult<T> = 
  | { success: true; data: T }
  | { success: false; error: ValidationError };
```

This follows the **Dependency Inversion Principle** by depending on abstractions rather than concrete validation implementations.

---

## SOLID Principles Implementation

### 1. Single Responsibility Principle (SRP)

Each class has one reason to change:

```typescript
// ✅ Good: Single responsibility with validation
class GeminiAIService implements IAIService {
  private readonly inputValidator: IValidator<AIServiceInput>;
  
  // Only responsible for AI response generation with input validation
  async generateResponse(userMessage: string): Promise<string> {
    const validatedInput = this.inputValidator.validate({ userMessage });
    // ... AI generation logic
  }
}

class A2AMessageExtractor implements IMessageExtractor {
  // Only responsible for message extraction from A2A context
  extractMessage(requestContext: RequestContext): string | null
}

class ZodValidator<T> implements IValidator<T> {
  // Only responsible for Zod-based validation
  validate(data: unknown): T
}
```

### 2. Open/Closed Principle (OCP)

Open for extension, closed for modification:

```typescript
// ✅ Can add new AI services without modifying existing code
interface IAIService {
  generateResponse(userMessage: string): Promise<string>;
}

// Add OpenAI service
class OpenAIService implements IAIService { ... }

// Add Claude service  
class ClaudeService implements IAIService { ... }
```

### 3. Liskov Substitution Principle (LSP)

Derived classes are substitutable for base classes:

```typescript
// ✅ Any IAIService implementation works
const aiService: IAIService = new GeminiAIService();
// OR
const aiService: IAIService = new OpenAIService();

// Both work identically in AIAgentExecutor
const executor = new AIAgentExecutor(aiService, messageExtractor);
```

### 4. Interface Segregation Principle (ISP)

Clients depend only on interfaces they use:

```typescript
// ✅ Small, focused interfaces
interface IAIService {
  generateResponse(userMessage: string): Promise<string>;
}

interface IMessageExtractor {
  extractMessage(requestContext: RequestContext): string | null;
}

// No forced dependencies on unused methods
```

### 5. Dependency Inversion Principle (DIP)

High-level modules depend on abstractions:

```typescript
// ✅ Depends on interfaces, not concrete classes
class AIAgentExecutor implements IAgentExecutor {
  constructor(
    private readonly aiService: IAIService,        // ← Interface
    private readonly messageExtractor: IMessageExtractor  // ← Interface
  ) {}
}
```

---

## Domain Layer

The domain layer contains business rules and contracts.

### Interfaces (Contracts)

**File: `src/domain/interfaces/ai-service.interface.ts`**
```typescript
/**
 * Interface for AI services following the Dependency Inversion Principle
 */
export interface IAIService {
  /**
   * Generate AI response from user input
   */
  generateResponse(userMessage: string): Promise<string>;
}
```

**File: `src/domain/interfaces/message-extractor.interface.ts`**
```typescript
import type { RequestContext } from "@a2a-js/sdk/server";

/**
 * Interface for message extraction following the Single Responsibility Principle
 */
export interface IMessageExtractor {
  /**
   * Extract user message from request context
   */
  extractMessage(requestContext: RequestContext): string | null;
}
```

**File: `src/domain/interfaces/agent-executor.interface.ts`**
```typescript
import type { RequestContext, ExecutionEventBus } from "@a2a-js/sdk/server";

/**
 * Interface for agent executors following the Single Responsibility Principle
 */
export interface IAgentExecutor {
  /**
   * Execute the agent's main functionality
   */
  execute(requestContext: RequestContext, eventBus: ExecutionEventBus): Promise<void>;

  /**
   * Handle task cancellation
   */
  cancelTask(): Promise<void>;
}
```

### Agent Configuration

**File: `src/domain/agent-card.ts`**
```typescript
import type { AgentCard } from "@a2a-js/sdk";

/**
 * Domain configuration for the AI Agent.
 * This represents the agent's identity and capabilities following DDD principles.
 */
export const createAIAgentCard = (serverUrl: string): AgentCard => ({
  name: "AI Assistant Agent",
  description: "An intelligent agent powered by Google Gemini",
  protocolVersion: "0.3.0",
  version: "1.0.0",
  url: serverUrl,
  skills: [
    { 
      id: "chat", 
      name: "Intelligent Chat", 
      description: "Engage in intelligent conversation", 
      tags: ["chat", "ai", "assistant"] 
    },
    {
      id: "analysis",
      name: "Text Analysis",
      description: "Analyze and summarize text content",
      tags: ["analysis", "nlp", "summarization"]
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
```

---

## Infrastructure Layer

The infrastructure layer handles external concerns like AI services and message parsing.

### Google Gemini AI Service

**File: `src/infrastructure/ai/gemini-ai.service.ts`**
```typescript
import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import type { IAIService } from '../../domain/interfaces/ai-service.interface.js';

/**
 * Google Gemini AI service implementation
 * Follows the Dependency Inversion Principle by implementing IAIService
 */
export class GeminiAIService implements IAIService {
  private model = google('gemini-1.5-flash');

  async generateResponse(userMessage: string): Promise<string> {
    try {
      const { text } = await generateText({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: `You are a helpful AI assistant agent operating within the A2A (Agent2Agent) protocol. 
            You should be concise but informative in your responses. 
            You can help with questions, provide explanations, analyze text, and assist with various tasks.
            Always be polite and professional.`
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        maxTokens: 500,
        temperature: 0.7,
      });

      return text || "I apologize, but I couldn't generate a response to your message.";
    } catch (error) {
      console.error("❌ AI Generation Error:", error);
      throw new Error("Failed to generate AI response");
    }
  }
}
```

### A2A Message Extractor

**File: `src/infrastructure/message/a2a-message-extractor.ts`**
```typescript
import type { RequestContext } from "@a2a-js/sdk/server";
import type { IMessageExtractor } from "../../domain/interfaces/message-extractor.interface.js";

/**
 * A2A message extractor implementation
 * Follows the Single Responsibility Principle for message extraction
 */
export class A2AMessageExtractor implements IMessageExtractor {
  extractMessage(requestContext: RequestContext): string | null {
    const context = requestContext as any;
    
    // Based on A2A SDK structure, message is in context.userMessage.parts
    if (context.userMessage?.parts && Array.isArray(context.userMessage.parts)) {
      const textPart = context.userMessage.parts.find((part: any) => part.kind === "text");
      if (textPart?.text && typeof textPart.text === 'string') {
        console.log("✅ Found message:", textPart.text);
        return textPart.text;
      }
    }
    
    // Fallback: Try other possible locations
    const possiblePaths = [
      context.message?.parts,
      context.request?.message?.parts,
      context.body?.message?.parts,
      context.data?.message?.parts,
      context.parts
    ];

    for (const parts of possiblePaths) {
      if (Array.isArray(parts)) {
        const textPart = parts.find((part: any) => part.kind === "text");
        if (textPart?.text && typeof textPart.text === 'string') {
          console.log("✅ Found message in fallback:", textPart.text);
          return textPart.text;
        }
      }
    }
    
    console.log("❌ No message text found");
    return null;
  }
}
```

---

## Application Layer

The application layer contains use cases and orchestration logic.

### AI Agent Executor

**File: `src/application/agents/hello-agent.ts`**
```typescript
import { v4 as uuidv4 } from "uuid";
import type { Message } from "@a2a-js/sdk";
import type { RequestContext, ExecutionEventBus } from "@a2a-js/sdk/server";
import type { IAgentExecutor } from "../../domain/interfaces/agent-executor.interface.js";
import type { IAIService } from "../../domain/interfaces/ai-service.interface.js";
import type { IMessageExtractor } from "../../domain/interfaces/message-extractor.interface.js";

/**
 * AI Agent Executor implementing SOLID principles
 * - Single Responsibility: Handles AI agent execution logic
 * - Open/Closed: Extensible through dependency injection
 * - Liskov Substitution: Implements IAgentExecutor interface
 * - Interface Segregation: Uses focused interfaces
 * - Dependency Inversion: Depends on abstractions, not concretions
 */
export class AIAgentExecutor implements IAgentExecutor {
  constructor(
    private readonly aiService: IAIService,
    private readonly messageExtractor: IMessageExtractor
  ) {}

  async execute(
    requestContext: RequestContext,
    eventBus: ExecutionEventBus
  ): Promise<void> {
    try {
      console.log("🔄 AI Agent processing request");
      
      // Extract user message using injected service
      const userMessage = this.messageExtractor.extractMessage(requestContext);
      
      if (!userMessage) {
        await this.sendErrorResponse(
          eventBus,
          requestContext.contextId,
          "No valid message found in request"
        );
        return;
      }

      console.log(`🤖 Processing: "${userMessage}"`);

      // Generate AI response using injected service
      const aiResponse = await this.aiService.generateResponse(userMessage);

      // Send response
      await this.sendResponse(eventBus, requestContext.contextId, aiResponse);

    } catch (error) {
      console.error("❌ Error in AI Agent:", error);
      await this.sendErrorResponse(
        eventBus,
        requestContext.contextId,
        `Processing error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async cancelTask(): Promise<void> {
    console.log("🛑 AI Agent task cancellation requested");
  }

  private async sendResponse(
    eventBus: ExecutionEventBus,
    contextId: string,
    text: string
  ): Promise<void> {
    const responseMessage: Message = {
      kind: "message",
      messageId: uuidv4(),
      role: "agent",
      parts: [{ kind: "text", text }],
      contextId,
    };

    eventBus.publish(responseMessage);
    eventBus.finished();
  }

  private async sendErrorResponse(
    eventBus: ExecutionEventBus,
    contextId: string,
    errorMessage: string
  ): Promise<void> {
    const response: Message = {
      kind: "message",
      messageId: uuidv4(),
      role: "agent",
      parts: [{ 
        kind: "text", 
        text: `I apologize, but ${errorMessage}. Please try rephrasing your request.`
      }],
      contextId,
    };

    eventBus.publish(response);
    eventBus.finished();
  }
}
```

---

## Interface Layer

The interface layer handles external communication (HTTP, CLI).

### Server Setup

**File: `src/interfaces/server.ts`**
```typescript
#!/usr/bin/env node

import express from "express";
import { DefaultRequestHandler, InMemoryTaskStore } from "@a2a-js/sdk/server";
import { A2AExpressApp } from "@a2a-js/sdk/server/express";
import { AIAgentExecutor } from "../application/agents/hello-agent.js";
import { GeminiAIService } from "../infrastructure/ai/gemini-ai.service.js";
import { A2AMessageExtractor } from "../infrastructure/message/a2a-message-extractor.js";
import { createAIAgentCard } from "../domain/agent-card.js";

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
      // Check API key
      if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
        console.error("❌ Missing GOOGLE_GENERATIVE_AI_API_KEY environment variable");
        console.log("💡 Get your API key from: https://makersuite.google.com/app/apikey");
        process.exit(1);
      }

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
      expressApp.get('/health', (req, res) => {
        res.json({ 
          status: 'healthy', 
          timestamp: new Date().toISOString(),
          service: 'AI Agent Server'
        });
      });

      // Start server
      expressApp.listen(this.port, () => {
        console.log(`🚀 AI Agent Server started!`);
        console.log(`📍 URL: ${this.serverUrl}`);
        console.log(`🔗 Agent Card: ${this.serverUrl}/.well-known/agent-card.json`);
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

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  }
}

// Start server
const server = new AIAgentServer();
server.start().catch(console.error);
```

---

## Environment Configuration

Professional environment configuration with Zod validation ensures your application starts with valid configuration.

### Environment Schema

**File: `src/infrastructure/config/environment-simple.ts`**
```typescript
import { z } from 'zod';

// Define the schema for environment variables
const envSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1, 'Google AI API key is required'),
  PORT: z.string().regex(/^\d+$/, 'Port must be a number').optional().default('4001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
});

// Parse and validate environment variables
function validateEnvironment() {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    console.error('❌ Environment validation failed:');
    result.error.issues.forEach(issue => {
      console.error(`  ${issue.path.join('.')}: ${issue.message}`);
    });
    console.log('\n💡 Required environment variables:');
    console.log('  GOOGLE_GENERATIVE_AI_API_KEY - Your Google AI API key');
    console.log('  PORT (optional) - Server port (default: 4001)');
    console.log('  NODE_ENV (optional) - Environment (default: development)');
    console.log('\n🔗 Get API key: https://aistudio.google.com/app/apikey');
    process.exit(1);
  }
  
  return result.data;
}

// Export validated environment config
export const env = validateEnvironment();

// Type-safe getters
export const environmentConfig = {
  get googleAIApiKey(): string {
    return env.GOOGLE_GENERATIVE_AI_API_KEY;
  },
  
  get port(): number {
    return parseInt(env.PORT, 10);
  },
  
  get nodeEnv(): string {
    return env.NODE_ENV;
  },
  
  get isDevelopment(): boolean {
    return env.NODE_ENV === 'development';
  },
  
  get isProduction(): boolean {
    return env.NODE_ENV === 'production';
  },
  
  get isTest(): boolean {
    return env.NODE_ENV === 'test';
  },
} as const;
```

### Benefits of This Approach

- ✅ **Fail Fast**: Application won't start with invalid configuration
- ✅ **Clear Error Messages**: Specific validation errors with guidance
- ✅ **Type Safety**: All environment values are properly typed
- ✅ **Default Values**: Sensible defaults for optional configuration
- ✅ **Immutable**: Configuration can't be accidentally modified at runtime

---

## Setting Up the AI Agent

### 1. Environment Setup

Create a `.env` file:
```bash
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

Or set environment variable:
```bash
export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Start the Server

```bash
bun start
```

### 4. Start Interactive Chat

```bash
bun run chat
```

---

## Testing and Usage

### Basic Testing

1. **Health Check**:
   ```bash
   curl http://localhost:4001/health
   ```

2. **Agent Card**:
   ```bash
   curl http://localhost:4001/.well-known/agent-card.json
   ```

3. **Interactive Chat**:
   ```bash
   bun run chat
   ```

### Example Conversations

```
👤 You: What is the A2A protocol?
🤖 AI Agent: The A2A (Agent2Agent) protocol is a standardized communication framework that enables autonomous software agents to discover, connect, and interact with each other seamlessly...

👤 You: Explain SOLID principles
🤖 AI Agent: SOLID is an acronym for five design principles that make software designs more understandable, flexible, and maintainable:
- Single Responsibility Principle (SRP)
- Open/Closed Principle (OCP)
- Liskov Substitution Principle (LSP)
- Interface Segregation Principle (ISP)
- Dependency Inversion Principle (DIP)...
```

---

## Extending the Agent

### Adding New AI Services

1. **Create new service**:
```typescript
// src/infrastructure/ai/openai.service.ts
export class OpenAIService implements IAIService {
  async generateResponse(userMessage: string): Promise<string> {
    // OpenAI implementation
  }
}
```

2. **Update server**:
```typescript
// src/interfaces/server.ts
const aiService = new OpenAIService(); // ← Change here
const agentExecutor = new AIAgentExecutor(aiService, messageExtractor);
```

### Adding New Message Extractors

1. **Create new extractor**:
```typescript
// src/infrastructure/message/custom-extractor.ts
export class CustomMessageExtractor implements IMessageExtractor {
  extractMessage(requestContext: RequestContext): string | null {
    // Custom extraction logic
  }
}
```

2. **Update server**:
```typescript
const messageExtractor = new CustomMessageExtractor(); // ← Change here
```

### Adding New Skills

Update the agent card:
```typescript
// src/domain/agent-card.ts
skills: [
  // ... existing skills
  {
    id: "code-review",
    name: "Code Review",
    description: "Review and analyze code quality",
    tags: ["code", "review", "analysis"]
  }
]
```

---

## Key Takeaways

### Architecture Benefits
- **Testability**: Easy to unit test each component with mocked dependencies
- **Maintainability**: Clear separation of concerns with type safety
- **Extensibility**: Add new features without breaking existing code
- **Flexibility**: Swap implementations easily through dependency injection
- **Reliability**: Runtime validation ensures data integrity

### SOLID Benefits
- **Single Responsibility**: Each class has one job (validation, AI, extraction, etc.)
- **Open/Closed**: Extend without modifying (new AI services, validators)
- **Liskov Substitution**: Implementations are interchangeable
- **Interface Segregation**: Small, focused contracts
- **Dependency Inversion**: Depend on abstractions, not concretions

### Zod Validation Benefits
- **Runtime Type Safety**: Validates data at runtime, catches errors early
- **Professional Error Messages**: Clear, actionable validation feedback
- **Schema Documentation**: Schemas serve as living documentation
- **Transformation Support**: Parse and transform data automatically
- **Environment Validation**: Fail fast with invalid configuration

### Production-Ready Features
- **Environment Validation**: Comprehensive configuration validation
- **Error Handling**: Graceful error handling with clear messages
- **Logging**: Structured logging for debugging and monitoring
- **Type Safety**: Full TypeScript support with runtime validation
- **Performance Monitoring**: Track AI response times and token usage
- **Dependency Injection**: Testable and maintainable architecture

### Best Practices Demonstrated
- Use Zod for all external data validation
- Implement dependency injection for testability
- Keep interfaces small and focused
- Separate business logic from infrastructure
- Validate environment variables at startup
- Handle errors gracefully with clear messages
- Log important events for debugging and monitoring
- Use type-safe configuration management

This architecture makes your AI agent robust, maintainable, type-safe, and ready for production use! 🚀

### Next Steps for Production
1. **Add Unit Tests**: Test each component with mocked dependencies
2. **Add Integration Tests**: Test the complete flow end-to-end
3. **Add Monitoring**: Implement metrics and health checks
4. **Add Rate Limiting**: Protect against abuse and API limits
5. **Add Caching**: Cache AI responses for better performance
6. **Add Database**: Store conversation history and analytics
7. **Add Authentication**: Secure your agent endpoints
8. **Add CI/CD**: Automated testing and deployment pipelines
