# PowerShell script to start both AI agents
Write-Host "🤖🔄🤖 Starting A2A Multi-Agent System..." -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan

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
Start-Process powershell -ArgumentList "-NoExit", "-Command", "bun start"

# Wait a moment
Start-Sleep -Seconds 2

# Start Analyst Agent  
Write-Host "🚀 Starting Analyst Agent (port 4002)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "bun run analyst"

# Wait for agents to start
Write-Host "⏳ Waiting for agents to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "✅ Both agents should now be running!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "  • Run 'bun run a2a-demo' to see agent collaboration" -ForegroundColor White
Write-Host "  • Run 'bun run chat' to chat with AI Assistant" -ForegroundColor White
Write-Host "  • Check http://localhost:4001/health (AI Assistant)" -ForegroundColor White  
Write-Host "  • Check http://localhost:4002/health (Analyst)" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
