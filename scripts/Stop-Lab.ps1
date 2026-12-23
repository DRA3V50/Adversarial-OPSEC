$ErrorActionPreference = "Stop"
try {
    $result = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8765/api/lab/stop" -TimeoutSec 30
    $result | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Lab controller is not running; no active API-managed session was stopped."
}
