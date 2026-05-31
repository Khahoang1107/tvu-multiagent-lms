# 🚀 Hướng dẫn Chạy Dự án TVU Multi-Agent LMS

## 📋 Tóm Tắt

Dự án có **2 phần chính**:

```
1. Backend API (Multi-Agent System)
   └─ Port 8000
   └─ FastAPI + LangGraph + BKT

2. Frontend/LMS (Web Dashboard)
   └─ Port 8001 (Backend) + 3000+ (Frontend)
   └─ HTML5 + FastAPI + SQLite
```

---

## ⚡ Cách Chạy Nhanh Nhất (5 phút)

### **Option 1: Chạy Backend MAS + Frontend HTML (Recommended)**

```bash
# Terminal 1: Backend API (Multi-Agent System)
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt
uvicorn api.main:app --reload --port 8000

# Terminal 2: Mở Frontend
# Mở file này trong trình duyệt:
d:\Multi-Agent\lms-web\frontend\app.html
```

**Kết quả:**
```
✅ API running:    http://localhost:8000
✅ Swagger UI:     http://localhost:8000/docs
✅ Frontend:       Mở file app.html trực tiếp (no server needed)
```

---

## 🧭 Đề xuất Tái Cấu Trúc (không phá vỡ mã hiện tại)

Hiện tại repository có hai mã backend ở hai thư mục: `tvu-multiagent-lms` (MAS) và `lms-web` (LMS/Quiz API + frontend). Để rõ ràng và dễ deploy, đề xuất giữ mã nguyên vẹn nhưng nhóm chúng theo cấu trúc logical sau ở mức top-level:

```
services/
   multiagent/      # nội dung hiện tại của tvu-multiagent-lms
   lms-api/         # nội dung backend của lms-web (quiz_api, document_processor, knowledge_base)
web/
   frontend/        # nội dung frontend trong lms-web/frontend
data/              # shared data (lms-web/data)
docs/
```

Lợi ích:
- Giữ boundary rõ ràng giữa 2 service (riêng dependencies, deploy, Dockerfile).
- Dễ viết CI/CD riêng cho từng service.

Ghi chú thực hiện an toàn (không tự động sửa imports):
- Bước an toàn đầu tiên là tạo các thư mục `services/*` và `web/frontend` và thêm `README` hướng dẫn.
- Việc di chuyển mã (git mv hoặc copy) nên thực hiện cùng commit; sau khi di chuyển, kiểm tra imports và scripts (nếu có đường dẫn tương đối không còn hợp lệ thì sửa thủ công).
- Nếu bạn muốn, tôi có thể tạo các README và thực hiện di chuyển từng phần, ghi lại các thay đổi cần sửa trong code.


### **Option 2: Chạy Cả Backend + LMS Backend**

```bash
# Terminal 1: MAS API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2: LMS Backend  
cd d:\Multi-Agent\lms-web
pip install -r requirements.txt
python backend/main.py

# Terminal 3: Mở Frontend
# Trình duyệt: http://localhost:8000/frontend/index.html
```

---

### **Option 3: Chạy với Streamlit Dashboard**

```bash
# Terminal 1: MAS API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2: Streamlit Dashboard
cd d:\Multi-Agent\tvu-multiagent-lms
streamlit run streamlit_app.py --port 8501
```

**Kết quả:**
```
✅ API:              http://localhost:8000
✅ Dashboard:        http://localhost:8501
✅ Swagger UI:       http://localhost:8000/docs
```

---

## 📖 Chi Tiết Từng Bước

### **Bước 1: Chuẩn Bị (Lần Đầu)**

```bash
# Tải dependencies
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt

cd d:\Multi-Agent\lms-web
pip install -r requirements.txt
```

### **Bước 2: Chạy Backend API**

```bash
cd d:\Multi-Agent\tvu-multiagent-lms

# Cách 1: Direct (simple)
uvicorn api.main:app --reload --port 8000

# Cách 2: Via Python (full control)
python -m uvicorn api.main:app --reload --port 8000

# Cách 3: Check health first
curl http://localhost:8000/health
```

**Output khi thành công:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Press CTRL+C to quit
```

### **Bước 3: Chạy LMS Backend (Optional)**

```bash
cd d:\Multi-Agent\lms-web

# Setup database (lần đầu)
python database/seed.py

# Chạy server
python backend/main.py
```

**Output:**
```
INFO:     Started server process
INFO:     Uvicorn running on http://0.0.0.0:8001
```

### **Bước 4: Mở Frontend**

**Option A: Mở HTML File Trực Tiếp (Easiest)**
```bash
# Windows
start d:\Multi-Agent\lms-web\frontend\app.html

# macOS
open d:\Multi-Agent\lms-web\frontend\app.html

# Linux
xdg-open d:\Multi-Agent\lms-web\frontend\app.html
```

**Option B: Dùng Live Server (VS Code)**
1. Install "Live Server" extension
2. Right-click `app.html`
3. Click "Open with Live Server"
4. Trình duyệt mở tự động

**Option C: Dùng Python HTTP Server**
```bash
cd d:\Multi-Agent\lms-web\frontend
python -m http.server 3000
# Mở: http://localhost:3000/app.html
```

**Option D: Streamlit Dashboard**
```bash
cd d:\Multi-Agent\tvu-multiagent-lms
streamlit run streamlit_app.py --port 8501
```

---

## 🌐 Access Points (URLs)

### **MAS API (Port 8000)**
```
📋 Swagger UI:          http://localhost:8000/docs
🏥 Health Check:        http://localhost:8000/health
📊 Student State:       http://localhost:8000/api/students/1001/state
💡 Recommendations:     http://localhost:8000/api/students/1001/recommendations
🗺️  Learning Path:      http://localhost:8000/api/students/1001/plan
⚠️  Monitoring:         http://localhost:8000/api/monitoring/dashboard
```

### **LMS Backend (Port 8001)**
```
📚 Students:            http://localhost:8001/students
📖 Content:             http://localhost:8001/content
🧠 Quiz:                http://localhost:8001/quiz
```

### **Frontend (Static)**
```
🎯 Main Interface:      file://d:/Multi-Agent/lms-web/frontend/app.html
📊 Old Dashboard:       file://d:/Multi-Agent/lms-web/frontend/index.html
```

### **Streamlit Dashboard (Port 8501)**
```
📈 Interactive UI:      http://localhost:8501
```

---

## 🧪 Test Quick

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
Click các endpoints và test trực tiếp!

---

## 📦 Dependencies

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

## ❌ Troubleshooting

### **"Port 8000 already in use"**
```bash
# Tìm process dùng port 8000
netstat -ano | findstr :8000

# Kill process
taskkill /PID <PID> /F

# Hoặc dùng port khác
uvicorn api.main:app --port 8002
```

### **"Module not found"**
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Hoặc xóa và cài lại
pip uninstall -r requirements.txt -y
pip install -r requirements.txt
```

### **"Database connection error"**
```bash
# Recreate database
cd d:\Multi-Agent\lms-web
python database/seed.py
```

### **"Frontend không load"**
```bash
# Nếu dùng file trực tiếp: browser security issue
# Solution: Dùng local server
python -m http.server 3000
# Mở: http://localhost:3000/frontend/app.html
```

---

## 🎯 Recommended Setup

### **Development (Tối ưu cho lập trình viên)**
```bash
# Terminal 1: Backend API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000

# Terminal 2: LMS Backend
cd d:\Multi-Agent\lms-web
python backend/main.py --reload --port 8001

# Terminal 3: Live Server (VS Code)
Right-click app.html → Open with Live Server
```

### **Demo (Tối ưu cho khách hàng)**
```bash
# Terminal 1: Backend API only
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --port 8000

# Terminal 2: Open Frontend
Open: d:\Multi-Agent\lms-web\frontend\app.html
```

### **Dashboard (Tối ưu cho monitoring)**
```bash
# Terminal 1: Backend API
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --port 8000

# Terminal 2: Streamlit
cd d:\Multi-Agent\tvu-multiagent-lms
streamlit run streamlit_app.py --port 8501
```

---

## 🚀 Quick Commands (Copy & Paste)

### **Windows PowerShell**
```powershell
# Setup lần đầu
cd d:\Multi-Agent\tvu-multiagent-lms
pip install -r requirements.txt
cd ..\lms-web
pip install -r requirements.txt
python database/seed.py

# Chạy hàng ngày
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

## 📊 Project Structure Reminder

```
d:\Multi-Agent\
├── tvu-multiagent-lms/          ← Multi-Agent System (Port 8000)
│   ├── agents/                  ← 5 AI agents
│   │   ├── student_model/
│   │   ├── recommendation/
│   │   ├── planning/
│   │   ├── monitoring/
│   │   └── intervention/
│   ├── api/main.py              ← FastAPI server
│   ├── streamlit_app.py         ← Dashboard
│   └── requirements.txt
│
└── lms-web/                     ← Frontend + LMS (Port 8001)
    ├── frontend/
    │   ├── app.html             ← ✨ New: Complete interface
    │   ├── index.html           ← Old: Dashboard
    │   └── ...
    ├── backend/
    │   └── main.py              ← LMS API
    ├── database/
    │   ├── models.py
    │   └── seed.py
    └── requirements.txt
```

---

## ✅ Checklist

- [ ] Python installed (3.8+)
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Terminal 1: Backend API running (port 8000)
- [ ] Terminal 2: LMS Backend running (port 8001) OR Frontend file open
- [ ] API Health check: `curl http://localhost:8000/health`
- [ ] Frontend opens successfully
- [ ] Can login with demo account
- [ ] Can navigate all pages

---

## 🎓 Next Steps

1. ✅ Chạy backend API
2. ✅ Mở frontend (app.html)
3. ✅ Đăng nhập với demo account
4. ✅ Duyệt dashboard
5. ✅ Test API endpoints
6. ✅ Tích hợp backend (nếu cần)

---

## 📞 Quick Help

| Vấn đề | Giải pháp |
|--------|----------|
| Cổng bận | `lsof -i :8000` (Mac/Linux) hoặc `netstat -ano` (Windows) |
| Module thiếu | `pip install --upgrade -r requirements.txt` |
| Database error | `python database/seed.py` |
| Frontend load fail | Dùng `python -m http.server` |
| API không respond | Kiểm tra: `curl http://localhost:8000/health` |

---

**Ready to run! 🚀**

Choose your setup above and start coding! 🎓
