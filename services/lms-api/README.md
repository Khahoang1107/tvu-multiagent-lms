This folder is the proposed location for the LMS backend (quiz API, RAG) currently inside lms-web/backend.

Commands to run (use a dedicated backend venv):

python -m venv .venv-backend
.\.venv-backend\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn backend.main:app --reload --port 8001

If you want the quiz API instead of the LMS API:

python -m uvicorn backend.quiz_api:app --reload --port 8001

Notes: Move with git mv to preserve history: git mv lms-web\backend services/lms-api
Keep lms-web/data as shared data folder (see web/frontend README).
