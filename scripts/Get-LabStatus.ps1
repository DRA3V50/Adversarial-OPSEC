$ErrorActionPreference = "Stop"
try {
    $result = Invoke-RestMethod -Uri "http://127.0.0.1:8765/api/lab/status" -TimeoutSec 5
    $result | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Lab controller is offline. Run .\scripts\Start-Lab.ps1 to launch it."
}
