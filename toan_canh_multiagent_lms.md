# 🎓 Toàn Cảnh Hệ Thống Multi-Agent LMS – Đại Học Trà Vinh
> **Mục tiêu**: Xây dựng hệ thống Multi-Agent hỗ trợ cá nhân hóa lộ trình học tập cho sinh viên TVU
> **Cấp độ**: Nghiên cứu sinh / Giáo sư — hướng đến công bố Q1/Q2

---

## PHẦN 1: BẢN ĐỒ KIẾN THỨC CẦN NẮM

### 🧱 Tầng 1 – Nền Tảng Toán Học & AI (Bắt buộc)

| Lĩnh vực | Kiến thức cụ thể | Tài liệu |
|---|---|---|
| Xác suất & Thống kê | Bayes theorem, HMM, Expectation-Maximization | Bishop – PRML Ch.8–13 |
| Đại số tuyến tính | Matrix factorization, SVD, Eigendecomposition | Gilbert Strang – Linear Algebra |
| Tối ưu hóa | Gradient Descent, Adam, SGD, Lagrange | Goodfellow – Deep Learning Ch.4 |
| Lý thuyết đồ thị | BFS/DFS, Shortest path, GNN | Hamilton – Graph Representation Learning |

### 🤖 Tầng 2 – Multi-Agent Systems (Cốt lõi đề tài)

```
Khái niệm BDI Agent:
  Belief  = Agent biết gì về thế giới (state)
  Desire  = Agent muốn đạt gì (goals)
  Intention = Agent đang làm gì để đạt mục tiêu (plan)

Vòng lặp BDI:
  Event → [Perceive] → Update Beliefs → [Reason] → Select Intentions → [Act] → Publish Messages

Coordination:
  - Centralized: Orchestrator điều phối tất cả agents
  - Decentralized: agents tự thương lượng
  - Hybrid (dự án dùng): Orchestrator + Peer-to-peer messaging

Giao tiếp:
  - FIPA-ACL protocol: INFORM, REQUEST, QUERY, CONFIRM
  - Message Bus: Redis Pub/Sub (production) / asyncio Queue (dev)
```

**Papers bắt buộc đọc:**
- Rao & Georgeff (1995) — BDI Agents Made Explicit
- Shoham & Leyton-Brown — Multiagent Systems (sách giáo khoa)
- Wooldridge (2009) — An Introduction to MultiAgent Systems

### 📊 Tầng 3 – Knowledge Tracing (Mô hình hóa kiến thức)

```
Bậc thang KT (từ cơ bản → nâng cao):

1. BKT (Bayesian Knowledge Tracing) ← HIỂU THẬT SÂU
   - HMM với 4 tham số: P(L0), P(T), P(G), P(S)
   - Mỗi concept được model độc lập
   - Hạn chế: không capture concept relations, không có forgetting

2. IRT (Item Response Theory) ← CẦN THÀNH THẠO
   - 2PL: P(correct|θ,a,b) = 1/(1+exp(-a(θ-b)))
   - θ = năng lực sinh viên; a = độ phân biệt; b = độ khó
   - Dùng cho CAT (Computerized Adaptive Testing)

3. DKT (Deep Knowledge Tracing) ← PAPER CHÍNH
   - LSTM: [(k1,r1),...,(kt,rt)] → P(correct | kt+1)
   - Bắt đầu từ: Piech et al. (2015) – DKT paper

4. SAINT+ / AKT ← STATE-OF-THE-ART
   - Transformer architecture cho KT
   - AKT: attention-based với monotonic attention
   - SAINT+: separate encoder cho exercise & response
   - Code: github.com/riiid/SAINT-plus

5. DKVMN (Dynamic Key-Value Memory Network)
   - Memory slots = latent concepts
   - Phù hợp cho multi-concept items
```

### 🎯 Tầng 4 – Recommender Systems

```
Kiến trúc hybrid đa tầng (dự án dùng):

CF (Collaborative Filtering):
  - Matrix Factorization: R ≈ U × V^T
  - ALS (Alternating Least Squares): pip install implicit
  - LightFM: hybrid CF+CBF

CBF (Content-Based Filtering):
  - Item embedding similarity
  - TF-IDF / BM25 cho text features
  - CLIP cho multimodal content

KG-Based (Knowledge Graph Enhanced):
  - KGAT: Knowledge Graph Attention Network
  - RippleNet: propagate preferences along KG
  - Giải quyết cold-start problem

Sequential Models:
  - GRU4Rec: session-based recommendation
  - SASRec: self-attentive sequential
  - Phù hợp vì learning có thứ tự (sequence matters)

RL-Based (Reinforcement Learning):
  - DQN: state=student_profile, action=next_item, reward=learning_gain
  - Tối ưu hóa long-term learning outcomes
```

### 🧠 Tầng 5 – LLM & Agentic AI (Hiện đại nhất)

```
LangChain / LangGraph:
  - LangChain: tools, chains, agents framework
  - LangGraph: stateful multi-agent workflows (dùng trong dự án)
  - StateGraph: định nghĩa nodes + edges + conditions

Prompt Engineering:
  - System prompts cho từng agent role
  - Few-shot examples cho consistency
  - Constitutional AI: agent tự kiểm tra output

RLHF & DPO:
  - RLHF: Reinforcement Learning from Human Feedback
  - DPO: Direct Preference Optimization (simpler, stable)
  - Dùng để fine-tune từ teacher overrides

RAG (Retrieval-Augmented Generation):
  - Vector DB: Chroma / Weaviate / Qdrant
  - Embedding: PhoBERT (Vietnamese), text-embedding-3
  - Hybrid search: dense + sparse (BM25)
```

### 🔬 Tầng 6 – Kiến Thức Nâng Cao (Cho Q1 Publication)

| Lĩnh vực | Nội dung | Lý do cần |
|---|---|---|
| **XAI** | SHAP values, LIME, attention visualization | Giải thích tại sao recommend X |
| **Federated Learning** | FedAvg, Flower framework, Differential Privacy | Bảo vệ dữ liệu sinh viên |
| **Digital Twin** | Monte Carlo simulation, Ebbinghaus forgetting | Mô phỏng trước khi recommend |
| **Fairness AI** | Demographic parity, Equal opportunity | Đảm bảo không phân biệt đối xử |
| **Knowledge Graph** | Neo4j, Cypher, GNN, TransE embeddings | Cấu trúc domain knowledge |

---

## PHẦN 2: CÔNG NGHỆ CHỦ CHỐT & STACK

### 🖥️ Infrastructure Layer

```
OS/Deployment:
  Docker + Docker Compose    ← containerization
  GitHub Actions             ← CI/CD pipeline
  Nginx                      ← reverse proxy

Databases:
  PostgreSQL + asyncpg       ← relational data, event store
  Neo4j 5.x                  ← knowledge graph
  Redis 7                    ← message bus, caching, session
  ChromaDB / Weaviate        ← vector store cho RAG
```

### 🐍 Backend Stack

```
Core Framework:
  Python 3.11
  FastAPI + uvicorn          ← async REST API
  Pydantic v2                ← data validation + schemas
  SQLAlchemy 2.0 (async)     ← ORM

Multi-Agent Framework:
  LangChain                  ← tools, chains, agents
  LangGraph                  ← stateful workflow graph
  asyncio                    ← async inter-agent communication

ML/DL:
  PyTorch 2.x                ← deep learning (DKT, SAINT+, LSTM)
  Hugging Face Transformers  ← PhoBERT, embedding models
  scikit-learn               ← classical ML, evaluation
  pyKT                       ← KT models library
  LightFM / Surprise         ← recommender systems
  DGL / PyG                  ← Graph Neural Networks
  Flower (flwr)              ← Federated Learning

Knowledge Graph:
  neo4j-driver (Python)      ← Neo4j connection
  DGL-KE                     ← KG embeddings (TransE, RotatE)

NLP (Vietnamese):
  PhoBERT (VinAI)            ← Vietnamese BERT
  underthesea               ← Vietnamese NLP toolkit
  Whisper (OpenAI)           ← speech-to-text cho video

Experiment Tracking:
  MLflow                     ← model tracking, registry
  DVC                        ← data version control
  Weights & Biases           ← alternative to MLflow

XAI:
  SHAP                       ← feature importance
  LIME                       ← local explanations
```

### 🎨 Frontend Stack

```
Dashboard (Admin/Teacher):
  React 18 + TypeScript
  TanStack Query             ← data fetching
  Recharts / D3.js           ← visualization
  Tailwind CSS               ← styling

LMS Integration:
  Moodle 4.x (PHP)
  Moodle REST API (web services)
  Moodle Webhooks / Events

Behavior Tracking SDK:
  JavaScript SDK (custom)    ← track dwell time, scroll, clicks
  WebSocket                  ← real-time events
```

### 🔌 LMS Integration

```
Moodle API Endpoints cần dùng:
  core_enrol_get_enrolled_users    ← danh sách sinh viên
  core_course_get_courses          ← danh sách khóa học
  mod_quiz_get_user_attempts       ← dữ liệu làm bài
  core_completion_get_activities_completion ← tiến độ
  gradereport_user_get_grades_table ← điểm số
  logstore_standard_get_log_data   ← access logs

Moodle Events quan trọng:
  \core\event\user_loggedin        ← sinh viên đăng nhập
  \mod_quiz\event\attempt_submitted ← nộp bài
  \core\event\course_viewed        ← xem khóa học
  \mod_resource\event\resource_viewed ← xem tài nguyên
```

---

## PHẦN 3: QUY TRÌNH THỰC HIỆN (36 THÁNG)

### 📅 Phase 1: Foundation (Tháng 1–6)

```
Sprint 1–2: Literature Review & Environment Setup
  ✓ Đọc 80+ papers, viết gap analysis
  ✓ Setup GitHub, Docker, CI/CD
  ✓ Kết nối Moodle API TVU
  ✓ Thu thập và EDA dữ liệu

Sprint 3: Architecture Design
  ✓ Vẽ C4 diagrams (4 levels)
  ✓ Thiết kế database schema
  ✓ Thiết kế API contracts
  ✓ Experimental design (RCT)

Output Phase 1:
  → Research gap document
  → System architecture document
  → Working Moodle connector
  → Feature store với 3 tháng data
```

### 📅 Phase 2: Core AI Components (Tháng 7–18)

```
Sprint 4–5: Knowledge Graph
  ✓ Ontology design (Protégé)
  ✓ 300+ concepts, 500+ relations
  ✓ Neo4j running + Cypher API
  ✓ KG Embeddings (TransE)
  ✓ Bloom's Taxonomy auto-tagger

Sprint 6–8: Knowledge Tracing Engine
  ✓ BKT baseline (pyBKT)
  ✓ IRT + CAT engine
  ✓ DKT (LSTM, PyTorch)
  ✓ SAINT+ / AKT (Transformer)
  ✓ Benchmark: ASSISTments + TVU data
  TARGET: AUC ≥ 0.85

Sprint 9–11: Recommender System
  ✓ CF: ALS Matrix Factorization
  ✓ CBF: PhoBERT embeddings + cosine sim
  ✓ KG-enhanced: KGAT
  ✓ Sequential: SASRec
  ✓ RL optimizer: DQN
  ✓ Hybrid ensemble engine
  TARGET: NDCG@10 ≥ 0.75

Sprint 12–13: Multi-Agent Orchestration
  ✓ BaseAgent + MessageBus (core)
  ✓ LangGraph workflow
  ✓ Orchestrator Agent
  ✓ StudentModel Agent
  ✓ Recommendation Agent
  ✓ Assessment Agent
  ✓ Monitoring Agent

Output Phase 2:
  → 1 paper nộp (KT model – Q2)
  → Working prototype với 5 agents
```

### 📅 Phase 3: Integration & Experiment (Tháng 19–28)

```
Sprint 14–15: LMS Integration
  ✓ Moodle plugin (local_maslms)
  ✓ Real-time event pipeline
  ✓ Dashboard React
  ✓ Teacher override interface

Sprint 16: XAI & NLG
  ✓ SHAP-based explanation
  ✓ Conversational explanation (LLM)
  ✓ Fairness audit module

Sprint 17: Thí nghiệm RCT
  ✓ Deploy to TVU production
  ✓ N=200 sinh viên (100 control, 100 treatment)
  ✓ Thu thập metrics 14 tuần
  ✓ Statistical analysis (t-test, Cohen's d)

Sprint 18: Publication
  ✓ Viết paper Q1 (Computers & Education / IEEE T-LT)
  ✓ Submit + revise
  ✓ Open source code

Output Phase 3:
  → RCT results document
  → 1 paper Q1 submitted
  → Production system live
```

### 📅 Phase 4: Advanced Features V2 (Tháng 29–36)

```
Sprint 19, 22: AI Self-Reflection & Critic Agent
  ✓ Critic Agent với Constitutional AI
  ✓ Verbal reflection loop
  ✓ Digital Twin Agent (Monte Carlo)

Sprint 20–21: Multimodal Intelligence
  ✓ Video processor (Whisper + chunking)
  ✓ Slide processor (CLIP + PyMuPDF)
  ✓ Behavior tracking SDK
  ✓ VARK learning style classifier

Sprint 23–24: Human-in-the-Loop & Ethical AI
  ✓ Teacher review queue
  ✓ DPO training từ teacher preferences
  ✓ Federated Learning (Flower)
  ✓ Differential Privacy

Output Phase 4:
  → 1 paper Q1 về XAI/Federated
  → V2 system deployed
  → PhD thesis ready
```

---

## PHẦN 4: KIẾN TRÚC HỆ THỐNG

### 🏗️ Luồng Dữ Liệu Chính

```
[Sinh viên làm bài]
      ↓
[Moodle LMS] → webhook → [LMS Adapter (FastAPI)]
      ↓
[Message Bus (Redis)]
      ↓
[Orchestrator Agent] → LangGraph workflow
      ├── → [Student Model Agent]
      │         └── AKT/SAINT+ inference → update student profile
      │         └── Dropout predictor (LSTM)
      │
      ├── → [Recommendation Agent]
      │         └── Hybrid engine (CF + CBF + KG + RL)
      │         └── Generate candidate paths
      │
      ├── → [Critic Agent]
      │         └── Check: overload? redundancy? bloom coherence?
      │         └── Confidence score → nếu < 0.7 → refine loop
      │
      └── → [Delivery]
                └── Push to Moodle dashboard
                └── Notify student via email/notification
```

### 🗄️ Database Schema Chính

```sql
-- Core tables
users (id, moodle_id, name, email, enrolled_at)
courses (id, moodle_id, name, credit, department)
concepts (id, name, bloom_level, difficulty, course_id)
prerequisites (concept_id, requires_concept_id)
activities (id, moodle_module_id, concept_id, type, duration_min)

-- Interaction & Learning
interactions (id, user_id, concept_id, item_id, is_correct, 
              response_time_ms, timestamp)
student_profiles (user_id, course_id, mastery JSONB, 
                  learning_style, dropout_risk, updated_at)
learning_paths (id, user_id, course_id, path JSONB, 
                confidence, created_at, source)

-- Agent & System
events (id, event_type, source, user_id, payload JSONB, created_at)
agent_messages (id, sender, receiver, intent, content JSONB, 
                correlation_id, timestamp)
preference_pairs (id, user_id, path_a JSONB, path_b JSONB, 
                  preferred CHAR(1), teacher_id, created_at)
```

---

## PHẦN 5: METRICS ĐÁNH GIÁ

### 📏 Knowledge Tracing

| Metric | Ý nghĩa | Target |
|---|---|---|
| AUC-ROC | Khả năng phân biệt đúng/sai | ≥ 0.85 |
| Accuracy | Tỷ lệ dự đoán đúng | ≥ 0.78 |
| RMSE | Sai số dự đoán probability | ≤ 0.25 |
| F1-Score | Cân bằng precision/recall | ≥ 0.80 |

### 📏 Recommendation System

| Metric | Ý nghĩa | Target |
|---|---|---|
| NDCG@10 | Ranking quality | ≥ 0.75 |
| Precision@5 | Chính xác top-5 | ≥ 0.70 |
| Coverage | % items được recommend | ≥ 60% |
| Diversity | Đa dạng trong recommendations | ≥ 0.65 |

### 📏 Educational Outcomes (RCT)

| Metric | Ý nghĩa | Target |
|---|---|---|
| Learning Gain | (post-pre)/(max-pre) | +15% vs control |
| Completion Rate | % hoàn thành khóa học | +20% vs control |
| Dropout Rate | Tỷ lệ bỏ học | -30% vs control |
| Time-to-Mastery | Thời gian đạt mastery | -25% vs control |
| Satisfaction | Likert 1-5 | ≥ 4.0/5.0 |

---

## PHẦN 6: ROADMAP CÔNG BỐ KHOA HỌC

### 📄 Paper 1 (Tháng 12–14): KT Model

```
Title: "SAINT+ Enhanced with Knowledge Graph for Vietnamese Higher 
        Education: A Knowledge Tracing Approach"
Target: Computers & Education (Q1, IF=8.9) hoặc
        IEEE Transactions on Learning Technologies (Q2)

Novelty:
  - Tích hợp KG embeddings vào SAINT+ architecture
  - Dataset: TVU + ASSISTments (bilingual)
  - Kết quả: AUC +3% so với baseline SAINT+
```

### 📄 Paper 2 (Tháng 20–22): Multi-Agent System

```
Title: "A Multi-Agent Architecture for Personalized Learning Path 
        Optimization with AI Self-Reflection"
Target: Expert Systems With Applications (Q1, IF=8.5) hoặc
        Information Sciences (Q1)

Novelty:
  - BDI + LangGraph workflow (chưa ai làm trong LMS context)
  - Critic Agent với Constitutional AI
  - Digital Twin simulation
  - RCT với 200 SV TVU
```

### 📄 Paper 3 (Tháng 30–33): XAI + Federated

```
Title: "Explainable and Privacy-Preserving Multi-Agent Adaptive 
        Learning: A Federated Approach"
Target: Future Generation Computer Systems (Q1) hoặc
        Applied Soft Computing (Q1)

Novelty:
  - Federated KT model (Flower + DP)
  - SHAP-based conversational explanation
  - Fairness audit across demographic groups
```

---

## PHẦN 7: CÁC RỦI RO VÀ CÁCH XỬ LÝ

| Rủi ro | Xác suất | Giải pháp |
|---|---|---|
| Moodle TVU không cho phép tích hợp | Cao | Làm việc với phòng CNTT TVU sớm (Sprint 1) |
| Dữ liệu sinh viên không đủ lớn | Trung bình | Dùng ASSISTments + synthetic data trước |
| SAINT+ không hội tụ trên data TV | Thấp | Fallback về DKT, tune hyperparams |
| RCT bị confounders | Trung bình | PSM (Propensity Score Matching) |
| Privacy concerns | Cao | Anonymization + IRB approval |
| LLM API cost cao | Trung bình | Dùng local model (Qwen2.5) cho Critic |

---

## PHẦN 8: CHECKLIST KHỞI ĐẦU (Tuần 1–2)

```bash
# 1. Setup môi trường
conda create -n mas-lms python=3.11
conda activate mas-lms
pip install fastapi uvicorn pydantic langchain langgraph
pip install torch transformers pykt-toolkit
pip install neo4j redis sqlalchemy asyncpg
pip install shap mlflow dvc

# 2. Start services
docker-compose up -d  # PostgreSQL, Neo4j, Redis, ChromaDB

# 3. Test Moodle connection
python -c "from infrastructure.lms.moodle_client import MoodleClient; print('OK')"

# 4. Verify KT pipeline
python -m pytest tests/unit/test_bkt.py -v

# 5. Run first experiment
python scripts/run_experiment.py --model dkt --dataset assist2009
```

---

## PHẦN 9: TÀI LIỆU THAM KHẢO TRỌNG TÂM

### Sách
- Shoham & Leyton-Brown — *Multiagent Systems* (FREE: masfoundations.org)
- Ricci et al. — *Recommender Systems Handbook* (Springer, 2022)
- Goodfellow et al. — *Deep Learning* (FREE: deeplearningbook.org)

### Papers Quan Trọng Nhất
1. Piech et al. (2015) — **Deep Knowledge Tracing** [KDD]
2. Ghosh et al. (2020) — **SAINT+** [ACM]
3. Rao & Georgeff (1995) — **BDI Agents** [ICMAS]
4. He et al. (2020) — **KGAT** [KDD]
5. Wang et al. (2019) — **RippleNet** [WWW]
6. Ouyang et al. (2022) — **RLHF** [NeurIPS]

### Libraries & Repos
- pyKT: `github.com/pykt-team/pykt-toolkit`
- SAINT+: `github.com/riiid/SAINT-plus`
- LangGraph: `github.com/langchain-ai/langgraph`
- Flower: `flower.dev`
- DGL-KE: `github.com/awslabs/dgl-ke`
