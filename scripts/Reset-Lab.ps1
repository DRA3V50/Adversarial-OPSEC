$ErrorActionPreference = "Stop"
$result = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8765/api/lab/reset" -TimeoutSec 90
$result | ConvertTo-Json -Depth 5
if ($result.desktop_url) {
    Write-Host "`nKali desktop: $($result.desktop_url)" -ForegroundColor Green
}
