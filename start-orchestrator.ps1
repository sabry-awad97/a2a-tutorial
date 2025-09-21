# PowerShell script to start the complete orchestrator system
param(
    [switch]$SkipChat,
    [switch]$DevMode
)

Write-Host "🎭 Starting A2A Orchestrator System..." -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan

# Check if API key is set
if (-not $env:GOOGLE_GENERATIVE_AI_API_KEY) {
    Write-Host "❌ GOOGLE_GENERATIVE_AI_API_KEY not set!" -ForegroundColor Red
    Write-Host "💡 Set your API key first:" -ForegroundColor Yellow
    Write-Host "   `$env:GOOGLE_GENERATIVE_AI_API_KEY='your_api_key_here'" -ForegroundColor Yellow
    Write-Host "🔗 Get API key: https://aistudio.google.com/app/apikey" -ForegroundColor Blue
    Write-Host ""
    Write-Host "Example:" -ForegroundColor Gray
    Write-Host "   `$env:GOOGLE_GENERATIVE_AI_API_KEY='AIza...'" -ForegroundColor Gray
    exit 1
}

Write-Host "✅ API key detected" -ForegroundColor Green
Write-Host ""

# Determine commands based on mode
$startCmd = if ($DevMode) { "dev" } else { "start" }
$analystCmd = if ($DevMode) { "dev:analyst" } else { "analyst" }
$orchestratorCmd = if ($DevMode) { "dev:orchestrator" } else { "orchestrator" }

$modeText = if ($DevMode) { " (Development Mode)" } else { "" }

# Start AI Assistant Agent
Write-Host "🤖 Starting AI Assistant Agent (port 4001)$modeText..." -ForegroundColor Yellow
$aiProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'AI Assistant Agent$modeText' -ForegroundColor Green; bun run $startCmd" -WindowStyle Normal -PassThru

# Wait a moment
Start-Sleep -Seconds 3

# Start Analyst Agent  
Write-Host "📊 Starting Data Analyst Agent (port 4002)$modeText..." -ForegroundColor Yellow
$analystProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'Data Analyst Agent$modeText' -ForegroundColor Blue; bun run $analystCmd" -WindowStyle Normal -PassThru

# Wait a moment
Start-Sleep -Seconds 3

# Start Orchestrator Agent
Write-Host "🎭 Starting Orchestrator Agent (port 4003)$modeText..." -ForegroundColor Yellow
$orchestratorProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'Orchestrator Agent$modeText' -ForegroundColor Magenta; bun run $orchestratorCmd" -WindowStyle Normal -PassThru

# Wait for agents to start
Write-Host "⏳ Waiting for agents to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Test agent connectivity
Write-Host "🔍 Testing agent connectivity..." -ForegroundColor Yellow

$agents = @(
    @{ Name = "AI Assistant"; Url = "http://localhost:4001/health"; Port = 4001 },
    @{ Name = "Data Analyst"; Url = "http://localhost:4002/health"; Port = 4002 },
    @{ Name = "Orchestrator"; Url = "http://localhost:4003/health"; Port = 4003 }
)

$allHealthy = $true
foreach ($agent in $agents) {
    try {
        $response = Invoke-RestMethod -Uri $agent.Url -TimeoutSec 5 -ErrorAction Stop
        Write-Host "  ✅ $($agent.Name) - Online" -ForegroundColor Green
    }
    catch {
        Write-Host "  ❌ $($agent.Name) - Not responding" -ForegroundColor Red
        $allHealthy = $false
    }
}

Write-Host ""

if ($allHealthy) {
    Write-Host "🎉 All agents are running successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some agents may not be fully initialized yet" -ForegroundColor Yellow
    Write-Host "   Give them a few more seconds to start up" -ForegroundColor Gray
}

Write-Host ""
Write-Host "🎭 Orchestrator System Ready!" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Quick Start:" -ForegroundColor White
Write-Host "  bun run orchestrator-chat" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Available Commands:" -ForegroundColor White
Write-Host "  • bun run orchestrator-chat  - Smart routing chat (Recommended)" -ForegroundColor Gray
Write-Host "  • bun run chat              - Direct AI Assistant chat" -ForegroundColor Gray
Write-Host "  • bun run a2a-demo          - Agent collaboration demo" -ForegroundColor Gray
Write-Host ""
Write-Host "🔍 Health & Status:" -ForegroundColor White
Write-Host "  • http://localhost:4001/health - AI Assistant" -ForegroundColor Gray
Write-Host "  • http://localhost:4002/health - Data Analyst" -ForegroundColor Gray  
Write-Host "  • http://localhost:4003/health - Orchestrator" -ForegroundColor Gray
Write-Host "  • http://localhost:4003/routing-status - Routing Info" -ForegroundColor Gray
Write-Host ""

# Auto-start chat if not skipped
if (-not $SkipChat) {
    Write-Host "🎭 Starting Orchestrator Chat in 3 seconds..." -ForegroundColor Yellow
    Write-Host "   (Press Ctrl+C to cancel)" -ForegroundColor Gray
    
    try {
        Start-Sleep -Seconds 3
        Write-Host "🚀 Launching Orchestrator Chat..." -ForegroundColor Green
        & bun run orchestrator-chat
    }
    catch {
        Write-Host "Chat cancelled or failed to start" -ForegroundColor Yellow
    }
} else {
    Write-Host "Press any key to continue..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

Write-Host ""
Write-Host "💡 Tip: To stop all agents, close their PowerShell windows" -ForegroundColor Cyan
Write-Host "💡 Tip: Use -DevMode flag for development with auto-restart" -ForegroundColor Cyan
