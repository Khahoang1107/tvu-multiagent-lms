Set-Location "D:\Multi-Agent\services\multiagent"
& "C:\Users\ADMIN\AppData\Local\Programs\Python\Python311\python.exe" -m uvicorn api.main:app --host 127.0.0.1 --port 8000 *> "D:\Multi-Agent\logs\mas-api-8000.combined.log"
