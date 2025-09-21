# A2A Multi-Agent System Examples

This document provides comprehensive examples of how to interact with the A2A multi-agent system, including individual agents, the orchestrator, and multi-agent collaboration scenarios.

## 🚀 Quick Start Examples

### Setting Up the Environment

```bash
# 1. Set your Google AI API key
export GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here

# 2. Start all agents (in separate terminals)
bun start                    # AI Assistant (port 4001)
bun run analyst             # Data Analyst (port 4002)
bun run orchestrator        # Orchestrator (port 4003)

# 3. Start chatting
bun run orchestrator-chat   # Recommended: Smart routing
```

## 🎭 Orchestrator Agent Examples (Recommended)

The Orchestrator Agent intelligently analyzes your requests and routes them to the most appropriate specialized agent.

### General Purpose Requests → AI Assistant

```bash
# Start orchestrator chat
bun run orchestrator-chat
```

**Example Conversations:**

```
👤 You: Explain how machine learning works
🎭 Orchestrator: [Routes to AI Assistant]
🎯 Routing Decision: Directed to AI Assistant
📋 Reasoning: General educational query about ML concepts
📊 Confidence: 95%

🤖 AI Assistant Response:
Machine learning is a subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed...
```

```
👤 You: Help me debug this Python function that's not working
🎭 Orchestrator: [Routes to AI Assistant]
🎯 Routing Decision: Directed to AI Assistant
📋 Reasoning: Technical coding assistance request
📊 Confidence: 92%

🤖 AI Assistant Response:
I'd be happy to help debug your Python function! Please share the code and describe what issue you're experiencing...
```

```
👤 You: What are the best practices for REST API design?
🎭 Orchestrator: [Routes to AI Assistant]
🎯 Routing Decision: Directed to AI Assistant
📋 Reasoning: Technical guidance and best practices query
📊 Confidence: 88%

🤖 AI Assistant Response:
Here are the key REST API design best practices:
1. Use proper HTTP methods (GET, POST, PUT, DELETE)
2. Design intuitive resource URLs...
```

### Data Analysis Requests → Data Analyst

```
👤 You: Analyze our conversion rate of 2.5% with 50,000 monthly visitors
🎭 Orchestrator: [Routes to Data Analyst]
🎯 Routing Decision: Directed to Data Analyst
📋 Reasoning: Business metrics analysis with specific data points
📊 Confidence: 96%

📊 Analyst Agent Report:
**Conversion Rate Analysis**

Current Performance:
- Conversion Rate: 2.5%
- Monthly Visitors: 50,000
- Monthly Conversions: 1,250

Industry Benchmarks:
- E-commerce average: 2-3%
- Your performance: At industry standard

Recommendations:
1. A/B test checkout process optimization
2. Implement exit-intent popups
3. Analyze drop-off points in conversion funnel...
```

```
👤 You: What KPIs should I track for my SaaS business?
🎭 Orchestrator: [Routes to Data Analyst]
🎯 Routing Decision: Directed to Data Analyst
📋 Reasoning: Business intelligence and metrics strategy question
📊 Confidence: 91%

📊 Analyst Agent Report:
**SaaS KPI Recommendations**

Core Metrics:
1. Monthly Recurring Revenue (MRR)
2. Customer Acquisition Cost (CAC)
3. Customer Lifetime Value (CLV)
4. Churn Rate
5. Net Revenue Retention (NRR)

Growth Metrics:
- Monthly Active Users (MAU)
- Feature Adoption Rate
- Time to Value (TTV)...
```

```
👤 You: Evaluate the risk of expanding to European markets
🎭 Orchestrator: [Routes to Data Analyst]
🎯 Routing Decision: Directed to Data Analyst
📋 Reasoning: Risk assessment and business analysis request
📊 Confidence: 89%

📊 Analyst Agent Report:
**European Market Expansion Risk Assessment**

High-Level Risks:
1. Regulatory Compliance (GDPR, local laws)
2. Currency Exchange Volatility
3. Cultural and Language Barriers
4. Competitive Landscape Differences

Mitigation Strategies:
- Conduct thorough market research
- Partner with local compliance experts
- Implement multi-currency support...
```

---

## 🤖 Individual Agent Examples

### AI Assistant Agent (Direct Chat)

```bash
# Chat directly with AI Assistant
bun run chat
```

**Example Conversations:**

````
👤 You: Write a Python function to calculate fibonacci numbers
🤖 AI Agent: Here's an efficient Python function to calculate Fibonacci numbers:

```python
def fibonacci(n):
    """Calculate the nth Fibonacci number using dynamic programming."""
    if n <= 1:
        return n

    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b

    return b

# Example usage
print(fibonacci(10))  # Output: 55
````

This implementation has O(n) time complexity and O(1) space complexity...

```

```

👤 You: Explain the difference between SQL and NoSQL databases
🤖 AI Agent: Here are the key differences between SQL and NoSQL databases:

**SQL Databases (Relational):**

- Structured data with predefined schemas
- ACID compliance for transactions
- Uses SQL query language
- Examples: MySQL, PostgreSQL, SQL Server

**NoSQL Databases (Non-relational):**

- Flexible, schema-less data models
- Horizontal scalability
- Various data models (document, key-value, graph)
- Examples: MongoDB, Redis, Cassandra

**When to use each:**

- SQL: Complex queries, transactions, data integrity
- NoSQL: Rapid development, big data, flexible schemas...

````

### Data Analyst Agent (Direct)

```bash
# You would need to use the A2A client directly or create a specific chat interface
# For now, use the orchestrator which will route data analysis queries appropriately
````

---

## 🔄 Multi-Agent Collaboration Examples

### Agent-to-Agent Communication Demo

```bash
# Run the collaboration demo
bun run a2a-demo
```

**Available Demo Scenarios:**

#### 1. Business Analysis Collaboration

```
🎯 Command: /demo

📋 Scenario 1: Business Analysis Collaboration
❓ User Query: "I need to analyze the performance of our e-commerce website. We have 10,000 monthly visitors, 2% conversion rate, and $50 average order value. What insights can you provide?"

🤖 AI Assistant Agent Response:
Based on your e-commerce metrics, here's my analysis:

Your conversion rate of 2% is within the typical e-commerce range (1-3%), but there's room for improvement. With 10,000 monthly visitors and $50 AOV, you're generating approximately $10,000 in monthly revenue...

📊 Analyst Agent Response:
**E-commerce Performance Analysis**

Current Metrics:
- Monthly Revenue: $10,000 (10,000 × 0.02 × $50)
- Annual Revenue Projection: $120,000
- Revenue per Visitor: $1.00

Benchmark Comparison:
- Your conversion rate (2%) vs industry average (2.86%)
- Potential revenue increase: 43% with industry-average conversion...

🤖 AI Assistant Final Synthesis:
Combining both perspectives, here's a comprehensive strategy for your e-commerce optimization:

**Immediate Actions:**
1. Implement the conversion rate optimization tactics I mentioned
2. Focus on the specific KPIs the analyst highlighted
3. Set up tracking for the recommended metrics...
```

#### 2. Technical Problem Solving

```
📋 Scenario 2: Technical Problem Solving
❓ User Query: "Our API response times have increased by 300% over the last month. Help me understand what might be causing this and how to investigate."

🤖 AI Assistant Agent Response:
A 300% increase in API response times is significant and needs immediate attention. Here are the most common causes and investigation steps:

**Potential Causes:**
1. Database performance degradation
2. Increased traffic/load
3. Memory leaks or resource exhaustion
4. Network latency issues...

📊 Analyst Agent Response:
**API Performance Analysis Framework**

Key Metrics to Track:
1. Response Time Percentiles (P50, P95, P99)
2. Request Volume Trends
3. Error Rate Correlation
4. Resource Utilization (CPU, Memory, DB connections)

Investigation Methodology:
- Establish baseline performance metrics
- Correlate timing with deployment history...

🤖 AI Assistant Final Synthesis:
Here's your complete API performance investigation and resolution plan:

**Phase 1: Immediate Assessment (Next 2 hours)**
- Implement the monitoring dashboard the analyst recommended
- Check the specific technical areas I outlined...
```

### Custom Collaboration

```
🎯 Command: /custom

💬 Enter your message for agent collaboration: How do I build a real-time analytics dashboard for user engagement?

🤖 AI Assistant Agent Response:
Building a real-time analytics dashboard for user engagement involves several technical components:

**Architecture Overview:**
1. Data Collection Layer (event tracking)
2. Real-time Processing (stream processing)
3. Data Storage (time-series database)
4. Visualization Layer (dashboard framework)

**Technology Stack Recommendations:**
- Frontend: React/Vue with Chart.js or D3.js
- Backend: Node.js/Python with WebSocket support
- Database: InfluxDB or TimescaleDB for time-series data...

📊 Analyst Agent Analysis:
**User Engagement Dashboard - Analytics Requirements**

Core Engagement Metrics:
1. Active Users (real-time, daily, monthly)
2. Session Duration and Depth
3. Feature Usage Patterns
4. Conversion Funnel Metrics
5. Retention Cohorts

Dashboard Design Principles:
- Real-time updates (< 5 second latency)
- Drill-down capabilities
- Customizable time ranges...

🤖 AI Assistant Final Synthesis:
Here's your complete real-time user engagement dashboard implementation plan:

**Technical Implementation:**
[Combines the technical architecture with the analytics requirements]

**Metrics & KPIs:**
[Integrates the engagement metrics with technical implementation]

**Development Roadmap:**
Phase 1: Core infrastructure and basic metrics
Phase 2: Advanced analytics and real-time features
Phase 3: AI-powered insights and predictions...
```

---

## 🎯 Specialized Use Cases

### Business Intelligence Queries

```bash
# These will automatically route to the Data Analyst
bun run orchestrator-chat
```

```
👤 You: Calculate the ROI of our marketing campaign that cost $10,000 and generated $45,000 in revenue

👤 You: What's the customer lifetime value if average purchase is $100, customers buy 3 times per year, and stay for 2.5 years?

👤 You: Analyze the impact of a 15% price increase on our current customer base

👤 You: Create a framework for measuring product-market fit

👤 You: What metrics indicate we're ready to scale our startup?
```

### Technical Development Queries

```bash
# These will automatically route to the AI Assistant
bun run orchestrator-chat
```

```
👤 You: Design a microservices architecture for an e-commerce platform

👤 You: How do I implement JWT authentication in a Node.js API?

👤 You: Explain the differences between React hooks and class components

👤 You: Write a SQL query to find the top 10 customers by revenue

👤 You: What's the best way to handle errors in async JavaScript?
```

### Mixed/Collaborative Queries

```bash
# These may trigger multi-agent collaboration
bun run orchestrator-chat
```

```
👤 You: Help me design and implement a system for A/B testing our website

👤 You: Create a monitoring solution for tracking API performance and business metrics

👤 You: Build a recommendation engine that tracks user behavior and business impact

👤 You: Design a data pipeline for real-time fraud detection
```

---

## 🔧 Development and Testing Examples

### Health Checks

```bash
# Check individual agent health
curl http://localhost:4001/health  # AI Assistant
curl http://localhost:4002/health  # Data Analyst
curl http://localhost:4003/health  # Orchestrator

# Check orchestrator routing status
curl http://localhost:4003/routing-status
```

### Development Mode

```bash
# Run agents in development mode (auto-restart on changes)
bun run dev                    # AI Assistant dev mode
bun run dev:analyst           # Data Analyst dev mode
bun run dev:orchestrator      # Orchestrator dev mode
bun run dev:orchestrator-chat # Orchestrator chat dev mode
```

### Agent Card Inspection

```bash
# View agent capabilities
curl http://localhost:4001/.well-known/agent-card.json  # AI Assistant
curl http://localhost:4002/.well-known/agent-card.json  # Data Analyst
curl http://localhost:4003/.well-known/agent-card.json  # Orchestrator
```

---

## 💡 Tips for Best Results

### For AI Assistant Queries:

- Be specific about technical requirements
- Provide context for coding problems
- Ask for explanations, tutorials, or best practices
- Request code examples or implementations

### For Data Analyst Queries:

- Include specific numbers and metrics
- Ask for analysis, insights, or recommendations
- Request KPI frameworks or measurement strategies
- Mention business context (industry, company size, etc.)

### For Orchestrator:

- Use natural language - it will figure out the best routing
- Don't worry about which agent to use - let it decide
- Ask complex questions that might benefit from multiple perspectives
- Check the routing reasoning to understand the decision-making

### Chat Commands:

```
/examples  - Show example requests for different agents
/status    - Check agent connection status
/history   - Show conversation history
/clear     - Clear conversation history
/help      - Show available commands
/quit      - Exit the chat
```

---

## 🚀 Advanced Scenarios

### Custom Agent Integration

The system is designed to be extensible. You can add new specialized agents by:

1. Creating a new agent executor implementing `IAgentExecutor`
2. Adding the agent endpoint to the orchestrator's routing table
3. Updating the intelligent router's decision logic
4. Creating appropriate agent cards and server configurations

### Multi-Step Workflows

The orchestrator can coordinate complex multi-step workflows:

```
👤 You: Help me launch a new product feature

🎭 Orchestrator Process:
1. Routes to AI Assistant for technical implementation guidance
2. Routes to Data Analyst for success metrics and KPI framework
3. Synthesizes both perspectives into a comprehensive launch plan
```

This examples file demonstrates the full power of the A2A multi-agent system - from simple single-agent interactions to complex multi-agent orchestration and collaboration! 🎉
