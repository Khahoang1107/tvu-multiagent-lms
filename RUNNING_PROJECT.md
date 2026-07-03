# ðŸš€ HÆ°á»›ng dáº«n Cháº¡y Dá»± Ã¡n TVU Multi-Agent LMS

## ðŸ“‹ TÃ³m Táº¯t

Dá»± Ã¡n cÃ³ **2 pháº§n chÃ­nh**:

```
1. Backend API (Multi-Agent System)
   â””â”€ Port 8000
   â””â”€ FastAPI + LangGraph + BKT

2. Frontend/LMS (Web Dashboard)
   â””â”€ Port 8001 (Backend) + 3000+ (Frontend)
   â””â”€ HTML5 + FastAPI + SQLite
```

---

## âš¡ CÃ¡ch Cháº¡y Nhanh Nháº¥t (5 phÃºt)

### **Option 1: Cháº¡y Backend MAS + Frontend HTML (Recommended)**

```bash
# Terminal 1: Backend API (Multi-Agent System)
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt
uvicorn api.main:app --reload --port 8000

# Terminal 2: Má»Ÿ Frontend
# Má»Ÿ file nÃ y trong trÃ¬nh duyá»‡t:
d:\Multi-Agent\lms-web\frontend\app.html
```

**Káº¿t quáº£:**
```
âœ… API running:    http://localhost:8000
âœ… Swagger UI:     http://localhost:8000/docs
âœ… Frontend:       Má»Ÿ file app.html trá»±c tiáº¿p (no server needed)
```

---

## ðŸ§­ Äá» xuáº¥t TÃ¡i Cáº¥u TrÃºc (khÃ´ng phÃ¡ vá»¡ mÃ£ hiá»‡n táº¡i)

Hiá»‡n táº¡i repository cÃ³ hai mÃ£ backend á»Ÿ hai thÆ° má»¥c: `tvu-multiagent-lms` (MAS) vÃ  `lms-web` (LMS/Quiz API + frontend). Äá»ƒ rÃµ rÃ ng vÃ  dá»… deploy, Ä‘á» xuáº¥t giá»¯ mÃ£ nguyÃªn váº¹n nhÆ°ng nhÃ³m chÃºng theo cáº¥u trÃºc logical sau á»Ÿ má»©c top-level:

```
services/
   multiagent/      # ná»™i dung hiá»‡n táº¡i cá»§a tvu-multiagent-lms
   lms-api/         # ná»™i dung backend cá»§a lms-web (quiz_api, document_processor, knowledge_base)
web/
   frontend/        # ná»™i dung frontend trong lms-web/frontend
data/              # shared data (lms-web/data)
docs/
```

Lá»£i Ã­ch:
- Giá»¯ boundary rÃµ rÃ ng giá»¯a 2 service (riÃªng dependencies, deploy, Dockerfile).
- Dá»… viáº¿t CI/CD riÃªng cho tá»«ng service.

Ghi chÃº thá»±c hiá»‡n an toÃ n (khÃ´ng tá»± Ä‘á»™ng sá»­a imports):
- BÆ°á»›c an toÃ n Ä‘áº§u tiÃªn lÃ  táº¡o cÃ¡c thÆ° má»¥c `services/*` vÃ  `web/frontend` vÃ  thÃªm `README` hÆ°á»›ng dáº«n.
- Viá»‡c di chuyá»ƒn mÃ£ (git mv hoáº·c copy) nÃªn thá»±c hiá»‡n cÃ¹ng commit; sau khi di chuyá»ƒn, kiá»ƒm tra imports vÃ  scripts (náº¿u cÃ³ Ä‘Æ°á»ng dáº«n tÆ°Æ¡ng Ä‘á»‘i khÃ´ng cÃ²n há»£p lá»‡ thÃ¬ sá»­a thá»§ cÃ´ng).
- Náº¿u báº¡n muá»‘n, tÃ´i cÃ³ thá»ƒ táº¡o cÃ¡c README vÃ  thá»±c hiá»‡n di chuyá»ƒn tá»«ng pháº§n, ghi láº¡i cÃ¡c thay Ä‘á»•i cáº§n sá»­a trong code.


### **Option 2: Cháº¡y Cáº£ Backend + LMS Backend**

```bash
# Terminal 1: MAS API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2: LMS Backend  
cd d:\Multi-Agent\lms-web
pip install -r requirements.txt
python backend/main.py

# Terminal 3: Má»Ÿ Frontend
# TrÃ¬nh duyá»‡t: http://localhost:8000/frontend/index.html
```

---

## **MÃ´i TrÆ°á»ng Khuyáº¿n Nghá»‹**

Khuyáº¿n nghá»‹ cháº¡y MAS API vÃ  LMS API tÃ¡ch riÃªng, sau Ä‘Ã³ má»Ÿ frontend HTML/JS.

### 1) Backend FastAPI / LMS API

```powershell
cd D:\Multi-Agent\services\lms-api
python -m venv .venv-backend
.\.venv-backend\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn backend.main:app --reload --port 8001
```

### 2) Frontend tÄ©nh (HTML/JS)

```powershell
cd D:\Multi-Agent\web\frontend\frontend
python -m http.server 3000
```

Má»Ÿ: http://localhost:8001/frontend/app.html

---

## ðŸ“– Chi Tiáº¿t Tá»«ng BÆ°á»›c

### **BÆ°á»›c 1: Chuáº©n Bá»‹ (Láº§n Äáº§u)**

```bash
# Táº£i dependencies
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt

cd d:\Multi-Agent\lms-web
pip install -r requirements.txt
```

### **BÆ°á»›c 2: Cháº¡y Backend API**

```bash
cd d:\Multi-Agent\tvu-multiagent-lms

# CÃ¡ch 1: Direct (simple)
uvicorn api.main:app --reload --port 8000

# CÃ¡ch 2: Via Python (full control)
python -m uvicorn api.main:app --reload --port 8000

# CÃ¡ch 3: Check health first
curl http://localhost:8000/health
```

**Output khi thÃ nh cÃ´ng:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Press CTRL+C to quit
```

### **BÆ°á»›c 3: Cháº¡y LMS Backend (Optional)**

```bash
cd d:\Multi-Agent\lms-web

# Setup database (láº§n Ä‘áº§u)
python database/seed.py

# Cháº¡y server
python backend/main.py
```

**Output:**
```
INFO:     Started server process
INFO:     Uvicorn running on http://0.0.0.0:8001
```

### **BÆ°á»›c 4: Má»Ÿ Frontend**

**Option A: Má»Ÿ HTML File Trá»±c Tiáº¿p (Easiest)**
```bash
# Windows
start d:\Multi-Agent\lms-web\frontend\app.html

# macOS
open d:\Multi-Agent\lms-web\frontend\app.html

# Linux
xdg-open d:\Multi-Agent\lms-web\frontend\app.html
```

**Option B: DÃ¹ng Live Server (VS Code)**
1. Install "Live Server" extension
2. Right-click `app.html`
3. Click "Open with Live Server"
4. TrÃ¬nh duyá»‡t má»Ÿ tá»± Ä‘á»™ng

**Option C: DÃ¹ng Python HTTP Server**
```bash
cd d:\Multi-Agent\lms-web\frontend
python -m http.server 3000
# Má»Ÿ: http://localhost:8001/frontend/app.html
```

## ðŸŒ Access Points (URLs)

### **MAS API (Port 8000)**
```
ðŸ“‹ Swagger UI:          http://localhost:8000/docs
ðŸ¥ Health Check:        http://localhost:8000/health
ðŸ“Š Student State:       http://localhost:8000/api/students/1001/state
ðŸ’¡ Recommendations:     http://localhost:8000/api/students/1001/recommendations
ðŸ—ºï¸  Learning Path:      http://localhost:8000/api/students/1001/plan
âš ï¸  Monitoring:         http://localhost:8000/api/monitoring/dashboard
```

### **LMS Backend (Port 8001)**
```
ðŸ“š Students:            http://localhost:8001/students
ðŸ“– Content:             http://localhost:8001/content
ðŸ§  Quiz:                http://localhost:8001/quiz
```

### **Frontend (Static)**
```
ðŸŽ¯ Main Interface:      file://d:/Multi-Agent/lms-web/frontend/app.html
ðŸ“Š Dashboard HTML:      file://d:/Multi-Agent/lms-web/frontend/index.html
```

---

## ðŸ§ª Test Quick

### **Test 1: Check API Health**
```bash
curl http://localhost:8000/health
```

**Expected:**
```json
{"status": "ok"}
```

### **Test 2: Get Student State**
```bash
curl http://localhost:8000/api/students/1001/state
```

### **Test 3: Get Recommendations**
```bash
curl http://localhost:8000/api/students/1001/recommendations
```

### **Test 4: Open Swagger UI**
```
http://localhost:8000/docs
```
Click cÃ¡c endpoints vÃ  test trá»±c tiáº¿p!

---

## ðŸ“¦ Dependencies

### **MAS (tvu-multiagent-lms/requirements.txt)**
```
fastapi
uvicorn
langgraph
pydantic
redis
sqlalchemy
...
```

### **LMS (lms-web/requirements.txt)**
```
fastapi
uvicorn
sqlalchemy
...
```

---

## âŒ Troubleshooting

### **"Port 8000 already in use"**
```bash
# TÃ¬m process dÃ¹ng port 8000
netstat -ano | findstr :8000

# Kill process
taskkill /PID <PID> /F

# Hoáº·c dÃ¹ng port khÃ¡c
uvicorn api.main:app --port 8002
```

### **"Module not found"**
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Hoáº·c xÃ³a vÃ  cÃ i láº¡i
pip uninstall -r requirements.txt -y
pip install -r requirements.txt
```

### **"Database connection error"**
```bash
# Recreate database
cd d:\Multi-Agent\lms-web
python database/seed.py
```

### **"Frontend khÃ´ng load"**
```bash
# Náº¿u dÃ¹ng file trá»±c tiáº¿p: browser security issue
# Solution: DÃ¹ng local server
python -m http.server 3000
# Má»Ÿ: http://localhost:8001/frontend/app.html
```

---

## ðŸŽ¯ Recommended Setup

### **Development (Tá»‘i Æ°u cho láº­p trÃ¬nh viÃªn)**
```bash
# Terminal 1: Backend API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2: LMS Backend
cd d:\Multi-Agent\lms-web
python backend/main.py --reload --port 8001

# Terminal 3: Live Server (VS Code)
Right-click app.html â†’ Open with Live Server
```

### **Demo (Tá»‘i Æ°u cho khÃ¡ch hÃ ng)**
```bash
# Terminal 1: Backend API only
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --port 8000

# Terminal 2: Open Frontend
Open: d:\Multi-Agent\lms-web\frontend\app.html
```

### **Dashboard (Tá»‘i Æ°u cho monitoring)**
```bash
# Terminal 1: Backend API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --port 8000

# Terminal 2: LMS API
cd d:\Multi-Agent\services\lms-api
python -m uvicorn backend.main:app --port 8001
```

---

## ðŸš€ Quick Commands (Copy & Paste)

### **Windows PowerShell**
```powershell
# Setup láº§n Ä‘áº§u
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt
cd ..\lms-web
pip install -r requirements.txt
python database/seed.py

# Cháº¡y hÃ ng ngÃ y
# Terminal 1
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2
cd d:\Multi-Agent\lms-web
python backend/main.py

# Terminal 3
start d:\Multi-Agent\lms-web\frontend\app.html
```

### **Git Bash / Linux**
```bash
# Setup
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt
cd ../lms-web
pip install -r requirements.txt
python database/seed.py

# Run
# Terminal 1
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2
cd d:\Multi-Agent\lms-web
python backend/main.py

# Terminal 3
xdg-open d:\Multi-Agent\lms-web\frontend\app.html
```

---

## ðŸ“Š Project Structure Reminder

```
d:\Multi-Agent\
â”œâ”€â”€ tvu-multiagent-lms/          â† Multi-Agent System (Port 8000)
â”‚   â”œâ”€â”€ agents/                  â† 5 AI agents
â”‚   â”‚   â”œâ”€â”€ student_model/
â”‚   â”‚   â”œâ”€â”€ recommendation/
â”‚   â”‚   â”œâ”€â”€ planning/
â”‚   â”‚   â”œâ”€â”€ monitoring/
â”‚   â”‚   â””â”€â”€ intervention/
â”‚   â”œâ”€â”€ api/main.py              â† FastAPI server
â”‚   â””â”€â”€ requirements.txt
â”‚
â””â”€â”€ lms-web/                     â† Frontend + LMS (Port 8001)
    â”œâ”€â”€ frontend/
    â”‚   â”œâ”€â”€ app.html             â† âœ¨ New: Complete interface
    â”‚   â”œâ”€â”€ index.html           â† Old: Dashboard
    â”‚   â””â”€â”€ ...
    â”œâ”€â”€ backend/
    â”‚   â””â”€â”€ main.py              â† LMS API
    â”œâ”€â”€ database/
    â”‚   â”œâ”€â”€ models.py
    â”‚   â””â”€â”€ seed.py
    â””â”€â”€ requirements.txt
```

---

## âœ… Checklist

- [ ] Python installed (3.8+)
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Terminal 1: Backend API running (port 8000)
- [ ] Terminal 2: LMS Backend running (port 8001) OR Frontend file open
- [ ] API Health check: `curl http://localhost:8000/health`
- [ ] Frontend opens successfully
- [ ] Can login with demo account
- [ ] Can navigate all pages

---

## ðŸŽ“ Next Steps

1. âœ… Cháº¡y backend API
2. âœ… Má»Ÿ frontend (app.html)
3. âœ… ÄÄƒng nháº­p vá»›i demo account
4. âœ… Duyá»‡t dashboard
5. âœ… Test API endpoints
6. âœ… TÃ­ch há»£p backend (náº¿u cáº§n)

---

## ðŸ“ž Quick Help

| Váº¥n Ä‘á» | Giáº£i phÃ¡p |
|--------|----------|
| Cá»•ng báº­n | `lsof -i :8000` (Mac/Linux) hoáº·c `netstat -ano` (Windows) |
| Module thiáº¿u | `pip install --upgrade -r requirements.txt` |
| Database error | `python database/seed.py` |
| Frontend load fail | DÃ¹ng `python -m http.server` |
| API khÃ´ng respond | Kiá»ƒm tra: `curl http://localhost:8000/health` |

---

**Ready to run! ðŸš€**

Choose your setup above and start coding! ðŸŽ“

