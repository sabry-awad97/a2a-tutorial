# PowerShell script to start all A2A agents
Write-Host "🤖🔄🤖 Starting A2A Multi-Agent System..." -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Cyan

# Check if API key is set
if (-not $env:GOOGLE_GENERATIVE_AI_API_KEY) {
    Write-Host "❌ GOOGLE_GENERATIVE_AI_API_KEY not set!" -ForegroundColor Red
    Write-Host "💡 Set your API key first:" -ForegroundColor Yellow
    Write-Host "   `$env:GOOGLE_GENERATIVE_AI_API_KEY='your_api_key_here'" -ForegroundColor Yellow
    Write-Host "🔗 Get API key: https://aistudio.google.com/app/apikey" -ForegroundColor Blue
    exit 1
}

Write-Host "✅ API key detected" -ForegroundColor Green
Write-Host ""

# Start AI Assistant Agent
Write-Host "🚀 Starting AI Assistant Agent (port 4001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; bun start" -WindowStyle Normal

# Wait a moment
Start-Sleep -Seconds 2

# Start Analyst Agent  
Write-Host "🚀 Starting Data Analyst Agent (port 4002)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; bun run analyst" -WindowStyle Normal

# Wait a moment
Start-Sleep -Seconds 2

# Start Orchestrator Agent
Write-Host "🚀 Starting Orchestrator Agent (port 4003)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; bun run orchestrator" -WindowStyle Normal

# Wait for agents to start
Write-Host "⏳ Waiting for agents to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

Write-Host ""
Write-Host "✅ All three agents should now be running!" -ForegroundColor Green
Write-Host ""
Write-Host "🎭 Recommended: Chat with Orchestrator" -ForegroundColor Cyan
Write-Host "  bun run orchestrator-chat" -ForegroundColor White
Write-Host ""
Write-Host "📋 Other options:" -ForegroundColor Cyan
Write-Host "  • bun run chat - Chat with AI Assistant directly" -ForegroundColor White
Write-Host "  • bun run a2a-demo - Agent collaboration demo" -ForegroundColor White
Write-Host ""
Write-Host "🔍 Health checks:" -ForegroundColor Cyan
Write-Host "  • http://localhost:4001/health (AI Assistant)" -ForegroundColor White  
Write-Host "  • http://localhost:4002/health (Data Analyst)" -ForegroundColor White
Write-Host "  • http://localhost:4003/health (Orchestrator)" -ForegroundColor White
Write-Host "  • http://localhost:4003/routing-status (Routing info)" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
