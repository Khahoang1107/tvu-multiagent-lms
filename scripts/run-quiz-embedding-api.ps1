$env:USE_TF = "0"
$env:TRANSFORMERS_NO_TF = "1"
Set-Location "D:\Multi-Agent\services\lms-api"
& "C:\Users\ADMIN\AppData\Local\Programs\Python\Python311\python.exe" -m uvicorn backend.quiz_api:app --host 127.0.0.1 --port 8002 *> "D:\Multi-Agent\logs\quiz-embedding-8002.combined.log"
