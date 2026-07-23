Set-Location "D:\Multi-Agent\services\lms-api"
& "C:\Users\ADMIN\AppData\Local\Programs\Python\Python311\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8001 *> "D:\Multi-Agent\logs\lms-8001.combined.log"
