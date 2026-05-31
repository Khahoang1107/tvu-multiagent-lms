# ⚡ Quick Start (2 phút)

## 🚀 Bắt đầu ngay

### Bước 1: PowerShell (Recommended)
```powershell
cd d:\Multi-Agent\lms-web
.\setup.ps1
```

### Bước 2: Mở trình duyệt
```
http://localhost:8000/frontend/index.html
```

### Done! 🎉
- ✅ 50 students đã được tạo
- ✅ 12 content items sẵn sàng
- ✅ Orchestrator ready để generate learning paths

---

## 🧪 Test Nhanh

```bash
# Terminal mới
cd d:\Multi-Agent\lms-web
python test_e2e.py
```

---

## 📚 API Examples

**Get Stats:**
```bash
curl http://localhost:8000/stats
```

**Create Student:**
```bash
curl -X POST http://localhost:8000/students \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "STU123",
    "name": "John",
    "email": "john@uni.edu",
    "skill_mastery": {"calculus": 0.3}
  }'
```

**Generate Path:**
```bash
curl -X POST http://localhost:8000/learning-paths/STU00001
```

---

## ⚠️ If setup.ps1 not working

```powershell
# Manual setup
pip install -r requirements.txt
python database/seed.py
python backend/main.py
```

---

**💡 Mở API Docs:** http://localhost:8000/docs
