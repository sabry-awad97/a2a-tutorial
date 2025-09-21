# PowerShell script to stop all A2A agents
Write-Host "🛑 Stopping A2A Multi-Agent System..." -ForegroundColor Red
Write-Host "=" * 40 -ForegroundColor Red

# Function to kill processes by port
function Stop-ProcessByPort {
    param([int]$Port, [string]$AgentName)
    
    try {
        $processes = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | 
                    Select-Object -ExpandProperty OwningProcess -Unique
        
        if ($processes) {
            foreach ($processId in $processes) {
                $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
                if ($process) {
                    Write-Host "🔴 Stopping $AgentName (PID: $processId)..." -ForegroundColor Yellow
                    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                    Write-Host "  ✅ $AgentName stopped" -ForegroundColor Green
                } else {
                    Write-Host "  ⚠️  Process $processId not found" -ForegroundColor Gray
                }
            }
        } else {
            Write-Host "  ℹ️  $AgentName not running on port $Port" -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "  ❌ Error stopping $AgentName`: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Function to kill Bun processes by name
function Stop-BunProcesses {
    try {
        $bunProcesses = Get-Process -Name "bun" -ErrorAction SilentlyContinue
        if ($bunProcesses) {
            Write-Host "🔴 Stopping Bun processes..." -ForegroundColor Yellow
            foreach ($process in $bunProcesses) {
                Write-Host "  🔴 Stopping Bun process (PID: $($process.Id))..." -ForegroundColor Yellow
                Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            }
            Write-Host "  ✅ All Bun processes stopped" -ForegroundColor Green
        } else {
            Write-Host "  ℹ️  No Bun processes found" -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "  ❌ Error stopping Bun processes: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""

# Stop agents by port
Stop-ProcessByPort -Port 4001 -AgentName "AI Assistant Agent"
Stop-ProcessByPort -Port 4002 -AgentName "Data Analyst Agent"  
Stop-ProcessByPort -Port 4003 -AgentName "Orchestrator Agent"

Write-Host ""

# Also stop any remaining Bun processes
Stop-BunProcesses

Write-Host ""
Write-Host "🔍 Verifying shutdown..." -ForegroundColor Yellow

# Verify ports are free
$ports = @(4001, 4002, 4003)
$stillRunning = @()

foreach ($port in $ports) {
    $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connection) {
        $stillRunning += $port
        Write-Host "  ⚠️  Port $port still in use" -ForegroundColor Yellow
    } else {
        Write-Host "  ✅ Port $port is free" -ForegroundColor Green
    }
}

Write-Host ""

if ($stillRunning.Count -eq 0) {
    Write-Host "✅ All A2A agents stopped successfully!" -ForegroundColor Green
    Write-Host "🎯 All ports (4001, 4002, 4003) are now available" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some ports are still in use: $($stillRunning -join ', ')" -ForegroundColor Yellow
    Write-Host "💡 You may need to manually close remaining PowerShell windows" -ForegroundColor Cyan
    Write-Host "💡 Or restart your terminal/IDE if processes are stuck" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
