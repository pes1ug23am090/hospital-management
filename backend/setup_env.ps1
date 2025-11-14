# PowerShell script to create/update .env file
$envContent = @"
DATABASE_URL=mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db
SECRET_KEY=your-secret-key-change-in-production-make-it-long-and-random-12345
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
HOST=0.0.0.0
PORT=8000
"@

$envPath = Join-Path $PSScriptRoot ".env"
$envContent | Out-File -FilePath $envPath -Encoding utf8 -NoNewline
Write-Host ".env file created/updated at: $envPath" -ForegroundColor Green
Write-Host "IMPORTANT: Update DATABASE_URL with your actual MySQL password!" -ForegroundColor Yellow

