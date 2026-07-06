# Deploy TVU AI LMS bằng Docker

## Yêu cầu

- Docker Engine 24+ và Docker Compose v2.
- Máy tối thiểu 4 CPU, 8 GB RAM, 20 GB trống.
- Domain là tùy chọn; có thể chạy trước bằng IP.

## 1. Cấu hình bí mật

```bash
cp .env.docker.example .env.docker
nano .env.docker
```

Điền ít nhất một provider LLM:

```env
WEB_PORT=3000
GEMINI_API_KEY=your_real_key
GEMINI_MODEL=gemini-2.0-flash
```

Không commit `.env.docker` lên Git.

## 2. Build và chạy

```bash
docker compose build --pull
docker compose up -d --remove-orphans
docker compose ps
```

Lần build đầu tải PyTorch CPU và mô hình embedding nên có thể mất 10–20 phút.

Mở `http://IP_MAY_CHU:3000/app.html`.

## 3. Kiểm tra

```bash
curl http://localhost:3000/mas/health
curl http://localhost:3000/lms/health
curl http://localhost:3000/quiz-api/quiz/health
curl http://localhost:3000/quiz-api/kb/stats
```

Tất cả phải trả HTTP 200. Frontend/Nginx được public. Ba API được publish
trên `127.0.0.1:8000–8002` để debug tại máy chủ nhưng không mở trực tiếp ra
Internet. MongoDB và Redis chỉ nằm trong Docker network.

## 4. Log và vận hành

```bash
docker compose logs -f --tail=200
docker compose logs -f quiz-api
docker compose restart quiz-api
docker compose down
docker compose up -d
```

Không dùng `docker compose down -v` nếu chưa backup vì tùy chọn `-v` xóa database volumes.

## 5. Dữ liệu bền vững

- `lms_database`: SQLite LMS.
- `multiagent_data`: SQLite nội bộ MAS.
- `mongodb_data`: dữ liệu học tập MongoDB.
- `redis_data`: hàng đợi/cache Redis.
- `services/lms-api/data`: tài liệu RAG, uploads và video, được bind trực tiếp từ máy chủ.

Mỗi lần khởi động, service `rag-init` đồng bộ `knowledge_base.json` và
`sources.json` vào MongoDB trước khi MAS/Quiz API nhận request.

Backup nhanh:

```bash
docker compose stop mas-api lms-api quiz-api
tar -czf rag-data-$(date +%F).tar.gz services/lms-api/data
docker run --rm -v tvu-ai-lms_lms_database:/data -v "$PWD":/backup alpine tar -czf /backup/lms-db-$(date +%F).tar.gz -C /data .
docker run --rm -v tvu-ai-lms_multiagent_data:/data -v "$PWD":/backup alpine tar -czf /backup/mas-db-$(date +%F).tar.gz -C /data .
docker compose start lms-api mas-api quiz-api
```

MongoDB:

```bash
docker compose exec mongodb mongodump --db mas_lms_learning --archive=/tmp/mongo.archive
docker compose cp mongodb:/tmp/mongo.archive ./mongo.archive
```

## 6. Cập nhật phiên bản

```bash
git pull
docker compose build --pull
docker compose up -d --remove-orphans
docker compose ps
```

## 7. Domain và HTTPS

Trỏ bản ghi A của domain về IP máy chủ. Đặt một reverse proxy HTTPS như Caddy, Traefik hoặc Nginx trên host chuyển tiếp vào cổng `WEB_PORT`. Nếu proxy dùng cổng 80/443 thì đổi `WEB_PORT=8080` và proxy đến `127.0.0.1:8080`.

## Cấu trúc container

```text
frontend:80
  /mas/*      -> mas-api:8000
  /lms/*      -> lms-api:8001
  /quiz-api/* -> quiz-api:8002

mas-api, lms-api, quiz-api -> MongoDB + Redis + persistent volumes
```

Video trên Linux dùng `espeak-ng` giọng Việt và `imageio-ffmpeg` để xuất MP4.
