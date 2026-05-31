# start_all.ps1 – Khởi động toàn bộ TVU LMS
# Chạy: .\start_all.ps1

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "  TVU Smart LMS – Khởi động hệ thống" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""

# Cài google-generativeai nếu chưa có
Write-Host "📦 Kiểm tra dependencies..." -ForegroundColor Yellow
pip install google-generativeai fastapi uvicorn --quiet

# Hỏi Gemini API Key nếu chưa set
if (-not $env:GEMINI_API_KEY) {
    Write-Host ""
    Write-Host "💡 Để dùng Gemini AI sinh câu hỏi thật, nhập API Key:" -ForegroundColor Yellow
    Write-Host "   (Lấy tại: https://aistudio.google.com/apikey)" -ForegroundColor Gray
    Write-Host "   (Nhấn Enter thì các chức năng LLM/RAG sẽ báo lỗi 503)" -ForegroundColor Gray
    $key = Read-Host "   GEMINI_API_KEY"
    if ($key) { $env:GEMINI_API_KEY = $key }
}

Write-Host ""
Write-Host "🚀 Khởi động Main LMS API (port 8000)..." -ForegroundColor Green
$job1 = Start-Job -ScriptBlock {
    Set-Location "d:\Multi-Agent\lms-web"
    python -m uvicorn lms_web.backend.main:app --host 0.0.0.0 --port 8000 2>&1
} -Name "LMS-Main-API"

Start-Sleep -Seconds 2

Write-Host "🧠 Khởi động Quiz AI API (port 8001)..." -ForegroundColor Green
$env2 = @{ GEMINI_API_KEY = $env:GEMINI_API_KEY }
$job2 = Start-Job -ScriptBlock {
    param($geminiKey)
    $env:GEMINI_API_KEY = $geminiKey
    Set-Location "d:\Multi-Agent\lms-web\backend"
    python run_quiz_api.py 2>&1
} -ArgumentList $env:GEMINI_API_KEY -Name "LMS-Quiz-API"

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "✅ Hệ thống đang chạy!" -ForegroundColor Green
Write-Host ""
Write-Host "  🌐 Frontend:     Mở file: lms-web\frontend\index.html" -ForegroundColor White
Write-Host "  🔌 Main API:     http://localhost:8000/docs" -ForegroundColor White
Write-Host "  🧠 Quiz API:     http://localhost:8001/docs" -ForegroundColor White
if ($env:GEMINI_API_KEY) {
    Write-Host "  💎 Gemini:       ✅ Đã cấu hình" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Gemini:       Chưa cấu hình - LLM/RAG sẽ báo lỗi 503" -ForegroundColor Yellow
}
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""
Write-Host "Nhấn Ctrl+C để dừng tất cả..." -ForegroundColor Gray

# Wait & cleanup
try {
    Wait-Job $job1, $job2
} finally {
    Stop-Job $job1, $job2 -ErrorAction SilentlyContinue
    Remove-Job $job1, $job2 -ErrorAction SilentlyContinue
}
