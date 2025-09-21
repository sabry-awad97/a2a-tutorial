# A2A AI Agent - Clean SOLID Architecture

A TypeScript implementation of an AI-powered A2A (Agent2Agent) agent using Google Gemini, built with clean architecture and SOLID principles.

## 🚀 Quick Start

### Prerequisites
- [Bun](https://bun.sh/) runtime
- Google AI API key

### Setup
1. **Install dependencies**:
   ```bash
   bun install
   ```

2. **Set up Google AI API key**:
   ```bash
   export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```
   Get your key from: https://aistudio.google.com/app/apikey

3. **Start the server**:
   ```bash
   bun start
   ```

4. **Start interactive chat** (in another terminal):
   ```bash
   bun run chat
   ```

## 📁 Clean Architecture Structure

```
src/
├── domain/                      # Business logic & entities
│   ├── interfaces/              # Contracts & abstractions
│   │   ├── agent-executor.interface.ts
│   │   ├── ai-service.interface.ts
│   │   └── message-extractor.interface.ts
│   └── agent-card.ts           # Agent configuration
├── application/                 # Use cases & orchestration
│   └── agents/
│       └── hello-agent.ts      # AI Agent executor
├── infrastructure/              # External concerns
│   ├── ai/
│   │   └── gemini-ai.service.ts # Google Gemini integration
│   └── message/
│       └── a2a-message-extractor.ts # Message parsing
└── interfaces/                  # Entry points
    └── server.ts               # HTTP server setup
```

## 🏗️ SOLID Principles Applied

### Single Responsibility Principle (SRP)
- `AIAgentExecutor`: Handles agent execution logic only
- `GeminiAIService`: Manages AI response generation only
- `A2AMessageExtractor`: Extracts messages from requests only

### Open/Closed Principle (OCP)
- Extensible through dependency injection
- New AI services can be added without modifying existing code

### Liskov Substitution Principle (LSP)
- All implementations properly substitute their interfaces
- `GeminiAIService` can be replaced with any `IAIService`

### Interface Segregation Principle (ISP)
- Small, focused interfaces (`IAIService`, `IMessageExtractor`)
- No forced dependencies on unused methods

### Dependency Inversion Principle (DIP)
- High-level modules depend on abstractions
- `AIAgentExecutor` depends on interfaces, not concrete classes

## 🔧 Available Commands

```bash
bun start          # Start AI agent server
bun run chat       # Interactive chat CLI
bun run dev        # Development mode with auto-reload
bun run dev:chat   # Chat CLI with auto-reload
bun run build      # Build for production
bun run clean      # Clean build artifacts
```

## 💬 Chat Commands

In the interactive chat:
- `/help` - Show available commands
- `/history` - View conversation history
- `/clear` - Clear history
- `/quit` - Exit chat

## 🤖 Features

- ✅ **AI-Powered Responses**: Google Gemini integration
- ✅ **Clean Architecture**: SOLID principles & DDD
- ✅ **Interactive Chat**: Real-time CLI interface
- ✅ **Type Safety**: Full TypeScript support
- ✅ **A2A Protocol**: Standards-compliant implementation
- ✅ **Dependency Injection**: Testable & maintainable

## 🔗 Resources

- **A2A Protocol**: https://google-a2a.github.io/A2A
- **Google AI Studio**: https://makersuite.google.com/app/apikey
- **A2A JavaScript SDK**: https://github.com/a2aproject/a2a-js
