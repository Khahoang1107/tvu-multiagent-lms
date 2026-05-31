# Hệ Thống Multi-Agent Hỗ Trợ Cá Nhân Hóa Lộ Trình Học Tập Trên LMS – Đại Học Trà Vinh

> **Cấp độ**: Đề tài nghiên cứu khoa học cấp Giáo sư / Cấp Trường – Dự án thực tế
> **Phạm vi**: Tích hợp thực tế với hệ thống LMS của Đại học Trà Vinh
> **Thời gian dự kiến**: 24–36 tháng
> **Ngôn ngữ nghiên cứu**: Tiếng Việt + Tiếng Anh (công bố quốc tế)

---

## 1. Tổng Quan Dự Án

### 1.1 Bối Cảnh & Vấn Đề

Hệ thống LMS (Learning Management System) tại các trường đại học Việt Nam hiện nay (Moodle, Canvas, hoặc hệ thống nội bộ) **cung cấp nội dung đồng nhất cho tất cả sinh viên** mà không tính đến:

- Trình độ đầu vào khác nhau của mỗi sinh viên
- Tốc độ học tập và phong cách học khác nhau (visual, auditory, reading/writing, kinesthetic)
- Kết quả học tập lịch sử (điểm số, tiến độ, tỷ lệ hoàn thành)
- Mục tiêu nghề nghiệp cá nhân

**Giải pháp đề xuất**: Xây dựng hệ thống Multi-Agent AI tích hợp với LMS, tự động phân tích dữ liệu học tập và **cá nhân hóa lộ trình học tập** cho từng sinh viên.

### 1.2 Tính Mới & Đóng Góp Khoa Học

| Tiêu chí | Mô tả |
|---|---|
| **Tính mới về kỹ thuật** | Kiến trúc Multi-Agent phân tán cho bài toán adaptive learning |
| **Tính mới về ứng dụng** | Triển khai thực tế tại LMS Đại học Trà Vinh |
| **Đóng góp lý thuyết** | Đề xuất mô hình học sinh viên (Student Model) cho bối cảnh Việt Nam |
| **Đóng góp thực tiễn** | Hệ thống hoạt động, đo lường được kết quả học tập sinh viên |

---

## 2. Kiến Trúc Hệ Thống Multi-Agent

### 2.1 Tổng Quan Kiến Trúc

```
┌─────────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR AGENT                        │
│              (Điều phối toàn bộ hệ thống)                    │
└────────┬──────────┬──────────┬──────────┬───────────────────┘
         │          │          │          │
    ┌────▼───┐ ┌────▼───┐ ┌───▼────┐ ┌───▼────┐
    │Student │ │Content │ │Assess- │ │Recom-  │
    │Model   │ │Agent   │ │ment    │ │mendation│
    │Agent   │ │        │ │Agent   │ │Agent   │
    └────┬───┘ └────┬───┘ └───┬────┘ └───┬────┘
         │          │          │          │
    ┌────▼──────────▼──────────▼──────────▼────┐
    │              LMS API Layer                │
    │   (Moodle REST API / GraphQL Gateway)     │
    └───────────────────┬───────────────────────┘
                        │
    ┌───────────────────▼───────────────────────┐
    │              LMS DATABASE                 │
    │    (Dữ liệu sinh viên, khóa học, log)     │
    └───────────────────────────────────────────┘
```

### 2.2 Mô Tả Các Agent

| Agent | Vai Trò | Công Nghệ |
|---|---|---|
| **Orchestrator Agent** | Điều phối, ra quyết định tổng thể | LangGraph / AutoGen |
| **Student Model Agent** | Xây dựng hồ sơ học tập của từng SV | ML + Knowledge Graph |
| **Content Agent** | Phân tích đa phương thức: text, video, slide, behavior | NLP + Whisper + CLIP |
| **Assessment Agent** | Đánh giá kiến thức, phát hiện điểm yếu | IRT, Bayesian Knowledge Tracing |
| **Recommendation Agent** | Đề xuất lộ trình, tài nguyên phù hợp | Collaborative Filtering + RL |
| **Monitoring Agent** | Theo dõi tiến trình, cảnh báo sớm | Anomaly Detection |
| **🆕 Critic Agent** | Tự đánh giá độ tin cậy của lộ trình; Self-Reflection Loop | Constitutional AI + LLM (GPT-4o) |
| **🆕 Digital Twin Agent** | Bản sao số sinh viên; chạy what-if simulation | Monte Carlo + LSTM Dropout Predictor |
| **🆕 Multimodal Agent** | Xử lý video bài giảng, slide PDF, behavior signals | Whisper + CLIP + JS SDK |

---

## 3. Lộ Trình Thực Hiện – 6 Giai Đoạn

---

### GIAI ĐOẠN 1: Nghiên Cứu Nền Tảng & Đề Xuất (Tháng 1–3)

**Mục tiêu**: Xây dựng nền tảng lý thuyết, phân tích hiện trạng, xác định rõ yêu cầu thực tế.

**T1.1 – Tổng quan tài liệu (Literature Review)**
- [ ] Review 50+ bài báo về Multi-Agent Systems trong giáo dục (2019–2025)
- [ ] Review các mô hình Adaptive Learning: ITS, ALEKS, Knewton, Carnegie Learning
- [ ] Review kỹ thuật: LangChain, AutoGen, LangGraph, CrewAI
- [ ] Viết survey paper "Multi-Agent Systems for Personalized Learning: A Systematic Review"
- **Deliverable**: Báo cáo tổng quan tài liệu 30+ trang + bản đồ nghiên cứu

**T1.2 – Phân tích hiện trạng LMS Đại học Trà Vinh**
- [ ] Khảo sát & phỏng vấn: Ban Giám hiệu, Phòng Đào tạo, Giảng viên (n=30), Sinh viên (n=200)
- [ ] Phân tích hệ thống LMS đang dùng (Moodle/Canvas): API, cấu trúc DB, logs
- [ ] Xác định dữ liệu có sẵn: điểm số, log hoạt động, tài nguyên học tập
- [ ] Xác định khoảng cách (gap analysis): Cần gì, thiếu gì
- **Deliverable**: Báo cáo phân tích hiện trạng + Use Case Diagram

**T1.3 – Xác định yêu cầu hệ thống (Requirements Engineering)**
- [ ] Functional Requirements: 20+ chức năng cụ thể
- [ ] Non-Functional Requirements: hiệu năng, bảo mật, khả năng mở rộng
- [ ] Đạo đức AI trong giáo dục: privacy, fairness, transparency
- [ ] Xây dựng User Stories và Acceptance Criteria
- **Deliverable**: Tài liệu SRS (System Requirements Specification)

**T1.4 – Viết và nộp đề cương nghiên cứu**
- [ ] Đề cương nghiên cứu đầy đủ (Research Proposal)
- [ ] Xin tài trợ: Nafosted, Quỹ KH&CN cấp Trường, đề án 89
- [ ] Thành lập nhóm nghiên cứu (3–5 thành viên)
- **Deliverable**: Research Proposal được duyệt

---

### GIAI ĐOẠN 2: Thiết Kế Hệ Thống (Tháng 4–6)

**Mục tiêu**: Thiết kế chi tiết kiến trúc toàn hệ thống trước khi lập trình.

**T2.1 – Thiết kế Student Model (Mô hình hóa người học)**
- [ ] Định nghĩa ontology kiến thức (Knowledge Ontology) cho từng môn học
- [ ] Thiết kế Knowledge State Vector cho mỗi sinh viên
- [ ] Chọn thuật toán: Bayesian Knowledge Tracing (BKT) hoặc Deep Knowledge Tracing (DKT)
- [ ] Thiết kế Learning Style Detection (VARK model adaptation)
- **Deliverable**: Student Model Specification Document

**T2.2 – Thiết kế kiến trúc Multi-Agent**
- [ ] Thiết kế Agent Communication Protocol (ACL/FIPA-ACL)
- [ ] Thiết kế Orchestration Logic (workflow điều phối giữa các agent)
- [ ] Thiết kế cơ chế Memory: short-term (Redis) + long-term (Vector DB – Chroma/Pinecone)
- [ ] Vẽ sequence diagrams cho 10+ kịch bản chính
- **Deliverable**: System Architecture Document (SAD)

**T2.3 – Thiết kế tích hợp LMS**
- [ ] Thiết kế LMS API Adapter Layer (REST API Wrapper)
- [ ] Thiết kế Data Pipeline (ETL: Extract từ LMS → Transform → Load vào AI system)
- [ ] Thiết kế schema database bổ sung (AI metadata, learning paths)
- [ ] Thiết kế Dashboard cho giảng viên và sinh viên
- **Deliverable**: Integration Design Document + ERD + API Spec (OpenAPI 3.0)

**T2.4 – Thiết kế thí nghiệm đánh giá (Evaluation Design)**
- [ ] Thiết kế A/B Testing: nhóm có hệ thống vs. nhóm không có
- [ ] Xác định metrics đánh giá: learning gain, engagement, completion rate
- [ ] Thiết kế bảng khảo sát (pre/post-test, satisfaction survey)
- [ ] Xin phê duyệt đạo đức nghiên cứu (IRB/Ethics Committee)
- **Deliverable**: Evaluation Protocol Document

---

### GIAI ĐOẠN 3: Phát Triển Core System (Tháng 7–12)

**Mục tiêu**: Xây dựng và tích hợp toàn bộ các thành phần cốt lõi.

**T3.1 – Xây dựng Infrastructure & DevOps**
- [ ] Thiết lập môi trường: Docker + Docker Compose
- [ ] CI/CD pipeline: GitHub Actions
- [ ] Database: PostgreSQL + Chroma/Weaviate (vector) + Redis (cache)
- [ ] Monitoring: Prometheus + Grafana
- [ ] Logging: ELK Stack
- **Tech Stack**: Python 3.11+, FastAPI, PostgreSQL, Redis, Docker

**T3.2 – Phát triển Student Model Agent**
- [ ] Implement Bayesian Knowledge Tracing (pyBKT)
- [ ] Implement Deep Knowledge Tracing (PyTorch/TensorFlow)
- [ ] Xây dựng Feature Engineering Pipeline (từ LMS logs)
- [ ] Implement Learning Style Classifier (ML model)
- **Deliverable**: Microservice hoạt động với API

**T3.3 – Phát triển Content Agent**
- [ ] Crawl & index toàn bộ tài nguyên học tập trên LMS
- [ ] Implement NLP pipeline: PhoBERT để phân tích nội dung tiếng Việt
- [ ] Tag tài nguyên: difficulty level, learning objectives, prerequisites
- [ ] Tích hợp Vector Database để semantic search
- [ ] RAG (Retrieval-Augmented Generation) cho giải thích nội dung
- **Deliverable**: Content Knowledge Base + Search API

**T3.4 – Phát triển Assessment Agent**
- [ ] Implement Item Response Theory (IRT) để đánh giá câu hỏi
- [ ] Auto-generate adaptive quiz questions
- [ ] Phát hiện điểm yếu kiến thức (misconception detection)
- [ ] Cảnh báo sớm nguy cơ thất bại (early dropout prediction)
- **Deliverable**: Assessment Microservice

**T3.5 – Phát triển Recommendation Agent**
- [ ] Implement Collaborative Filtering (user-based + item-based)
- [ ] Implement Content-Based Filtering
- [ ] Implement Reinforcement Learning cho tối ưu lộ trình (Deep Q-Network)
- [ ] Hybrid Recommendation System
- [ ] Explainability: giải thích tại sao đề xuất nội dung này
- **Deliverable**: Recommendation Microservice + Explanation Module

**T3.6 – Phát triển Orchestrator Agent**
- [ ] Implement bằng LangGraph hoặc AutoGen
- [ ] Workflow management: định nghĩa khi nào gọi agent nào
- [ ] Conflict resolution giữa các agents
- [ ] Human-in-the-loop: giảng viên có thể override quyết định AI
- **Deliverable**: Orchestration Service

**T3.6b – 🆕 Phát triển Critic Agent (Meta-Cognition)**
- [ ] Implement `CriticAgent` với 5 tiêu chí sư phạm (Overload, Redundancy, Bloom's, Prerequisite, Diversity)
- [ ] Thiết kế Self-Reflection Loop: Recommendation → Critic → Refine (tối đa 3 vòng)
- [ ] Implement Confidence Score (0–1) cho mỗi lộ trình đề xuất
- [ ] Tích hợp Constitutional AI approach (Generate → Critique → Revise)
- [ ] Reflection logs lưu trữ để dùng trong paper analysis
- **Deliverable**: `CriticAgent` Microservice + Confidence Score API

**T3.9 – 🆕 Phát triển Digital Twin Agent**
- [ ] Xây dựng `StudentDigitalTwin` data class với đầy đủ 5 components (KnowledgeState, LearningVelocity, EngagementModel, ForgettingRate, CognitiveFatigue)
- [ ] Implement Monte Carlo Simulation Engine (1000 runs, multithreaded)
- [ ] Implement Ebbinghaus Forgetting Curve integration
- [ ] Counterfactual Analysis API: so sánh P(pass | path_A) vs P(pass | path_B)
- [ ] WeeklyDropoutPredictor (LSTM + Attention, AUC ≥ 0.82)
- **Deliverable**: `DigitalTwinAgent` + Simulation API

**T3.10 – 🆕 Phát triển Multimodal Content Agent**
- [ ] Video Processing Pipeline: Whisper large-v3 → transcript → semantic chunking (3-10 phút/atom)
- [ ] Slide PDF Intelligence: PyMuPDF + CLIP ViT-B/32 → visual embedding + OCR fallback
- [ ] Knowledge Atom import vào Neo4j KG (type: video_chunk | slide)
- [ ] Browser Behavior Tracker JS SDK: dwell time, scroll speed, video interactions
- [ ] VARK Learning Style Classifier từ behavior signals (accuracy ≥ 72%)
- [ ] Content Difficulty Heatmap cho giảng viên
- **Deliverable**: Multimodal Content Pipeline + Behavior SDK

**T3.11 – 🆕 Human-in-the-Loop (Teacher Control Center)**
- [ ] Teacher Control Center UI: pending reviews, 1-click override, batch override
- [ ] Override Manager Backend: log preference pairs, trigger RLHF training
- [ ] RLHF-lite với DPO (Direct Preference Optimization): fine-tune mỗi 7 ngày với ≥ 10 overrides
- [ ] Explanation to Teacher: SHAP + NLG giải thích lý do AI đề xuất
- **Deliverable**: Teacher Control Center + RLHF-lite Training Pipeline

**T3.12 – 🆕 Ethical AI Framework**
- [ ] Federated Learning với Flower framework: FL Server + FL Client mỗi khoa/đơn vị
- [ ] Differential Privacy: Gaussian noise (ε ≤ 1.0 DP budget) trên gradient aggregation
- [ ] Conversational XAI: SHAP → LLM → câu giải thích tiếng Việt tự nhiên
- [ ] Student Privacy Dashboard: xem/chỉnh/xóa dữ liệu AI, audit log
- [ ] Fairness Audit: `fairlearn` kiểm tra DPD < 0.10 cho mọi sensitive groups
- **Deliverable**: Privacy-Preserving AI Layer + XAI Conversational API + Privacy Dashboard

**T3.7 – Tích hợp LMS (Moodle)**
- [ ] Phát triển Moodle Plugin (PHP) hoặc External API Adapter
- [ ] Webhook để nhận events từ LMS theo real-time
- [ ] Đảm bảo data privacy (mã hóa, anonymization)
- [ ] SSO (Single Sign-On) tích hợp với hệ thống xác thực của trường
- **Deliverable**: LMS Integration Module + Plugin

---

### GIAI ĐOẠN 4: Pilot Testing & Nghiên Cứu Thực Nghiệm (Tháng 13–18)

**Mục tiêu**: Thử nghiệm thực tế, thu thập dữ liệu, cải tiến hệ thống.

**T4.1 – Pilot Phase 1 (Nhỏ, kiểm soát)**
- [ ] Chọn 1 môn học thí điểm (VD: Lập trình cơ bản)
- [ ] Chọn 2 lớp: 1 lớp dùng hệ thống (n=40), 1 lớp đối chứng (n=40)
- [ ] Triển khai trong 1 học kỳ (15 tuần)
- [ ] Thu thập log: interaction logs, learning paths generated, time-on-task
- [ ] Thu thập: pre-test, post-test, mid-term, final exam scores
- **Deliverable**: Pilot Report Phase 1

**T4.2 – Phân tích & cải thiện**
- [ ] Phân tích dữ liệu thống kê (SPSS/R/Python)
- [ ] So sánh learning gain giữa 2 nhóm (t-test, ANCOVA)
- [ ] Phỏng vấn sinh viên và giảng viên sau pilot
- [ ] Identify bugs, UX issues, performance bottlenecks
- [ ] Iterate: improve agents dựa trên feedback
- **Deliverable**: Analysis Report + Improved System v2.0

**T4.3 – Pilot Phase 2 (Mở rộng)**
- [ ] Mở rộng: 5 môn học, 500+ sinh viên
- [ ] Thêm các tính năng nâng cao: chatbot hỗ trợ, gamification
- [ ] Load testing & performance optimization
- [ ] Security audit
- **Deliverable**: System v2.0 Production-ready

**T4.4 – Thu thập dữ liệu nghiên cứu chính thức**
- [ ] Full experiment: 1000+ sinh viên, 1 học kỳ
- [ ] Metrics đầy đủ: academic performance, engagement, satisfaction
- [ ] Phân tích sâu: subgroup analysis (theo ngành, năm học, GPA)
- **Deliverable**: Research Dataset (anonymized)

---

### GIAI ĐOẠN 5: Phân Tích Kết Quả & Công Bố Khoa Học (Tháng 19–24)

**Mục tiêu**: Phân tích toàn diện, viết báo cáo, công bố quốc tế.

**T5.1 – Phân tích dữ liệu toàn diện**
- [ ] Statistical analysis: descriptive + inferential statistics
- [ ] Machine learning analysis: model performance evaluation
- [ ] Qualitative analysis: nội dung phỏng vấn, focus groups
- [ ] Visualization: biểu đồ, heat maps, learning path visualization
- **Deliverable**: Research Analysis Report (50+ trang)

**T5.2 – Công bố khoa học quốc tế (TARGET)**
- [ ] **Paper 1** (Q1 Journal): "A Multi-Agent System for Personalized Learning Path Recommendation in Vietnamese Higher Education" → Target: *Computers & Education*, *Educational Technology & Society*
- [ ] **Paper 2** (Q2 Journal): "Bayesian Knowledge Tracing with Deep Learning for Student Modeling in LMS Environments"
- [ ] **Paper 3** (Q2 Journal): "Knowledge Graph-Enhanced Hybrid Recommender System for Adaptive Learning Path Generation"
- [ ] **Paper 4** (Q2 Journal): "SHAP-Based Explainability in AI-Driven Learning Path Recommendation" → *Interactive Learning Environments*
- [ ] **Paper 5** (Q1 Journal): "Autonomous Self-Reflection in Multi-Agent Tutoring Systems: A Constitutional AI Approach" + "Student Digital Twin for Counterfactual Learning Simulation" → Target: *IEEE Transactions on Learning Technologies*
- [ ] **Paper 6** (Q1 Journal): "Multimodal Learning Path Recommendation: Integrating Video Transcription, Visual Embeddings, and Behavioral Signals" → Target: *Computers & Education*
- [ ] **Paper 7** (Q1 Journal): "Privacy-Preserving Adaptive Learning with Federated Learning, Differential Privacy, and Conversational XAI" → Target: *IEEE Transactions on Learning Technologies*
- [ ] **Conference Papers**: AIED 2025/2026, EDM 2025/2026, LAK 2026 (top conferences)
- [ ] **Tiếng Việt**: Tạp chí Khoa học Giáo dục Việt Nam (điểm Hội đồng GS)
- **Deliverable**: 7 bài báo ISI/Scopus (3 Q1 + 4 Q2) published/accepted

**T5.3 – Viết báo cáo tổng kết đề tài**
- [ ] Báo cáo tổng kết đề tài NCKH cấp Trường/Bộ (theo mẫu)
- [ ] Tài liệu kỹ thuật hệ thống (System Documentation)
- [ ] Hướng dẫn sử dụng (User Manual) cho giảng viên + sinh viên
- [ ] Hướng dẫn triển khai cho đơn vị khác (Deployment Guide)
- **Deliverable**: Full Research Report + Technical Documentation

**T5.4 – Sở hữu trí tuệ**
- [ ] Đăng ký bản quyền phần mềm (Cục Bản quyền tác giả)
- [ ] Xem xét đăng ký sáng chế (nếu có thuật toán mới)
- [ ] Đề xuất chuyển giao công nghệ
- **Deliverable**: Copyright Certificate

---

### GIAI ĐOẠN 6: Triển Khai Chính Thức & Mở Rộng (Tháng 25–36)

**Mục tiêu**: Đưa vào sản xuất chính thức, kế hoạch mở rộng.

**T6.1 – Triển khai Production**
- [ ] Deploy trên server của trường (hoặc cloud: AWS/Azure Education)
- [ ] Monitoring 24/7 + SLA cam kết
- [ ] Training giảng viên (workshop 2 ngày)
- [ ] Helpdesk & support system
- **Deliverable**: Production System Live

**T6.2 – Đánh giá dài hạn**
- [ ] Theo dõi kết quả 2 học kỳ liên tiếp
- [ ] Longitudinal study: sinh viên từ Năm 1 đến Năm 4
- [ ] Phân tích ROI (Return on Investment) cho nhà trường
- **Deliverable**: Longitudinal Study Report

**T6.3 – Mở rộng & Phát triển tiếp**
- [ ] Mở rộng sang các trường ĐH khác trong khu vực ĐBSCL
- [ ] Tích hợp thêm: AR/VR learning content, Mobile app (iOS/Android)
- [ ] Xin tài trợ Nafosted tiếp theo hoặc dự án cấp Bộ
- **Deliverable**: Expansion Plan + New Funding Proposal

---

## 4. Stack Công Nghệ Chi Tiết

### Backend & AI

| Thành phần | Công nghệ | Lý do chọn |
|---|---|---|
| **Ngôn ngữ chính** | Python 3.11+ | Hệ sinh thái ML/AI phong phú |
| **API Framework** | FastAPI | Hiệu năng cao, OpenAPI tự động |
| **Multi-Agent Framework** | LangGraph + AutoGen | Mạnh nhất hiện tại cho agentic AI |
| **LLM** | GPT-4o / Gemini Pro / LLaMA 3 (local) | Linh hoạt, hỗ trợ tiếng Việt |
| **NLP tiếng Việt** | PhoBERT, ViT5, VinAI models | Tối ưu cho tiếng Việt |
| **Knowledge Tracing** | pyBKT, DKT (PyTorch) | State-of-the-art |
| **Recommendation** | Surprise, LightFM, Stable-Baselines3 | Đa dạng thuật toán |
| **Vector DB** | Chroma / Weaviate | Open-source, tự host được |
| **Cache** | Redis | Tốc độ cao |
| **Message Queue** | Celery + RabbitMQ | Xử lý bất đồng bộ |
| **🆕 Video Transcription** | OpenAI Whisper large-v3 | Zero-shot tiếng Việt, WER ≤ 15% |
| **🆕 Multimodal Embedding** | OpenAI CLIP ViT-B/32 | Image + Text unified embedding space |
| **🆕 PDF/Slide Processing** | PyMuPDF + pytesseract | OCR + visual extraction |
| **🆕 Behavior Tracking** | Custom JS SDK (IntersectionObserver API) | Dwell time, scroll, video interaction |
| **🆕 Self-Reflection LLM** | GPT-4o / VinaLLM (Constitutional AI) | Critique + Reflect bằng tiếng Việt |
| **🆕 Digital Twin Sim** | NumPy Monte Carlo (multithreaded) | 1000 runs < 5 giây |
| **🆕 HITL Fine-tuning** | DPO – Direct Preference Optimization | Không cần PPO, từ teacher overrides |
| **🆕 Federated Learning** | Flower (flwr) framework | Privacy-preserving distributed training |
| **🆕 Differential Privacy** | dp_accounting (Google) | ε-DP budget tracking |
| **🆕 XAI Conversational** | SHAP + LangChain + GPT-4o | Giải thích tự nhiên bằng tiếng Việt |
| **🆕 Fairness Auditing** | fairlearn library | Demographic Parity Difference analysis |

### Database

| Loại | Công nghệ | Dùng cho |
|---|---|---|
| **Relational** | PostgreSQL | User data, courses, grades |
| **Vector** | Chroma/Weaviate | Embedding tài nguyên học tập |
| **Cache/Session** | Redis | Real-time state, sessions |
| **Time-series** | InfluxDB | Learning activity logs |

### Frontend & LMS

| Thành phần | Công nghệ |
|---|---|
| **Dashboard** | React.js + TypeScript + Recharts |
| **LMS Integration** | Moodle REST API v4 + Webhooks |
| **Auth** | OAuth 2.0 / SAML SSO |
| **Deployment** | Docker + Nginx + Kubernetes |

---

## 5. Metrics Đánh Giá Thành Công

### 5.1 Metrics Học Tập (Primary Outcomes)

| Metric | Đo lường | Target |
|---|---|---|
| **Learning Gain** | (Post-test – Pre-test) / (Max – Pre-test) | +20% so với nhóm ĐC |
| **Course Completion Rate** | % SV hoàn thành khóa học | >= 85% |
| **Average Grade** | Điểm trung bình cuối kỳ | Cao hơn >= 0.5 điểm |
| **Time-to-Mastery** | Thời gian đạt ngưỡng thành thạo | Giảm 15% |

### 5.2 Metrics Hệ Thống (Technical Outcomes)

| Metric | Target |
|---|---|
| **Recommendation Accuracy** | NDCG@10 >= 0.75 |
| **Knowledge Tracing AUC** | >= 0.80 |
| **API Response Time** | < 500ms (P95) |
| **System Uptime** | >= 99.5% |
| **User Satisfaction** | >= 4.0/5.0 (SUS Score >= 70) |

### 5.3 Metrics Nghiên Cứu (Academic Outcomes)

| Metric | Target |
|---|---|
| **Số bài báo ISI/Scopus** | >= 3 bài (Q1/Q2) |
| **Citation tiềm năng** | Được chấp nhận tại AIED/EDM |
| **Đăng ký bản quyền** | >= 1 bản quyền phần mềm |
| **Đào tạo NCS/Thạc sĩ** | >= 1 NCS, >= 2 Thạc sĩ |

---

## 6. Nguồn Lực & Ngân Sách Ước Tính

### 6.1 Nhân Lực

| Vai trò | Số lượng | Ghi chú |
|---|---|---|
| **Chủ nhiệm đề tài (GS/PGS)** | 1 | Định hướng, công bố |
| **Nghiên cứu viên chính (TS)** | 2 | Phát triển kỹ thuật |
| **Kỹ sư phần mềm** | 2 | Backend + Frontend |
| **Data Scientist** | 1 | ML modeling |
| **Nghiên cứu sinh (NCS)** | 1–2 | Viết luận án liên quan |
| **Trợ lý nghiên cứu (ThS/SV)** | 2–3 | Khảo sát, test |

### 6.2 Ngân Sách Dự Kiến

| Hạng mục | Chi phí ước tính |
|---|---|
| Nhân lực (2 năm) | 400–600 triệu VNĐ |
| Hạ tầng Server/Cloud | 50–100 triệu VNĐ |
| API costs (GPT/Gemini) | 20–40 triệu VNĐ |
| Chi phí công bố quốc tế | 80–120 triệu VNĐ |
| Hội nghị, khảo sát | 30–50 triệu VNĐ |
| **Tổng** | **~580–910 triệu VNĐ** |

> **Lưu ý**: Nếu xin đề tài cấp Bộ (ĐHQG, Bộ GD&ĐT), ngân sách có thể lên 1–2 tỷ VNĐ.

---

## 7. Rủi Ro & Giải Pháp

| Rủi Ro | Xác suất | Mức độ | Giải pháp |
|---|---|---|---|
| LMS không có API đủ mạnh | Trung bình | Cao | Làm việc với IT tạo custom plugin |
| Dữ liệu học tập nghèo nàn | Cao | Cao | Thu thập từ đầu, thiết kế forms |
| SV không tương tác với hệ thống | Trung bình | Cao | Gamification, tích hợp sâu vào quy trình học |
| LLM tiếng Việt chất lượng thấp | Thấp | Trung bình | Fine-tune PhoBERT trên dữ liệu trường |
| Privacy vi phạm | Thấp | Rất Cao | Thiết kế privacy-by-design từ đầu |
| Không publish được Q1 | Trung bình | Cao | Target nhiều venues: Q2, Scopus, VCI |

---

## 8. Hướng Công Bố Khoa Học

### 8.1 Journals Mục Tiêu (ISI/Scopus)

| Journal | Rank | Impact Factor |
|---|---|---|
| Computers & Education | Q1 | IF ~12 |
| Educational Technology & Society | Q1 | IF ~5 |
| IEEE Transactions on Learning Technologies | Q1 | IF ~4 |
| Interactive Learning Environments | Q2 | IF ~3 |
| Journal of Educational Technology & Society | Q2 | IF ~3 |

### 8.2 Conferences Mục Tiêu

| Conference | Tier | Venue |
|---|---|---|
| AIED (Artificial Intelligence in Education) | Top | International |
| EDM (Educational Data Mining) | Top | International |
| LAK (Learning Analytics & Knowledge) | Top | International |
| SOICT | National | Việt Nam |

---

## 9. Timeline Tổng Quan (V2.0)

```
Năm 1 (Tháng 1-12):  [Sprint 1–9, ~18 sprints]
├── Q1: Literature Review + Phân tích hiện trạng + Data Pipeline
├── Q2: Knowledge Graph + KT Models (BKT, DKT, AKT)
├── Q3: Recommender System + Multi-Agent Orchestration
└── Q4: LMS Integration + XAI/NLG + Dashboard cơ bản

Năm 2 (Tháng 13-24):  [Sprint 10–18 + Sprints mới 19–21 song song]
├── Q5: Pilot Phase 1 (1 môn, 80 SV)
│   + Song song: Sprint 19 (Critic Agent) + Sprint 20 (Video/Slide)
├── Q6: Phân tích + cải thiện + Sprint 21 (Behavior Intelligence)
├── Q7: Pilot Phase 2 (5 môn, 500+ SV)
│   + Song song: Sprint 22 (Digital Twin) + Sprint 23 (HITL Dashboard)
└── Q8: Full experiment + Sprint 24 (FL + XAI) + Viết báo Paper 1-4

Năm 3 (Tháng 25-36):  [Triển khai + Công bố nâng cao]
├── Q9-Q10: Triển khai production chính thức (với V2 features)
│   + Hoàn thiện Paper 5 (Constitutional AI + Digital Twin)
│   + Hoàn thiện Paper 6 (Multimodal) + Paper 7 (Ethical AI)
├── Q11: Longitudinal study + Báo cáo tổng kết
└── Q12: Mở rộng sang các trường ĐBSCL + đề xuất đề tài tiếp theo

Ghi chú: Sprint 20, 21, 23 chạy SONG SONG với Sprint 15, 16, 14
→ Giữ nguyên 36 tháng, không cần mở rộng thêm
```

---

## 10. Tiêu Chí Nghiệm Thu Đề Tài

### Cấp Trường

- [ ] Hệ thống hoạt động ổn định trên LMS TVU
- [ ] >= 500 sinh viên sử dụng
- [ ] >= 1 bài báo Scopus/ISI
- [ ] >= 1 bản quyền phần mềm
- [ ] Báo cáo tổng kết đầy đủ

### Cấp Bộ / Nafosted

- [ ] >= 3 bài báo ISI (Q1/Q2)
- [ ] >= 1 NCS được đào tạo liên quan
- [ ] Hệ thống mở rộng được >= 2 trường ĐH
- [ ] Đăng ký sáng chế (nếu có)
- [ ] Transfer technology plan

---

*Phiên bản: 1.0 | Ngày: 26/04/2026*
