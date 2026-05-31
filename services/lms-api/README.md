This folder is the proposed location for the LMS backend (quiz API, RAG) currently inside lms-web/backend.

Commands to run (after moving content here):

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python backend\quiz_api.py
# or uvicorn lms_api.quiz_api:app --port 8001

Notes: Move with git mv to preserve history: git mv lms-web\backend services/lms-api
Keep lms-web/data as shared data folder (see web/frontend README).
