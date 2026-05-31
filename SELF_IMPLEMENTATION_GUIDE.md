# 📖 HƯỚNG DẪN TỰ LÀM - Content Agent + FastAPI

## 🎯 MỤC TIÊU
Tự tạo được Content Agent + API Gateway để:
- Embed documents vào Pinecone
- Search similar documents  
- Generate questions
- Phân tích nội dung

---

## 📋 PHASE 1: Tạo Content API Router

### Bước 1.1: Tạo file `api/routers/content_router.py`

**Làm gì:**
- Tạo folder `api/routers` (nếu chưa có)
- Tạo file `content_router.py`

**Nội dung file:**
```python
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime

router = APIRouter(prefix="/api/content", tags=["content"])

# Define request models
class EmbedDocumentRequest(BaseModel):
    document_id: str
    text: str
    document_type: str
    metadata: Optional[Dict] = None

class SearchRequest(BaseModel):
    query: str
    top_k: int = 5

# Define endpoints
@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "agent": "content",
        "timestamp": datetime.now().isoformat()
    }

@router.post("/embed-document")
async def embed_document(request: EmbedDocumentRequest):
    return {
        "status": "success",
        "document_id": request.document_id,
        "message": "Document embedded successfully"
    }

@router.post("/search")
async def search_documents(request: SearchRequest):
    return {
        "query": request.query,
        "matches": []
    }
```

**Kiểm tra:**
- File được tạo tại: `D:\Multi-Agent\tvu-multiagent-lms\api\routers\content_router.py`

---

## 📋 PHASE 2: Tạo Content Agent

### Bước 2.1: Sửa file `agents/content/agent.py`

**Làm gì:**
- Mở file hiện tại
- Xóa hết nội dung cũ
- Paste code mới

**Nội dung file:**
```python
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)

class ContentAgent:
    """Content Agent"""
    
    def __init__(self):
        self.name = "ContentAgent"
        print("✅ ContentAgent initialized")
    
    def embed_document(self, doc_id: str, text: str, metadata: Dict = None) -> Dict:
        """Embed một document"""
        print(f"📝 Embedding document: {doc_id}")
        return {
            "doc_id": doc_id,
            "status": "embedded",
            "text_length": len(text)
        }
    
    def search_similar(self, query: str, top_k: int = 5) -> List[Dict]:
        """Tìm documents tương tự"""
        print(f"🔍 Searching: {query}")
        return [
            {
                "id": "doc_1",
                "score": 0.95,
                "text": "Matching result..."
            }
        ]
    
    def generate_questions(self, content: str, num: int = 5) -> List[Dict]:
        """Generate questions"""
        print(f"❓ Generating {num} questions")
        return [
            {
                "id": f"q_{i}",
                "text": f"Question {i+1}?",
                "difficulty": "medium"
            }
            for i in range(num)
        ]
```

**Kiểm tra:**
- File được sửa tại: `D:\Multi-Agent\tvu-multiagent-lms\agents\content\agent.py`

---

## 📋 PHASE 3: Tạo Main FastAPI App

### Bước 3.1: Tạo file `main.py`

**Làm gì:**
- Tạo file `main.py` tại **root** của `tvu-multiagent-lms`
- Copy code dưới đây

**Nội dung file:**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Import router
from api.routers import content_router

# Create app
app = FastAPI(
    title="TVU Multi-Agent LMS API",
    version="1.0.0"
)

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(content_router.router)

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "TVU Multi-Agent LMS API",
        "version": "1.0.0",
        "docs": "http://localhost:8000/docs"
    }

# Health check
@app.get("/health")
async def health():
    return {"status": "OK", "timestamp": datetime.now().isoformat()}

# Startup
@app.on_event("startup")
async def startup():
    logger.info("🚀 API Server Starting...")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
```

**Kiểm tra:**
- File được tạo tại: `D:\Multi-Agent\tvu-multiagent-lms\main.py`

---

## 📋 PHASE 4: Tạo `__init__.py` files

### Bước 4.1: Tạo các `__init__.py`

Tạo các file trống sau (để Python nhận diện packages):

```
api/__init__.py                    (trống)
api/routers/__init__.py           (trống)
agents/__init__.py                 (trống)
agents/content/__init__.py         (trống)
infrastructure/__init__.py         (trống)
infrastructure/vector_store/__init__.py (trống)
```

**Làm cách nào:**
- Tạo từng file (có thể trống)
- Hoặc chạy PowerShell:
```powershell
cd D:\Multi-Agent\tvu-multiagent-lms
New-Item -Path api -Name __init__.py -ItemType File -Force
New-Item -Path api/routers -Name __init__.py -ItemType File -Force
New-Item -Path agents -Name __init__.py -ItemType File -Force
New-Item -Path agents/content -Name __init__.py -ItemType File -Force
New-Item -Path infrastructure -Name __init__.py -ItemType File -Force
New-Item -Path infrastructure/vector_store -Name __init__.py -ItemType File -Force
```

---

## 📋 PHASE 5: Test API

### Bước 5.1: Start Server

```powershell
cd D:\Multi-Agent\tvu-multiagent-lms
python main.py
```

**Output bạn sẽ thấy:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

### Bước 5.2: Test Endpoints

**Cách 1: Dùng Swagger UI (dễ nhất)**
- Mở browser: http://localhost:8000/docs
- Bạn sẽ thấy giao diện interactive
- Click "Try it out" để test endpoints

**Cách 2: Dùng PowerShell**

```powershell
# Test 1: Health check
curl http://localhost:8000/health

# Test 2: Embed document
$body = @{
    document_id = "doc_1"
    text = "Python là ngôn ngữ lập trình"
    document_type = "note"
} | ConvertTo-Json

curl -X POST http://localhost:8000/api/content/embed-document `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body

# Test 3: Search
$search = @{
    query = "Python"
    top_k = 5
} | ConvertTo-Json

curl -X POST http://localhost:8000/api/content/search `
  -Headers @{"Content-Type"="application/json"} `
  -Body $search
```

---

## ✅ CHECKLIST

- [ ] **Phase 1**: Tạo `api/routers/content_router.py`
- [ ] **Phase 2**: Sửa `agents/content/agent.py`
- [ ] **Phase 3**: Tạo `main.py`
- [ ] **Phase 4**: Tạo các `__init__.py`
- [ ] **Phase 5**: Chạy `python main.py`
- [ ] **Phase 5**: Test endpoints qua Swagger UI
- [ ] **Phase 5**: Test endpoints qua PowerShell

---

## 📁 Cấu trúc cuối cùng

```
tvu-multiagent-lms/
├── main.py                          ← FastAPI app
├── api/
│   ├── __init__.py
│   └── routers/
│       ├── __init__.py
│       └── content_router.py        ← Content API
├── agents/
│   ├── __init__.py
│   └── content/
│       ├── __init__.py
│       └── agent.py                 ← ContentAgent
├── infrastructure/
│   ├── __init__.py
│   └── vector_store/
│       ├── __init__.py
│       ├── pinecone_config.py       ← (nếu có)
│       └── vector_store_service.py  ← (nếu có)
```

---

## 🐛 Troubleshooting

**Lỗi 1**: `ModuleNotFoundError: No module named 'api'`
- **Giải pháp**: Đảm bảo có `api/__init__.py`
- Chạy: `ls api/` để verify

**Lỗi 2**: `Port 8000 already in use`
- **Giải pháp**: Thay port trong `main.py`:
```python
uvicorn.run(app, host="0.0.0.0", port=8001)  # Thay 8000 thành 8001
```

**Lỗi 3**: `ImportError: cannot import name 'content_router'`
- **Giải pháp**: Kiểm tra tên file: phải là `content_router.py` (không phải ContentRouter.py)

---

## 💡 TIPS

1. **Swagger UI** (http://localhost:8000/docs):
   - Click "Try it out"
   - Nhập data
   - Click "Execute"
   - Xem response

2. **Reload tự động**:
   - `main.py` có `reload=True`
   - Sửa file → server tự reload
   - Không cần restart

3. **Logs chi tiết**:
   - Xem logs ở terminal
   - Giúp debug dễ hơn

---

## 🎓 Học thêm

**Muốn hiểu sâu hơn?**

1. FastAPI basics: https://fastapi.tiangolo.com/tutorial/
2. Pydantic models: https://docs.pydantic.dev/
3. Uvicorn: https://www.uvicorn.org/

**Tiếp theo:**
- Integrate Pinecone (thực hiện embedding thực sự)
- Add LLM (GPT-4o) để generate questions
- Tạo các agents khác (Assessment, Recommendation, etc.)

---

## ❓ CÂU HỎI?

Nếu có vấn đề gì:
1. Kiểm tra cấu trúc folder
2. Kiểm tra `__init__.py` files
3. Xem logs ở terminal
4. Báo tôi error message

Good luck! 🚀
