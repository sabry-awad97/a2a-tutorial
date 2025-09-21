# Complete A2A Multi-Agent System Setup and Launch Script
param(
    [switch]$DevMode,
    [switch]$SkipInstall,
    [switch]$SkipChat,
    [string]$ApiKey = ""
)

Write-Host "🚀 A2A Multi-Agent System - Complete Setup" -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan
Write-Host ""

# Function to check if command exists
function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# Check prerequisites
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Yellow

if (-not (Test-Command "bun")) {
    Write-Host "❌ Bun is not installed!" -ForegroundColor Red
    Write-Host "💡 Install Bun first:" -ForegroundColor Yellow
    Write-Host "   PowerShell: irm bun.sh/install.ps1 | iex" -ForegroundColor Gray
    Write-Host "   Or visit: https://bun.sh/" -ForegroundColor Blue
    exit 1
}

Write-Host "  ✅ Bun is installed" -ForegroundColor Green

# Check Node.js (optional but recommended)
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "  ✅ Node.js is installed ($nodeVersion)" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Node.js not found (optional)" -ForegroundColor Yellow
}

# Install dependencies if not skipped
if (-not $SkipInstall) {
    Write-Host ""
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    
    try {
        & bun install
        Write-Host "  ✅ Dependencies installed successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "  ❌ Failed to install dependencies" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  ⏭️  Skipping dependency installation" -ForegroundColor Gray
}

# Handle API key
Write-Host ""
Write-Host "🔑 Checking Google AI API key..." -ForegroundColor Yellow

if ($ApiKey) {
    $env:GOOGLE_GENERATIVE_AI_API_KEY = $ApiKey
    Write-Host "  ✅ API key set from parameter" -ForegroundColor Green
} elseif ($env:GOOGLE_GENERATIVE_AI_API_KEY) {
    Write-Host "  ✅ API key found in environment" -ForegroundColor Green
} else {
    Write-Host "  ❌ No API key found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 You need a Google AI API key to run the agents" -ForegroundColor Yellow
    Write-Host "🔗 Get one from: https://aistudio.google.com/app/apikey" -ForegroundColor Blue
    Write-Host ""
    
    $userApiKey = Read-Host "Enter your API key (or press Enter to exit)"
    
    if (-not $userApiKey) {
        Write-Host "Exiting..." -ForegroundColor Gray
        exit 1
    }
    
    $env:GOOGLE_GENERATIVE_AI_API_KEY = $userApiKey
    Write-Host "  ✅ API key set" -ForegroundColor Green
}

# TypeScript compilation check
Write-Host ""
Write-Host "🔧 Checking TypeScript compilation..." -ForegroundColor Yellow

try {
    & bunx tsc --noEmit
    Write-Host "  ✅ TypeScript compilation successful" -ForegroundColor Green
}
catch {
    Write-Host "  ⚠️  TypeScript compilation issues detected" -ForegroundColor Yellow
    Write-Host "  Continuing anyway..." -ForegroundColor Gray
}

# Start agents
Write-Host ""
Write-Host "🚀 Starting A2A Multi-Agent System..." -ForegroundColor Cyan

$modeText = if ($DevMode) { " (Development Mode)" } else { ""}
$startCmd = if ($DevMode) { "dev" } else { "start" }
$analystCmd = if ($DevMode) { "dev:analyst" } else { "analyst" }
$orchestratorCmd = if ($DevMode) { "dev:orchestrator" } else { "orchestrator" }

# Start AI Assistant Agent
Write-Host "🤖 Starting AI Assistant Agent (port 4001)$modeText..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host '🤖 AI Assistant Agent$modeText' -ForegroundColor Green; bun run $startCmd" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start Analyst Agent  
Write-Host "📊 Starting Data Analyst Agent (port 4002)$modeText..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host '📊 Data Analyst Agent$modeText' -ForegroundColor Blue; bun run $analystCmd" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start Orchestrator Agent
Write-Host "🎭 Starting Orchestrator Agent (port 4003)$modeText..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host '🎭 Orchestrator Agent$modeText' -ForegroundColor Magenta; bun run $orchestratorCmd" -WindowStyle Normal

# Wait for initialization
Write-Host "⏳ Waiting for agents to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 12

# Health check
Write-Host "🔍 Performing health checks..." -ForegroundColor Yellow

$agents = @(
    @{ Name = "AI Assistant"; Url = "http://localhost:4001/health"; Icon = "🤖" },
    @{ Name = "Data Analyst"; Url = "http://localhost:4002/health"; Icon = "📊" },
    @{ Name = "Orchestrator"; Url = "http://localhost:4003/health"; Icon = "🎭" }
)

$healthyCount = 0
foreach ($agent in $agents) {
    try {
        $response = Invoke-RestMethod -Uri $agent.Url -TimeoutSec 5 -ErrorAction Stop
        Write-Host "  ✅ $($agent.Icon) $($agent.Name) - Healthy" -ForegroundColor Green
        $healthyCount++
    }
    catch {
        Write-Host "  ❌ $($agent.Icon) $($agent.Name) - Not responding" -ForegroundColor Red
    }
}

Write-Host ""

if ($healthyCount -eq 3) {
    Write-Host "🎉 All agents are running successfully!" -ForegroundColor Green
    
    # Display system info
    Write-Host ""
    Write-Host "🎭 A2A Multi-Agent System Ready!" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🌟 System Overview:" -ForegroundColor White
    Write-Host "  🤖 AI Assistant (4001)  - General purpose AI assistance" -ForegroundColor Gray
    Write-Host "  📊 Data Analyst (4002)  - Business intelligence & analytics" -ForegroundColor Gray
    Write-Host "  🎭 Orchestrator (4003)  - Intelligent request routing" -ForegroundColor Gray
    Write-Host ""
    Write-Host "🚀 Quick Start Commands:" -ForegroundColor White
    Write-Host "  bun run orchestrator-chat  - Smart routing chat (Recommended!)" -ForegroundColor Green
    Write-Host "  bun run chat              - Direct AI Assistant chat" -ForegroundColor Gray
    Write-Host "  bun run a2a-demo          - Agent collaboration demo" -ForegroundColor Gray
    Write-Host ""
    Write-Host "🔍 Monitoring:" -ForegroundColor White
    Write-Host "  http://localhost:4003/routing-status - Routing information" -ForegroundColor Gray
    Write-Host "  Health checks available on all ports /health endpoint" -ForegroundColor Gray
    
    # Auto-start orchestrator chat
    if (-not $SkipChat) {
        Write-Host ""
        Write-Host "🎭 Starting Orchestrator Chat in 5 seconds..." -ForegroundColor Yellow
        Write-Host "   (Press Ctrl+C to cancel)" -ForegroundColor Gray
        
        try {
            Start-Sleep -Seconds 5
            Write-Host "🚀 Launching Orchestrator Chat..." -ForegroundColor Green
            & bun run orchestrator-chat
        }
        catch {
            Write-Host "Chat cancelled or failed to start" -ForegroundColor Yellow
        }
    }
    
} else {
    Write-Host "⚠️  Only $healthyCount/3 agents are responding" -ForegroundColor Yellow
    Write-Host "💡 Some agents may need more time to start up" -ForegroundColor Cyan
    Write-Host "💡 Check the individual PowerShell windows for error messages" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Cyan
Write-Host "  • Use './stop-agents.ps1' to stop all agents" -ForegroundColor Gray
Write-Host "  • Use -DevMode flag for development with auto-restart" -ForegroundColor Gray
Write-Host "  • Use -SkipChat to prevent auto-starting chat interface" -ForegroundColor Gray
Write-Host "  • Check EXAMPLES.md for comprehensive usage examples" -ForegroundColor Gray

if (-not $SkipChat) {
    Write-Host ""
    Write-Host "Press any key to exit..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}
