# 🚀 Hướng dẫn chạy TVU MAS-LMS

## ✅ Kiểm tra nhanh

Chạy lệnh này để kiểm tra trước khi bắt đầu:

```powershell
python --version   # cần Python 3.10+
```

---

## Bước 1 – Chạy MAS API (Port 8000)

Mở **Terminal 1**, chạy:

```powershell
cd d:\Multi-Agent\tvu-multiagent-lms
uvicorn api.main:app --reload --port 8000 --host 0.0.0.0
```

✅ Thành công khi thấy:
```
INFO: Uvicorn running on http://0.0.0.0:8000
INFO: Application startup complete.
```

📖 Swagger API Docs: http://localhost:8000/docs

---

## Bước 2 – Chạy LMS Backend (Port 8001)

Mở **Terminal 2**, chạy:

```powershell
cd d:\Multi-Agent\lms-web\backend
uvicorn main:app --reload --port 8001 --host 0.0.0.0
```

✅ Thành công khi thấy:
```
INFO: Uvicorn running on http://0.0.0.0:8001
INFO: Application startup complete.
```

---

## Bước 3 – Mở giao diện Frontend

Mở file bằng trình duyệt (Chrome/Edge):

```
d:\Multi-Agent\lms-web\frontend\index.html
```

Hoặc nhấp đúp vào file `index.html`.

---

## 🗂️ Tổng quan các chức năng

| Tab | Chức năng | Agent |
|-----|-----------|-------|
| **Dashboard** | Tổng quan hệ thống, trạng thái agents | — |
| **Sinh viên** | Quản lý SV, xem BKT mastery, nguy cơ | StudentModel Agent |
| **Quiz AI** | Tạo quiz thích ứng từ Gemini AI | Recommendation Agent |
| **Lộ trình** | Tạo lộ trình học tập cá nhân hóa | Planning Agent |
| **Nội dung** | Quản lý kho nội dung | — |
| **Monitoring** | Cảnh báo sinh viên nguy cơ cao | Monitoring Agent |
| **Đánh giá** | Precision, Recall, NDCG@5 | Evaluation |
| **Giáo viên** | Upload tài liệu, nguồn web, tìm KB | — |

---

## ⚙️ Biến môi trường (nếu cần)

Tạo file `.env` trong `tvu-multiagent-lms/`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX=tvu-lms
```

---

## 🔌 API Endpoints chính

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `localhost:8000/api/students/{id}/state` | BKT mastery |
| GET | `localhost:8000/api/students/{id}/plan` | Lộ trình học tập |
| GET | `localhost:8000/api/monitoring/dashboard` | Dashboard monitoring |
| POST | `localhost:8000/api/monitoring/check` | Chạy kiểm tra monitoring |
| GET | `localhost:8000/api/evaluation/metrics` | Precision/Recall/NDCG |
| POST | `localhost:8000/api/evaluation/run` | Chạy đánh giá toàn diện |
| POST | `localhost:8001/quiz/generate` | Tạo quiz AI |
| POST | `localhost:8001/documents/upload` | Upload tài liệu |
