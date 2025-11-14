# PowerShell script to create frontend .env file
$envContent = "VITE_API_URL=http://localhost:8000"

$envPath = Join-Path $PSScriptRoot ".env"
$envContent | Out-File -FilePath $envPath -Encoding utf8 -NoNewline
Write-Host ".env file created at: $envPath" -ForegroundColor Green

