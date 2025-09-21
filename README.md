# A2A Multi-Agent System - Clean SOLID Architecture

A TypeScript implementation of multiple AI-powered A2A (Agent2Agent) agents using Google Gemini, demonstrating intelligent request routing, agent-to-agent communication, and collaboration with clean architecture and SOLID principles.

## 🎭 **What's New: Orchestrator Agent**

The system now includes an **Orchestrator Agent** that intelligently analyzes your requests and routes them to the most appropriate specialized agent:

- 🤖 **AI Assistant Agent** - General purpose, coding, explanations
- 📊 **Data Analyst Agent** - Business intelligence, metrics, analysis  
- 🎭 **Orchestrator Agent** - Smart routing with AI-powered decision making

## 🚀 Quick Start (Recommended)

### **Option 1: Complete Automated Setup** ⭐
```powershell
# One command setup - handles everything!
.\setup-and-run.ps1
```

This script will:
- ✅ Check prerequisites (Bun installation)
- ✅ Install dependencies (`bun install`)
- ✅ Prompt for Google AI API key if not set
- ✅ Start all three agents (AI Assistant, Analyst, Orchestrator)
- ✅ Perform health checks
- ✅ Auto-launch the orchestrator chat interface

### **Option 2: Manual Setup**
```bash
# 1. Install dependencies
bun install

# 2. Set your Google AI API key
export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
# Get your key from: https://aistudio.google.com/app/apikey

# 3. Start all agents (separate terminals)
bun start                    # AI Assistant (port 4001)
bun run analyst             # Data Analyst (port 4002)  
bun run orchestrator        # Orchestrator (port 4003)

# 4. Start chatting
bun run orchestrator-chat   # Recommended: Smart routing
```

## 🎯 **PowerShell Scripts Guide**

### **Complete Setup & Management**

#### `setup-and-run.ps1` - Full System Setup ⭐
```powershell
# Complete setup with all features
.\setup-and-run.ps1

# Development mode with auto-restart
.\setup-and-run.ps1 -DevMode

# Skip dependency installation (if already done)
.\setup-and-run.ps1 -SkipInstall

# Skip auto-starting chat interface
.\setup-and-run.ps1 -SkipChat

# Provide API key directly
.\setup-and-run.ps1 -ApiKey "your_api_key_here"
```

#### `start-orchestrator.ps1` - Quick Orchestrator Launch
```powershell
# Start orchestrator system (requires API key already set)
.\start-orchestrator.ps1

# Development mode with auto-restart
.\start-orchestrator.ps1 -DevMode

# Skip auto-launching chat
.\start-orchestrator.ps1 -SkipChat
```

#### `start-agents.ps1` - Basic Agent Startup
```powershell
# Start all three agents (basic version)
.\start-agents.ps1
```

#### `stop-agents.ps1` - Clean Shutdown
```powershell
# Stop all agents and clean up processes
.\stop-agents.ps1
```

### **Recommended Workflow**

#### **First Time Setup:**
```powershell
# Complete automated setup
.\setup-and-run.ps1
```

#### **Daily Development:**
```powershell
# Development mode (auto-restart on file changes)
.\setup-and-run.ps1 -DevMode -SkipInstall
```

#### **Quick Demo:**
```powershell
# Just start orchestrator system
.\start-orchestrator.ps1
```

#### **Clean Shutdown:**
```powershell
# Stop everything cleanly
.\stop-agents.ps1
```

## 🎭 **How the Orchestrator Works**

### **Intelligent Request Routing**
```
👤 User Request → 🎭 Orchestrator → 🧠 AI Analysis → 🎯 Route to Best Agent
```

**Example Routing Decisions:**
- *"Explain machine learning"* → 🤖 **AI Assistant** (95% confidence)
- *"Analyze our 2% conversion rate"* → 📊 **Data Analyst** (96% confidence)  
- *"Build a monitoring dashboard"* → 🔄 **Multi-Agent Collaboration**

### **Chat Interfaces**

#### **🎭 Orchestrator Chat** (Recommended)
```bash
bun run orchestrator-chat
```
- **Smart Routing**: Automatically directs requests to the right agent
- **Confidence Scoring**: Shows routing confidence (0-100%)
- **Reasoning Display**: Explains why a specific agent was chosen
- **Multi-Agent Support**: Coordinates multiple agents when beneficial

#### **🤖 Direct Agent Chat**
```bash
bun run chat  # Direct AI Assistant chat
```

#### **🔄 Agent Collaboration Demo**
```bash
bun run a2a-demo  # Watch agents collaborate on complex scenarios
```

## 📁 Clean Architecture Structure

```
📁 A2A Multi-Agent System/
├── 🎭 PowerShell Scripts/
│   ├── setup-and-run.ps1           # Complete automated setup ⭐
│   ├── start-orchestrator.ps1      # Quick orchestrator launch
│   ├── start-agents.ps1            # Basic agent startup
│   └── stop-agents.ps1             # Clean shutdown
├── 💬 Chat Interfaces/
│   ├── orchestrator-chat.ts        # Smart routing chat ⭐
│   ├── chat-cli.ts                 # Direct AI Assistant chat
│   └── agent-to-agent-chat.ts      # Multi-agent collaboration demo
├── 📚 Documentation/
│   ├── README.md                   # This guide
│   ├── EXAMPLES.md                 # Comprehensive usage examples
│   └── AI-Agent-Tutorial.md        # Technical architecture deep-dive
└── 🏗️ Source Code/
    ├── src/domain/                 # Business logic & entities
    │   ├── interfaces/             # Contracts & abstractions
    │   │   ├── agent-executor.interface.ts
    │   │   ├── ai-service.interface.ts
    │   │   ├── agent-router.interface.ts
    │   │   └── message-extractor.interface.ts
    │   └── agent-cards/            # Agent configurations
    │       ├── orchestrator-card.ts
    │       ├── analyst-card.ts
    │       └── agent-card.ts
    ├── src/application/            # Use cases & orchestration
    │   └── agents/
    │       ├── orchestrator-agent.ts  # Smart routing executor
    │       ├── analyst-agent.ts       # Data analysis executor
    │       └── hello-agent.ts         # AI assistant executor
    ├── src/infrastructure/         # External concerns
    │   ├── ai/
    │   │   └── gemini-ai.service.ts   # Google Gemini integration
    │   ├── routing/
    │   │   └── intelligent-router.ts  # AI-powered routing
    │   ├── message/
    │   │   └── a2a-message-extractor.ts
    │   ├── validation/
    │   │   └── zod-validator.ts       # Runtime type safety
    │   └── config/
    │       └── environment-simple.ts  # Environment management
    └── src/interfaces/             # Entry points
        ├── orchestrator-server.ts  # Orchestrator server ⭐
        ├── analyst-server.ts       # Data analyst server
        └── server.ts               # AI assistant server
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

### **🎭 Orchestrator Commands** (Recommended)
```bash
bun run orchestrator        # Start Orchestrator Agent (port 4003)
bun run orchestrator-chat   # Smart routing chat interface ⭐
bun run dev:orchestrator    # Orchestrator dev mode (auto-restart)
```

### **🤖 Individual Agent Commands**
```bash
bun start                   # AI Assistant Agent (port 4001)
bun run analyst            # Data Analyst Agent (port 4002)
bun run chat               # Direct AI Assistant chat
bun run dev                # AI Assistant dev mode
bun run dev:analyst        # Data Analyst dev mode
```

### **🔄 Multi-Agent Commands**
```bash
bun run a2a-demo           # Agent collaboration demo
bun run dev:a2a            # A2A demo dev mode
```

### **⚙️ Utility Commands**
```bash
bun run build              # Build for production
bun run clean              # Clean build artifacts
bunx tsc --noEmit          # TypeScript type checking
```

### **🔍 Health Checks**
```bash
# Individual agent health
curl http://localhost:4001/health  # AI Assistant
curl http://localhost:4002/health  # Data Analyst
curl http://localhost:4003/health  # Orchestrator

# Orchestrator routing status
curl http://localhost:4003/routing-status
```

## 💬 Chat Commands

### **Orchestrator Chat Commands**
- `/examples` - Show example requests for different agents
- `/status` - Check agent connection status
- `/history` - View conversation history
- `/clear` - Clear history
- `/help` - Show available commands
- `/quit` - Exit chat

### **Basic Chat Commands** (AI Assistant direct chat)
- `/help` - Show available commands
- `/history` - View conversation history
- `/clear` - Clear history
- `/quit` - Exit chat

## 🎯 **Example Usage**

### **Smart Routing Examples**
```bash
# Start orchestrator chat
bun run orchestrator-chat

# Try these requests and watch the intelligent routing:

# → Routes to AI Assistant (General/Technical)
👤 You: "Explain how machine learning works"
👤 You: "Help me debug this Python function"
👤 You: "What are REST API best practices?"

# → Routes to Data Analyst (Business/Analytics)  
👤 You: "Analyze our conversion rate of 2.5% with 50K visitors"
👤 You: "What KPIs should I track for my SaaS business?"
👤 You: "Calculate ROI of our marketing campaign"

# → May trigger Multi-Agent Collaboration
👤 You: "Help me build a performance monitoring dashboard"
👤 You: "Design a system for A/B testing our website"
```

### **PowerShell Script Examples**
```powershell
# Complete first-time setup
.\setup-and-run.ps1

# Quick daily development
.\setup-and-run.ps1 -DevMode -SkipInstall

# Just start orchestrator system
.\start-orchestrator.ps1

# Clean shutdown when done
.\stop-agents.ps1
```

## 🤖 **System Features**

### **🎭 Orchestrator Agent**
- ✅ **AI-Powered Routing**: Uses Gemini to analyze requests and route intelligently
- ✅ **Confidence Scoring**: Shows routing confidence (0-100%)
- ✅ **Reasoning Display**: Explains routing decisions
- ✅ **Multi-Agent Coordination**: Coordinates multiple agents for complex requests
- ✅ **Fallback Logic**: Keyword-based routing if AI analysis fails

### **🤖 AI Assistant Agent**
- ✅ **General Purpose**: Coding help, explanations, technical guidance
- ✅ **Google Gemini Integration**: Latest AI model for intelligent responses
- ✅ **Interactive Chat**: Real-time conversation interface

### **📊 Data Analyst Agent**
- ✅ **Business Intelligence**: Specialized in data analysis and insights
- ✅ **Metrics & KPIs**: Business performance analysis
- ✅ **Risk Assessment**: Strategic planning and risk evaluation
- ✅ **Structured Reports**: Formatted analysis with recommendations

### **🏗️ Architecture Features**
- ✅ **Clean Architecture**: SOLID principles & Domain-Driven Design
- ✅ **Type Safety**: Full TypeScript + Zod runtime validation
- ✅ **A2A Protocol**: Standards-compliant agent communication
- ✅ **Dependency Injection**: Testable & maintainable code
- ✅ **Professional Setup**: PowerShell automation scripts
- ✅ **Health Monitoring**: Built-in health checks and status endpoints

## 📚 **Documentation**

- **README.md** - This comprehensive guide
- **EXAMPLES.md** - Detailed usage examples and scenarios
- **AI-Agent-Tutorial.md** - Technical architecture deep-dive
- **.env.example** - Environment configuration template

## 🔗 **Resources**

- **A2A Protocol**: https://google-a2a.github.io/A2A
- **Google AI Studio**: https://aistudio.google.com/app/apikey
- **A2A JavaScript SDK**: https://github.com/a2aproject/a2a-js
- **Bun Runtime**: https://bun.sh/

## 🚀 **Next Steps**

1. **Get Started**: Run `.\setup-and-run.ps1` for complete automated setup
2. **Explore Examples**: Check `EXAMPLES.md` for comprehensive usage scenarios
3. **Learn Architecture**: Read `AI-Agent-Tutorial.md` for technical details
4. **Extend System**: Add new specialized agents using the SOLID architecture
5. **Deploy**: Use the build commands for production deployment

---

**🎉 You now have a complete A2A multi-agent system with intelligent orchestration!**

The system demonstrates advanced AI agent patterns including smart routing, multi-agent collaboration, and clean architecture principles. Perfect for learning A2A protocols or building production agent systems! 🤖🔄🤖
