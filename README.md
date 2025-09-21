# A2A Multi-Agent System

A production-ready TypeScript implementation of the Agent-to-Agent (A2A) protocol featuring intelligent request routing, multi-agent collaboration, and clean architecture principles.

## Overview

This system demonstrates advanced AI agent orchestration patterns through three specialized agents that communicate via the A2A protocol. The implementation showcases enterprise-grade software architecture using SOLID principles, Domain-Driven Design, and comprehensive type safety with Zod validation.

### Architecture Components

- **AI Assistant Agent** - General-purpose AI for technical guidance, coding assistance, and explanations
- **Data Analyst Agent** - Specialized business intelligence agent for metrics analysis and strategic insights  
- **Orchestrator Agent** - Intelligent routing system that analyzes requests and coordinates agent interactions

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) runtime (v1.0+)
- Google AI API key ([Get one here](https://aistudio.google.com/app/apikey))
- Node.js 18+ (optional, for compatibility)

### Installation & Setup

#### Automated Setup (Recommended)

```powershell
# Complete system setup and launch
.\setup-and-run.ps1
```

The setup script will:
- Verify prerequisites and install dependencies
- Configure environment variables
- Start all three agents with health monitoring
- Launch the interactive chat interface

#### Manual Setup

```bash
# 1. Install dependencies
bun install

# 2. Configure environment
export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here

# 3. Start agents (separate terminals)
bun start                    # AI Assistant (port 4001)
bun run analyst             # Data Analyst (port 4002)
bun run orchestrator        # Orchestrator (port 4003)

# 4. Start interactive session
bun run orchestrator-chat
```

## System Management

### PowerShell Automation Scripts

The system includes comprehensive PowerShell scripts for streamlined operations:

#### Core Scripts

| Script | Purpose | Usage |
|--------|---------|-------|
| `setup-and-run.ps1` | Complete system setup and launch | `.\setup-and-run.ps1` |
| `start-orchestrator.ps1` | Quick orchestrator system start | `.\start-orchestrator.ps1` |
| `stop-agents.ps1` | Clean system shutdown | `.\stop-agents.ps1` |

#### Script Parameters

```powershell
# Development mode with auto-restart
.\setup-and-run.ps1 -DevMode

# Skip dependency installation
.\setup-and-run.ps1 -SkipInstall

# Provide API key directly
.\setup-and-run.ps1 -ApiKey "your_api_key_here"
```

### Development Workflow

```powershell
# Initial setup
.\setup-and-run.ps1

# Development with auto-restart
.\setup-and-run.ps1 -DevMode -SkipInstall

# Clean shutdown
.\stop-agents.ps1
```

## Orchestrator Intelligence

### Request Routing System

The Orchestrator Agent employs AI-powered analysis to determine optimal request routing:

```
User Request → Orchestrator Analysis → Agent Selection → Response Coordination
```

#### Routing Examples

| Request Type | Target Agent | Confidence |
|--------------|--------------|------------|
| "Explain machine learning concepts" | AI Assistant | 95% |
| "Analyze conversion rate metrics" | Data Analyst | 96% |
| "Build monitoring dashboard" | Multi-Agent | 85% |

### Interface Options

#### Orchestrator Chat (Recommended)
```bash
bun run orchestrator-chat
```

Features:
- Intelligent request routing with confidence scoring
- Transparent routing decision explanations
- Multi-agent coordination for complex queries
- Interactive command system

#### Direct Agent Access
```bash
bun run chat        # AI Assistant direct access
bun run a2a-demo    # Multi-agent collaboration demonstration
```

## Architecture

### Project Structure

The system follows Domain-Driven Design principles with clear separation of concerns:

```
src/
├── domain/                     # Business logic and entities
│   ├── interfaces/             # Contracts and abstractions
│   └── agent-cards/            # Agent configurations
├── application/                # Use cases and orchestration
│   └── agents/                 # Agent executors
├── infrastructure/             # External integrations
│   ├── ai/                     # Google Gemini integration
│   ├── routing/                # Intelligent routing system
│   ├── validation/             # Runtime type safety (Zod)
│   └── config/                 # Environment management
└── interfaces/                 # Entry points and servers
```

### Key Components

| Component | Responsibility |
|-----------|----------------|
| **Domain Layer** | Business rules, interfaces, and agent configurations |
| **Application Layer** | Agent executors and use case orchestration |
| **Infrastructure Layer** | External services, AI integration, and validation |
| **Interface Layer** | HTTP servers and user interaction points |

## Design Principles

### SOLID Architecture Implementation

The system demonstrates enterprise-grade software design through consistent application of SOLID principles:

#### Single Responsibility Principle
Each class has a single, well-defined purpose:
- Agent executors handle only execution logic
- AI services manage only response generation
- Message extractors handle only request parsing

#### Dependency Inversion Principle
High-level modules depend on abstractions rather than concrete implementations:
- Agent executors depend on `IAIService` interface
- Routing logic depends on `IAgentRouter` abstraction
- Validation uses `IValidator` contracts

#### Interface Segregation
Focused interfaces prevent unnecessary dependencies:
- `IAIService` - AI response generation
- `IMessageExtractor` - Request parsing
- `IAgentRouter` - Routing decisions

### Type Safety

Comprehensive type safety through:
- **Compile-time**: Full TypeScript coverage
- **Runtime**: Zod schema validation
- **API contracts**: Strongly typed A2A protocol interfaces

## API Reference

### Command Interface

#### Core Operations
```bash
# System management
bun run orchestrator        # Start orchestrator system
bun run orchestrator-chat   # Interactive routing interface
bun start                   # Start AI Assistant
bun run analyst            # Start Data Analyst

# Development
bun run dev:orchestrator    # Development mode with auto-restart
bun run dev                 # AI Assistant development mode
bun run dev:analyst        # Data Analyst development mode
```

#### Utility Operations
```bash
# Build and deployment
bun run build              # Production build
bun run clean              # Clean artifacts
bunx tsc --noEmit          # Type checking

# System monitoring
curl http://localhost:4003/health           # Orchestrator health
curl http://localhost:4003/routing-status   # Routing information
```

### Health Monitoring

Each agent exposes health endpoints for system monitoring:

| Agent | Port | Health Endpoint |
|-------|------|----------------|
| AI Assistant | 4001 | `/health` |
| Data Analyst | 4002 | `/health` |
| Orchestrator | 4003 | `/health`, `/routing-status` |

## Usage Examples

### Interactive Commands

The orchestrator chat interface supports the following commands:

| Command | Function |
|---------|----------|
| `/examples` | Display routing examples for different agent types |
| `/status` | Check connectivity status of all agents |
| `/history` | View conversation history |
| `/clear` | Clear session history |
| `/help` | Show available commands |
| `/quit` | Exit chat session |

### Request Routing Examples

The system intelligently routes requests based on content analysis:

#### Technical Queries → AI Assistant
```
"Explain machine learning algorithms"
"Debug this Python function"
"REST API design best practices"
```

#### Business Analysis → Data Analyst
```
"Analyze conversion rate of 2.5% with 50K visitors"
"Calculate marketing campaign ROI"
"Recommend KPIs for SaaS business"
```

#### Complex Queries → Multi-Agent Coordination
```
"Build performance monitoring dashboard"
"Design A/B testing system architecture"
"Create data pipeline with business metrics"
```

## Features

### Core Capabilities

#### Orchestrator Agent
- **AI-Powered Routing**: Intelligent request analysis using Google Gemini
- **Confidence Scoring**: Quantified routing decisions (0-100%)
- **Transparent Reasoning**: Clear explanation of routing logic
- **Multi-Agent Coordination**: Complex query orchestration
- **Fallback Mechanisms**: Robust keyword-based routing backup

#### AI Assistant Agent
- **General Purpose AI**: Technical guidance and explanations
- **Code Assistance**: Debugging and development support
- **Interactive Interface**: Real-time conversation capabilities

#### Data Analyst Agent
- **Business Intelligence**: Specialized analytics and insights
- **Performance Metrics**: KPI analysis and recommendations
- **Strategic Assessment**: Risk evaluation and planning support
- **Structured Reporting**: Formatted analysis with actionable insights

### Technical Features

- **Enterprise Architecture**: SOLID principles and Domain-Driven Design
- **Comprehensive Type Safety**: TypeScript with Zod runtime validation
- **A2A Protocol Compliance**: Standards-based agent communication
- **Dependency Injection**: Testable and maintainable codebase
- **Automated Operations**: PowerShell script automation
- **Health Monitoring**: Built-in status and diagnostic endpoints

## Documentation

### Available Resources

| Document | Purpose |
|----------|---------|
| `README.md` | System overview and setup guide |
| `EXAMPLES.md` | Comprehensive usage examples and scenarios |
| `AI-Agent-Tutorial.md` | Technical architecture and implementation details |
| `.env.example` | Environment configuration template |

### External References

- [A2A Protocol Specification](https://github.com/a2aproject/A2A)
- [Google AI Studio](https://aistudio.google.com/app/apikey)
- [A2A JavaScript SDK](https://github.com/a2aproject/a2a-js)
- [Bun Runtime](https://bun.sh/)

## Contributing

This project demonstrates production-ready patterns for A2A agent systems. The architecture supports extension through:

1. **New Agent Types**: Implement `IAgentExecutor` interface
2. **Additional AI Services**: Implement `IAIService` interface  
3. **Custom Routing Logic**: Implement `IAgentRouter` interface
4. **Enhanced Validation**: Extend Zod schemas for new data types

## License

This project is provided as an educational and reference implementation of A2A protocol patterns with clean architecture principles.

---

**A2A Multi-Agent System** - Production-ready agent orchestration with intelligent routing and clean architecture.
