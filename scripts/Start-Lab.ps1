$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

$python = Join-Path (Get-Location) ".venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    throw "Project virtual environment not found: $python"
}

$healthUrl = "http://127.0.0.1:8765/api/lab/status"
try {
    Invoke-RestMethod -Uri $healthUrl -TimeoutSec 2 | Out-Null
} catch {
    Start-Process -FilePath $python `
        -ArgumentList @("-m", "adversarial_opsec.lab_controller", "serve") `
        -WorkingDirectory (Get-Location) `
        -WindowStyle Hidden
    $ready = $false
    for ($i = 0; $i -lt 20; $i++) {
        Start-Sleep -Milliseconds 500
        try {
            Invoke-RestMethod -Uri $healthUrl -TimeoutSec 2 | Out-Null
            $ready = $true
            break
        } catch {}
    }
    if (-not $ready) {
        throw "Local lab controller did not start. Check that Flask is installed in .venv."
    }
}

$result = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8765/api/lab/start" -TimeoutSec 60
$result | ConvertTo-Json -Depth 5
if ($result.desktop_url) {
    Write-Host "`nKali desktop: $($result.desktop_url)" -ForegroundColor Green
}
