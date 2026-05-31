# PowerShell Setup Script for LMS Web System
# Usage: .\setup.ps1

Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🚀 LMS WEB SYSTEM SETUP" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan

# Navigate to project directory
$projectDir = Get-Location
Write-Host "`n📁 Project Directory: $projectDir" -ForegroundColor Green

# 1. Install dependencies
Write-Host "`n1️⃣  Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed" -ForegroundColor Green

# 2. Seed database
Write-Host "`n2️⃣  Seeding database..." -ForegroundColor Yellow
python database/seed.py

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to seed database" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Database seeded" -ForegroundColor Green

# 3. Start FastAPI server
Write-Host "`n3️⃣  Starting FastAPI server..." -ForegroundColor Yellow
Write-Host "   📍 API will be available at: http://localhost:8000" -ForegroundColor Cyan
Write-Host "   🌐 Frontend: http://localhost:8000/frontend/index.html" -ForegroundColor Cyan
Write-Host "   📊 Docs: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "   Press CTRL+C to stop the server" -ForegroundColor Yellow

python backend/main.py
