"""
Standalone Quiz API - chay rieng tren port 8001
Khong phu thuoc vao database hay tvu_multiagent_lms
"""

import sys
import os
import io
from dotenv import load_dotenv

# Fix encoding for Windows console
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

sys.path.insert(0, os.path.dirname(__file__))

load_dotenv()

from quiz_api import app
import uvicorn

if __name__ == "__main__":
    print("=" * 50)
    print("[AI] TVU LMS Quiz API (Gemini AI)")
    print("=" * 50)
    gemini_key = os.getenv("GEMINI_API_KEY", "")
    if gemini_key:
        print(f"[OK] Gemini API Key: {gemini_key[:8]}...")
    else:
        print("[!!] GEMINI_API_KEY chua duoc dat - quiz generation se bao loi")
        print("     Dat: $env:GEMINI_API_KEY='your_key' (PowerShell)")
    print("[>>] API chay tai: http://localhost:8001")
    print("[>>] Docs: http://localhost:8001/docs")
    print("=" * 50)
    
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=False)
