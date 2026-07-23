Set-Location "D:\Multi-Agent\services\multiagent"
& "D:\Multi-Agent\services\multiagent\.venv\Scripts\python.exe" -m uvicorn api.main:app --host 127.0.0.1 --port 8000 *> "D:\Multi-Agent\logs\mas-api-8000.combined.log"
