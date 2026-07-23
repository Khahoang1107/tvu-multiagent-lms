# Xây dựng hệ thống Multiagent hỗ trợ cá nhân hóa lộ trình học tập cho sinh viên trên nền tảng LMS tại Đại học Trà Vinh

**Thông tin sinh viên:**
- **Họ và tên:** Phạm Hoàng Kha
- **MSSV:** 110122008
- **Lớp:** DA22TTA
- **Tên rút gọn đồ án:** TVU_Multi-Agent

## 1. Mục tiêu
Đồ án tập trung xây dựng một hệ thống Multi-agent (đa tác tử) ứng dụng Trí tuệ nhân tạo nhằm hỗ trợ và cá nhân hóa lộ trình học tập cho sinh viên trên hệ thống quản lý học tập (LMS). Hệ thống giúp sinh viên:
- Nhận được các gợi ý tài nguyên học tập (tài liệu, bài tập) phù hợp với năng lực và tiến độ cá nhân.
- Tự động điều chỉnh lộ trình học theo kết quả đánh giá.
- Nâng cao hiệu quả tự học và trải nghiệm trên nền tảng e-learning của Đại học Trà Vinh.

## 2. Kiến trúc
Hệ thống được thiết kế theo mô hình phân tán, kết hợp giữa Web Application truyền thống và hệ thống Multi-Agent System (MAS):
- **Frontend (Web Client):** Giao diện người dùng tương tác, hiển thị lộ trình học tập và tài liệu gợi ý (HTML/JS/CSS hoặc framework).
- **Backend API & Services:** Đóng vai trò cầu nối, xử lý logic nghiệp vụ và lưu trữ dữ liệu người dùng/khóa học.
- **Multi-Agent Core (AI):** Tập hợp các tác tử thông minh (Agents) đảm nhận các nhiệm vụ chuyên biệt: phân tích hành vi học tập, đánh giá năng lực, lên kế hoạch và tìm kiếm tài nguyên. Các tác tử giao tiếp với nhau để đưa ra kết quả gợi ý tối ưu nhất.
- **Cơ sở dữ liệu (Database):** Lưu trữ lịch sử học tập, logs hệ thống, tài liệu khóa học.
- **Docker:** Hệ thống được container hóa để dễ dàng triển khai (Deploy).

## 3. Các phần mềm cần thiết để triển khai (Prerequisites)
Để chạy được hệ thống dưới local hoặc server, yêu cầu cài đặt sẵn:
- **Python 3.9+** (để chạy các tác tử AI và Backend)
- **Node.js & npm** (để quản lý package frontend nếu cần)
- **Docker & Docker Compose** (để triển khai dễ dàng thông qua container)
- **Git** (để clone và quản lý version code)

## 4. Cách thức chạy chương trình
### Bước 1: Khởi tạo môi trường Python
```bash
# Di chuyển vào thư mục src
cd src

# Khởi tạo môi trường ảo và kích hoạt (trên Windows)
python -m venv .venv-multiagent
.venv-multiagent\Scripts\activate

# Cài đặt các thư viện cần thiết cho hệ thống Agent
pip install -r deploy/requirements-mas.txt
```

### Bước 2: Khởi chạy Database và các Services qua Docker
Hệ thống sử dụng Docker Compose để cấu hình sẵn môi trường CSDL và dịch vụ.
```bash
# Di chuyển tới thư mục chứa file docker-compose (nếu chạy qua docker)
cd src/services/multiagent/docker
docker-compose up -d
```

### Bước 3: Khởi chạy Ứng dụng & Frontend
```bash
# Mở một terminal mới (Nhớ activate lại venv)
cd src/web
# Lệnh chạy server Backend/Frontend (tùy thuộc vào thiết lập cụ thể, ví dụ: python app.py hoặc npm start)

# Mở một terminal khác để chạy Multi-Agent Backend:
cd src/services/multiagent
# Chạy script khởi động agent
```

## 5. Cấu trúc thư mục
- `docs/`: Chứa các tài liệu đồ án (File báo cáo .docx/.pdf, Slide .pptx, Poster .pdf, Hướng dẫn sử dụng).
- `src/`: Chứa mã nguồn hệ thống, cơ sở dữ liệu, hình ảnh, video demo, cấu hình Docker và các thành phần khác.
