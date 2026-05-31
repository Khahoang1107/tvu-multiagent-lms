# 📋 LMS Web System Deployment Checklist

## ✅ Pre-Deployment

### File Structure
```
✓ backend/
  ✓ main.py (FastAPI app)
  ✓ __init__.py

✓ database/
  ✓ models.py (SQLAlchemy ORM)
  ✓ seed.py (Data seeding)
  ✓ __init__.py

✓ frontend/
  ✓ index.html (Web dashboard)

✓ requirements.txt
✓ README.md
✓ setup.ps1
✓ test_e2e.py
✓ .env.example
```

### Dependencies Installed
- [ ] fastapi==0.104.1
- [ ] uvicorn==0.24.0
- [ ] sqlalchemy==2.0.23
- [ ] pydantic==2.5.0
- [ ] python-dotenv==1.0.0

---

## 🚀 Deployment Steps

### OPTION A: Automated Setup (Recommended)

#### Step 1: Open PowerShell
```powershell
# Navigate to LMS directory
cd d:\Multi-Agent\lms-web

# Allow script execution (one-time)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Run setup script
.\setup.ps1
```

**What this does:**
1. Installs all dependencies
2. Seeds database with 50 students + 12 content items
3. Starts FastAPI server on http://localhost:8000

---

### OPTION B: Manual Setup (For troubleshooting)

#### Step 1: Install Dependencies
```bash
cd d:\Multi-Agent\lms-web
pip install -r requirements.txt
```

**Expected output:**
```
Successfully installed fastapi-0.104.1 uvicorn-0.24.0 sqlalchemy-2.0.23 ...
```

#### Step 2: Seed Database
```bash
python database/seed.py
```

**Expected output:**
```
════════════════════════════════════════════════════════
🌱 SEEDING LMS DATABASE
════════════════════════════════════════════════════════

📚 Seeding 50 students...
✅ Students seeded successfully
📖 Seeding content items...
✅ Content items seeded successfully

✅ Database seeding completed!
📊 Database: sqlite:///d:/Multi-Agent/lms-web/database/lms.db
```

#### Step 3: Start Backend Server
```bash
python backend/main.py
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

#### Step 4: Verify Health
Open new terminal:
```bash
curl http://localhost:8000/health
```

**Expected response:**
```json
{"status":"ok"}
```

#### Step 5: Open Frontend
- **Option 1**: Open browser at `http://localhost:8000/frontend/index.html`
- **Option 2**: Use VS Code Live Server on `frontend/index.html`

---

## 🧪 Testing

### Test 1: Health Check
```bash
curl http://localhost:8000/health
```

### Test 2: Get Statistics
```bash
curl http://localhost:8000/stats | jq
```

### Test 3: List Students
```bash
curl http://localhost:8000/students?limit=5 | jq
```

### Test 4: Create Student
```bash
curl -X POST http://localhost:8000/students \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "TEST9999",
    "name": "Test User",
    "email": "test@university.edu",
    "skill_mastery": {"calculus": 0.2, "algebra": 0.8}
  }' | jq
```

### Test 5: Generate Learning Path
```bash
curl -X POST http://localhost:8000/learning-paths/STU00001 | jq
```

### Test 6: Run Full E2E Test
```bash
python test_e2e.py
```

**Expected output:**
```
======================================================================
🧪 LMS + ORCHESTRATOR END-TO-END TEST
======================================================================

1️⃣  Testing API Health...
   ✅ API is healthy

2️⃣  Getting System Statistics...
   📊 Total Students: 50
   📚 Total Content Items: 12
   📍 Total Learning Paths: 0
   ...
```

---

## 🐛 Troubleshooting

### Issue: "Port 8000 already in use"

**Solution 1: Kill existing process**
```powershell
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Solution 2: Use different port**
```bash
python backend/main.py --port 8001
```

### Issue: "ModuleNotFoundError: No module named 'fastapi'"

**Solution:**
```bash
pip install -r requirements.txt
```

### Issue: "Database locked"

**Solution:**
```bash
# Delete old database
rm database/lms.db

# Reseed
python database/seed.py
```

### Issue: "Frontend can't connect to API"

**Check 1: Is backend running?**
```bash
curl http://localhost:8000/health
```

**Check 2: Browser console (F12)**
- Look for CORS errors
- Check Network tab for failed requests

**Check 3: Check API_BASE in index.html**
- Should be: `const API_BASE = "http://localhost:8000";`

### Issue: "CORS error"

**Solution:** Backend already has CORS enabled, but check:
1. Backend is running on correct port (8000)
2. Frontend is accessing correct API URL
3. Check browser console for exact error

---

## 📊 Performance Expectations

After deployment:

| Metric | Value |
|--------|-------|
| Health Check | <10ms |
| List Students | <50ms |
| Get Stats | <20ms |
| Create Student | <100ms |
| Generate Learning Path | ~2s |
| Database Seeding | ~5s |

---

## 🎯 Next Steps After Deployment

### 1. Explore API Docs
```
http://localhost:8000/docs
```

### 2. Test Dashboard Features
- [ ] Add a new student
- [ ] View all students
- [ ] Generate learning path
- [ ] Check statistics

### 3. Scale Testing
```bash
# Create script to generate 100+ students
python test_e2e.py
```

### 4. Integration with Real Agents
- Replace mock responses in orchestrator
- Connect to actual Content Agent
- Connect to actual Recommendation Agent

### 5. Production Deployment
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 backend.main:app
```

---

## ✅ Deployment Complete!

When you see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

Your LMS is ready! 🎉

---

## 📞 Support

If you encounter issues:

1. Check `README.md` for API documentation
2. Review logs in terminal output
3. Check browser console (F12)
4. Check database with: `sqlite3 database/lms.db`

---

**Last Updated**: 2026
**Status**: ✅ Ready for deployment
