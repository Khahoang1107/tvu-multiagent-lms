# SCRUM BACKLOG – Multi-Agent Adaptive Learning System
# Đại Học Trà Vinh | Cấp Giáo Sư

> **Phương pháp**: Scrum (Sprint 2 tuần) – tổng 18 Sprints / 36 tháng
> **Team**: 6–8 người (1 GS, 2 TS, 2 KS, 1 DS, 1–2 NCS)
> **Tool quản lý**: GitHub Projects / Jira
> **Definition of Done**: Code reviewed + Unit tested + Documented + Deployed to staging

---

## EPIC MAP – Toàn Bộ Dự Án

```
EPIC 1:  Nền tảng nghiên cứu             [Sprint 1–3]
EPIC 2:  Knowledge Graph                  [Sprint 4–5]
EPIC 3:  Knowledge Tracing Engine         [Sprint 6–8]
EPIC 4:  Recommender System               [Sprint 9–11]
EPIC 5:  Multi-Agent Orchestration        [Sprint 12–13]
EPIC 6:  LMS Integration                  [Sprint 14–15]
EPIC 7:  XAI & NLG Feedback              [Sprint 16]
EPIC 8:  Thí nghiệm & Đánh giá           [Sprint 17]
EPIC 9:  Công bố & Triển khai            [Sprint 18]
──────────────────────── NÂNG CẤP V2 ────────────────────────
EPIC 10: AI Self-Reflection & Digital Twin [Sprint 19, 22]
EPIC 11: Multimodal Intelligence           [Sprint 20–21]
EPIC 12: Human-in-the-Loop & Ethical AI   [Sprint 23–24]
```

---
---

# EPIC 1: Nền Tảng Nghiên Cứu & Cơ Sở Hạ Tầng

---

## SPRINT 1 (Tuần 1–2): Literature Review & Research Foundation

### 🎯 Mục Tiêu Sprint
Nắm vững toàn bộ lý thuyết nền, xác định research gap, chuẩn bị environment.

### 📚 Lý Thuyết Bắt Buộc Phải Hiểu

**1. Multi-Agent Systems (MAS)**
```
Đọc:
  - "Multiagent Systems" – Shoham & Leyton-Brown (sách nền tảng)
  - FIPA-ACL specification (fipa.org)
  - BDI Model: Bratman (1987) + Rao & Georgeff (1995)

Hiểu rõ:
  - Agent = entity có Perception → Reasoning → Action
  - MAS = nhiều agents tương tác để giải bài toán phức tạp
  - Coordination: centralized vs. decentralized
  - Communication: message passing, ontology, protocol
  - Emergent behavior: tập thể agents tạo ra hành vi phức tạp hơn từng agent
```

**2. Adaptive Learning & Intelligent Tutoring Systems**
```
Đọc:
  - "Intelligent tutoring systems" – Bloom (1984) – 2 sigma problem
  - Corbett & Anderson (1994) – BKT gốc
  - "Adaptive learning in higher ed" – (2020 survey)

Hiểu rõ:
  - ITS = 4 models: Domain / Student / Tutor / Interface
  - Zone of Proximal Development (Vygotsky)
  - Mastery Learning: học đến thành thạo mới tiến
  - Bloom's Taxonomy 6 cấp độ nhận thức
```

**3. Recommender Systems Overview**
```
Đọc:
  - "Recommender Systems Handbook" – Ricci et al. (2022)
  - "Matrix Factorization Techniques" – Koren et al. (2009)

Hiểu rõ:
  - CF (Collaborative Filtering) = "người giống bạn thích gì"
  - CBF (Content-Based) = "nội dung tương tự cái bạn thích"
  - Hybrid = kết hợp cả hai
  - Evaluation metrics: MAE, RMSE, Precision@K, NDCG@K
```

### 📋 Product Backlog Items (PBIs)

| ID | User Story | Priority | Points |
|---|---|---|---|
| S1-01 | Là nhà nghiên cứu, tôi muốn có bản đồ tài liệu 80+ papers được phân loại theo topic | HIGH | 8 |
| S1-02 | Là GS chủ nhiệm, tôi muốn có gap analysis rõ ràng để xác định novelty | HIGH | 5 |
| S1-03 | Là team, tôi muốn có môi trường dev chuẩn để làm việc đồng bộ | HIGH | 5 |
| S1-04 | Là nhà nghiên cứu, tôi muốn có dataset ASSISTments sẵn sàng để benchmark | MEDIUM | 3 |

### 🔨 Tasks Cụ Thể

**Task S1-01: Systematic Literature Review**
```
Cách thực hiện:
  1. Tìm kiếm trên: Google Scholar, IEEE Xplore, ACM DL, Scopus
  2. Keywords: "multi-agent adaptive learning", "knowledge tracing deep learning",
     "personalized recommendation LMS", "AI education Vietnam"
  3. Dùng Zotero để quản lý references
  4. Phân loại theo: (a) MAS, (b) KT, (c) RecSys, (d) Adaptive Learning
  5. Đọc abstract + conclusion → chọn 80 papers đọc full
  6. Điền vào bảng: Method | Dataset | Metric | Result | Limitation

Output: Excel/Notion table 80 rows + mind map bằng Obsidian
```

**Task S1-02: Research Gap Analysis**
```
Cách thực hiện:
  1. Liệt kê tất cả limitations từ 80 papers
  2. Nhóm các limitations giống nhau
  3. Xác định top 5 gaps không ai giải quyết
  4. Viết Research Questions (RQ):
     RQ1: Làm thế nào Multi-Agent có thể cá nhân hóa lộ trình tốt hơn?
     RQ2: DL-based KT cải thiện prediction như thế nào trong bối cảnh VN?
     RQ3: KG-enhanced RecSys có giải cold-start tốt hơn không?
     RQ4: Hệ thống có công bằng với các nhóm sinh viên khác nhau không?
     RQ5: Giải thích AI có tăng trust & adoption không?

Output: Research Gap document 5 trang + Research Questions
```

**Task S1-03: Dev Environment Setup**
```
Cách thực hiện:
  1. Cài đặt: Python 3.11, conda/venv, Git, Docker Desktop
  2. Setup GitHub Organization: TVU-MultiAgent-LMS
  3. Repos cần tạo:
     - mas-core (orchestration)
     - knowledge-tracing (KT models)
     - recommender (RecSys)
     - content-agent (NLP)
     - lms-integration (Moodle adapter)
     - dashboard (React frontend)
  4. Setup pre-commit hooks: black, flake8, mypy
  5. GitHub Actions: CI pipeline tự động test
  6. Setup MLflow server (tracking experiments)
  7. Setup DVC (data version control)

Output: Tất cả repos có README + CI/CD chạy được
```

**Task S1-04: Benchmark Datasets**
```
Datasets cần chuẩn bị:
  [KT Benchmark]
  - ASSISTments 2009: download từ pyKT
  - EdNet (subset): Kaggle
  - Junyi Academy: GitHub/junyi01

  [RecSys Benchmark]
  - MovieLens (cho warm-up)
  - MOOCCube: MOOC data với KG

Commands:
  pip install pykt-toolkit
  python -c "from pykt.datasets import init_dataset; init_dataset('assist2009')"

Output: /data/ folder với 3 datasets sẵn sàng load
```

### ✅ Definition of Done Sprint 1
- [ ] 80 papers được phân loại và tóm tắt
- [ ] 5 Research Questions được xác định rõ
- [ ] Dev environment chạy được trên máy tất cả team members
- [ ] 3 benchmark datasets download + verify

---

## SPRINT 2 (Tuần 3–4): LMS Analysis & Data Pipeline

### 🎯 Mục Tiêu Sprint
Hiểu rõ hệ thống LMS TVU, thiết kế data pipeline, thu thập dữ liệu thực tế.

### 📚 Lý Thuyết Bắt Buộc Phải Hiểu

**Moodle Architecture & API**
```
Cần hiểu:
  - Moodle database schema chính: mdl_user, mdl_course, mdl_grade_grades,
    mdl_logstore_standard_log, mdl_quiz_attempts, mdl_assign_submission
  - Moodle REST API: web services, tokens, endpoints
  - Moodle Events: event observers, ad-hoc tasks, scheduled tasks
  - Moodle Plugins: local plugin, block plugin, activity module

Tài liệu:
  - docs.moodle.org/dev/Web_service_API_functions
  - docs.moodle.org/dev/Event_2
```

**Data Engineering (ETL pipelines)**
```
Cần hiểu:
  - Extract: lấy dữ liệu từ nguồn (Moodle DB, API, logs)
  - Transform: làm sạch, normalize, feature engineering
  - Load: đưa vào data warehouse / feature store
  - Streaming vs. Batch: khi nào dùng cái nào?
  - Data Quality: completeness, accuracy, consistency, timeliness
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S2-01 | Là data engineer, tôi muốn kết nối được với Moodle API | HIGH | 8 |
| S2-02 | Là DS, tôi muốn có feature store chuẩn cho ML models | HIGH | 8 |
| S2-03 | Là researcher, tôi muốn phân tích EDA dữ liệu TVU | HIGH | 5 |
| S2-04 | Là GS, tôi muốn có báo cáo hiện trạng LMS đầy đủ | MEDIUM | 3 |

### 🔨 Tasks Cụ Thể

**Task S2-01: Moodle Connector**
```python
# Module cần xây dựng: lms_integration/moodle_client.py
# Cách thực hiện:

import httpx
from typing import Any

class MoodleClient:
    """REST API wrapper cho Moodle"""

    def __init__(self, base_url: str, token: str):
        self.base_url = base_url
        self.token = token
        self.endpoint = f"{base_url}/webservice/rest/server.php"

    async def call(self, function: str, **params) -> Any:
        """Gọi một Moodle web service function"""
        response = await httpx.AsyncClient().post(
            self.endpoint,
            data={
                "wstoken": self.token,
                "wsfunction": function,
                "moodlewsrestformat": "json",
                **params
            }
        )
        return response.json()

    # Các methods cần implement:
    async def get_enrolled_students(self, course_id: int): ...
    async def get_course_modules(self, course_id: int): ...
    async def get_quiz_attempts(self, quiz_id: int): ...
    async def get_activity_logs(self, user_id: int, course_id: int): ...
    async def get_grades(self, course_id: int): ...

# Test: python -m pytest tests/test_moodle_client.py
```

**Task S2-02: Feature Store Design**
```
Features cần extract từ Moodle logs:

Student Features:
  - user_id, course_id, enrollment_date
  - total_sessions, avg_session_duration (phút)
  - activity_completion_rate (0-1)
  - quiz_attempt_count, quiz_avg_score
  - video_watch_rate (0-1), video_replay_count
  - forum_post_count, peer_interaction_count
  - login_frequency (logins/week)
  - time_of_day_preference (morning/afternoon/evening)

Interaction Features (cho KT):
  - (user_id, concept_id, timestamp, is_correct, response_time)

Item Features (cho RecSys):
  - (item_id, item_type, difficulty, topic, bloom_level, duration)

Schema PostgreSQL:
  CREATE TABLE student_features (
    user_id INT, course_id INT, week INT,
    completion_rate FLOAT, avg_score FLOAT,
    session_count INT, total_time_min INT,
    engagement_score FLOAT,
    PRIMARY KEY (user_id, course_id, week)
  );

  CREATE TABLE interactions (
    id SERIAL PRIMARY KEY,
    user_id INT, concept_id INT,
    timestamp TIMESTAMPTZ, is_correct BOOLEAN,
    response_time_ms INT, item_id INT
  );
```

**Task S2-03: EDA (Exploratory Data Analysis)**
```python
# Notebook: notebooks/01_eda_lms_data.ipynb
# Phân tích cần làm:

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# 1. Distribution analysis
df['completion_rate'].hist(bins=20)
df['avg_score'].describe()

# 2. Missing data analysis
print(df.isnull().sum() / len(df) * 100)

# 3. Correlation heatmap
sns.heatmap(df.corr(), annot=True)

# 4. Temporal patterns
df.groupby('week')['active_users'].plot()

# 5. Dropout prediction signal
df.groupby('dropout')['features'].agg(['mean', 'std'])

# Báo cáo EDA phải trả lời:
# - Có bao nhiêu sinh viên? Bao nhiêu khóa học?
# - Tỷ lệ completion rate trung bình?
# - Phân phối của scores như thế nào?
# - Có missing data không? Xử lý thế nào?
# - Patterns nào liên quan đến success/dropout?
```

### ✅ Definition of Done Sprint 2
- [ ] MoodleClient kết nối được với TVU LMS
- [ ] ETL pipeline chạy tự động mỗi đêm
- [ ] Feature store có data của >= 3 tháng
- [ ] EDA notebook hoàn thành với 20+ insights
- [ ] Báo cáo hiện trạng LMS 10 trang

---

## SPRINT 3 (Tuần 5–6): System Architecture & Research Design

### 🎯 Mục Tiêu Sprint
Thiết kế kiến trúc hệ thống hoàn chỉnh, thiết kế thí nghiệm, hoàn thiện đề cương.

### 📚 Lý Thuyết Phải Hiểu

**Software Architecture Patterns**
```
Microservices vs Monolith:
  - Microservices: mỗi agent = 1 service độc lập
  - Giao tiếp qua: REST API / gRPC / Message Queue
  - Service discovery, load balancing, circuit breaker

Event-Driven Architecture:
  - Producer → Kafka/RabbitMQ → Consumer
  - Phù hợp với: LMS events (student did X) → trigger agent reaction

CQRS + Event Sourcing:
  - Tách read model và write model
  - Lưu lịch sử events để replay
```

**Research Design (Experimental)**
```
Randomized Controlled Trial (RCT):
  - Gold standard trong educational research
  - Random assignment: control vs. treatment
  - Pre-test/post-test design
  - Statistical power analysis: n = ?

Quasi-Experimental Design (nếu không random được):
  - Matched groups (PropensityScore Matching)
  - Regression Discontinuity
  - Difference-in-Differences

Mixed Methods:
  - Quantitative: grades, engagement metrics
  - Qualitative: interviews, think-aloud
  - Triangulation: so sánh kết quả từ cả 2
```

### 🔨 Tasks Cụ Thể

**Task S3-01: System Architecture Document**
```
Vẽ các diagrams sau (dùng draw.io hoặc Mermaid):

1. C4 Model Level 1 (System Context):
   - Actors: Sinh viên, Giảng viên, Admin
   - Systems: AI Platform, LMS, Database

2. C4 Model Level 2 (Container):
   - 6 Agent containers + Database containers + LMS adapter

3. C4 Model Level 3 (Component) cho từng Agent:
   - StudentModelAgent: data input → KT engine → profile output

4. Sequence Diagrams (10+ scenarios):
   - "Sinh viên login → system đề xuất gì?"
   - "Sinh viên làm quiz → KT cập nhật → recommendation thay đổi?"
   - "Sinh viên có nguy cơ fail → giảng viên được alert?"

5. Data Flow Diagram:
   - Dữ liệu chạy như thế nào giữa các services?
```

**Task S3-02: Experimental Design Document**
```
Power Analysis (dùng G*Power tool hoặc Python):
  import scipy.stats as stats

  # Với effect size d=0.4 (medium), alpha=0.05, power=0.80
  from statsmodels.stats.power import TTestIndPower
  analysis = TTestIndPower()
  n = analysis.solve_power(effect_size=0.4, alpha=0.05, power=0.80)
  # → n ≈ 100 per group → tổng 200 sinh viên tối thiểu

Cấu trúc thí nghiệm:
  Group A (Control):    Dùng LMS bình thường (n=100)
  Group B (Treatment):  Dùng AI adaptive system (n=100)

  Week 0:  Pre-test (kiến thức đầu vào)
  Week 1-14: Treatment period
  Week 7:  Mid-term assessment
  Week 15: Post-test + Satisfaction survey

Metrics thu thập:
  Primary:   learning_gain = (post - pre) / (max - pre)
  Secondary: completion_rate, time_on_task, dropout_rate
  Tertiary:  satisfaction_score (Likert 1-5)
```

### ✅ Definition of Done Sprint 3
- [ ] Architecture document đầy đủ với 15+ diagrams
- [ ] Experimental design document được GS approve
- [ ] Research Proposal draft hoàn thành (nộp Nafosted)
- [ ] Tech stack locked in, mọi người đồng ý

---
---

# EPIC 2: Knowledge Graph

---

## SPRINT 4 (Tuần 7–8): Knowledge Graph Construction

### 🎯 Mục Tiêu Sprint
Xây dựng Knowledge Graph hoàn chỉnh cho domain CNTT tại TVU.

### 📚 Lý Thuyết Phải Hiểu

**Knowledge Graph (KG)**
```
KG = tập hợp (Subject, Predicate, Object) triples
Ví dụ: ("Con trỏ", "PREREQUISITE_OF", "Mảng động")
       ("Video 3.2", "TEACHES", "Con trỏ")
       ("Con trỏ", "HAS_BLOOM_LEVEL", "Apply")

Ontology: schema của KG (dùng OWL/RDF)
Instance: dữ liệu cụ thể điền vào schema

Tại sao cần KG trong dự án này?
  - Student Model: biết con trỏ → biết gợi ý "Mảng động" tiếp theo
  - RecSys: path trên KG = learning path tự nhiên
  - XAI: "Chúng tôi gợi ý X vì X dạy khái niệm Y mà bạn cần"
  - Cold-start: dùng KG structure thay vì interaction history

Graph Neural Networks (GNN):
  - Truyền thông tin qua edges (relations)
  - Node embedding = biểu diễn vector của concept
  - Ứng dụng: link prediction (biết A, B → gợi ý đọc gì tiếp?)
```

**Neo4j & Cypher Query Language**
```cypher
// Tạo node
CREATE (c:Concept {id: "loop_for", name: "Vòng lặp For", bloom_level: "Apply"})

// Tạo relation
MATCH (a:Concept {id: "variable"}), (b:Concept {id: "loop_for"})
CREATE (a)-[:PREREQUISITE_OF]->(b)

// Query: Tìm tất cả prerequisites của "Mảng động"
MATCH (c:Concept {id: "dynamic_array"})<-[:PREREQUISITE_OF*]-(prereq)
RETURN prereq.name

// Query: Recommended next concepts
MATCH (student:Student {id: $sid})-[:HAS_MASTERED]->(c:Concept)
      -[:PREREQUISITE_OF]->(next:Concept)
WHERE NOT (student)-[:HAS_MASTERED]->(next)
RETURN next.name, next.difficulty
ORDER BY next.difficulty ASC
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S4-01 | Là content manager, tôi muốn nhập toàn bộ CTĐT vào KG | HIGH | 13 |
| S4-02 | Là developer, tôi muốn query KG qua REST API | HIGH | 8 |
| S4-03 | Là researcher, tôi muốn KG embeddings để dùng trong ML models | MEDIUM | 8 |

### 🔨 Tasks Cụ Thể

**Task S4-01: Ontology Design + Data Entry**
```
Bước 1: Thiết kế Ontology (dùng Protégé tool)
  Classes: Concept, Course, Activity, LearningObjective, Student
  Properties:
    - PREREQUISITE_OF (Concept → Concept)
    - PART_OF (Concept → Course)
    - TEACHES (Activity → Concept)
    - HAS_DIFFICULTY (Activity → {easy, medium, hard})
    - HAS_BLOOM_LEVEL (Concept → {remember, understand, apply, analyze, evaluate, create})
    - HAS_MASTERED (Student → Concept, weight: float)

Bước 2: Thu thập dữ liệu
  - Crawl đề cương tất cả môn học từ website TVU
  - Làm việc với giảng viên để map: "Bài học X dạy khái niệm Y?"
  - Xác định prerequisites: "Phải biết gì trước khi học X?"

Bước 3: Nhập dữ liệu vào Neo4j
  # Python script nhập dữ liệu
  from neo4j import GraphDatabase

  driver = GraphDatabase.driver("bolt://localhost:7687", auth=("neo4j", "password"))

  def create_concept(tx, concept_id, name, bloom_level, difficulty):
      tx.run("""
          MERGE (c:Concept {id: $id})
          SET c.name = $name, c.bloom_level = $bloom, c.difficulty = $diff
      """, id=concept_id, name=name, bloom=bloom_level, diff=difficulty)

  # Target: 300+ concepts, 500+ relations cho department CNTT

Bước 4: Verify & Validate
  - Kiểm tra không có cycles trong prerequisite graph
  - Validate: mỗi concept có ít nhất 1 activity TEACHES nó
  - Peer review: 2 giảng viên check KG structure
```

**Task S4-02: KG API Service**
```python
# Module: knowledge_graph/kg_api.py
# FastAPI service expose KG queries

from fastapi import FastAPI
from neo4j import AsyncGraphDatabase

app = FastAPI(title="Knowledge Graph API")

@app.get("/concepts/{concept_id}/prerequisites")
async def get_prerequisites(concept_id: str):
    """Lấy tất cả prerequisites của một concept"""
    ...

@app.get("/students/{user_id}/next-concepts")
async def get_next_recommended_concepts(user_id: str):
    """Concept nào SV nên học tiếp dựa trên KG path"""
    ...

@app.get("/activities/{concept_id}")
async def get_activities_for_concept(concept_id: str):
    """Tất cả activities dạy concept này"""
    ...

@app.get("/learning-path")
async def generate_kg_path(source: str, target: str):
    """Shortest path từ concept hiện tại đến mục tiêu"""
    ...
```

**Task S4-03: KG Embeddings**
```python
# Dùng DGL-KE để học embeddings cho nodes trong KG
# Module: knowledge_graph/kg_embedding.py

# Cài: pip install dgl dglke

# Train embeddings
import subprocess
subprocess.run([
    "DGLBACKEND=pytorch dglke_train",
    "--model_name", "TransE_l2",
    "--dataset", "TVU_KG",
    "--data_path", "./data/kg/",
    "--format", "raw_udd_hrt",
    "--batch_size", "1000",
    "--neg_sample_size", "200",
    "--hidden_dim", "200",
    "--gamma", "12.0",
    "--lr", "0.1",
    "--max_step", "100000",
    "--save_path", "./models/kg_embeddings/"
])

# Sau khi train: mỗi concept/activity có vector 200-dim
# Dùng trong: Recommendation (CBF sẽ dùng embedding similarity)
# Dùng trong: KT (enriched student state)
```

### ✅ Definition of Done Sprint 4
- [ ] Neo4j running với >= 300 concepts, >= 500 relations
- [ ] KG API service với 8+ endpoints, tested
- [ ] KG Embeddings (TransE) trained với AUC >= 0.75
- [ ] KG visualized và validated bởi >= 2 giảng viên

---

## SPRINT 5 (Tuần 9–10): Knowledge Graph Advanced + Student State Init

### 🎯 Mục Tiêu Sprint
Kết nối KG với Student Model, implement dynamic KG updates, tích hợp Bloom's Taxonomy.

### 📚 Lý Thuyết Phải Hiểu

**Graph Neural Networks cho Education**
```
Công thức:
  h_v^(l+1) = σ(W · AGGREGATE({h_u^(l) : u ∈ N(v)}))
  
  Trong đó:
  - h_v = embedding của node v (concept)
  - N(v) = neighbors của v (related concepts)
  - W = learnable weight matrix
  - σ = activation function

Ứng dụng trong dự án:
  - RGCN (Relational GCN): xử lý nhiều loại relations
  - HAN (Heterogeneous Attention Network): xử lý heterogeneous graph
  - Kết quả: concept_embedding chứa thông tin từ neighbors
```

### 🔨 Tasks Cụ Thể

**Task S5-01: Dynamic KG Updates**
```python
# KG phải tự động cập nhật khi:
# 1. Sinh viên hoàn thành activity → update HAS_MASTERED weight
# 2. Giảng viên thêm tài nguyên mới → thêm node + edges
# 3. KT model cập nhật student mastery → update edge weights

class KGUpdater:
    async def update_student_mastery(
        self,
        user_id: str,
        concept_id: str,
        mastery_score: float  # từ KT model
    ):
        """Cập nhật HAS_MASTERED edge weight sau KT inference"""
        query = """
            MATCH (s:Student {id: $uid}), (c:Concept {id: $cid})
            MERGE (s)-[r:HAS_MASTERED]->(c)
            SET r.score = $score, r.updated_at = datetime()
        """
        await self.driver.execute_query(query, uid=user_id, cid=concept_id, score=mastery_score)
```

**Task S5-02: Bloom's Taxonomy Tagger**
```python
# Tự động tag tài nguyên theo Bloom's level dùng NLP

BLOOM_KEYWORDS = {
    "remember":   ["định nghĩa", "liệt kê", "nhận biết", "recall", "identify"],
    "understand": ["giải thích", "so sánh", "phân biệt", "mô tả", "explain"],
    "apply":      ["áp dụng", "tính toán", "giải", "lập trình", "implement"],
    "analyze":    ["phân tích", "phân loại", "cấu trúc", "debug", "breakdown"],
    "evaluate":   ["đánh giá", "nhận xét", "phê bình", "justify", "critique"],
    "create":     ["thiết kế", "xây dựng", "tạo ra", "đề xuất", "design"]
}

class BloomTagger:
    def __init__(self):
        # Load PhoBERT cho tiếng Việt
        from transformers import AutoTokenizer, AutoModel
        self.tokenizer = AutoTokenizer.from_pretrained("vinai/phobert-base")
        self.model = AutoModel.from_pretrained("vinai/phobert-base")

    def predict_bloom_level(self, learning_objective: str) -> str:
        """Dự đoán Bloom level từ learning objective text"""
        # 1. Keyword matching (fast)
        for level, keywords in BLOOM_KEYWORDS.items():
            if any(kw in learning_objective.lower() for kw in keywords):
                return level
        # 2. PhoBERT classification (accurate)
        # Fine-tune PhoBERT trên tập labeled data
        ...
```

### ✅ Definition of Done Sprint 5
- [ ] Dynamic KG updates chạy real-time từ LMS events
- [ ] Bloom's Tagger accuracy >= 80% trên test set
- [ ] Student initial state được khởi tạo từ KG + pre-test

---
---

# EPIC 3: Knowledge Tracing Engine

---

## SPRINT 6 (Tuần 11–12): Baseline KT Models

### 🎯 Mục Tiêu Sprint
Implement BKT và IRT làm baseline, đo kết quả trên ASSISTments.

### 📚 Lý Thuyết Phải Hiểu THẬT SÂU

**Bayesian Knowledge Tracing (BKT)**
```
Mô hình Hidden Markov Model (HMM) cho knowledge:

Parameters:
  P(L0)   = P(biết concept từ đầu)       → prior knowledge
  P(T)    = P(learn | không biết)         → learning rate
  P(G)    = P(đúng | không biết)          → guess rate
  P(S)    = P(sai | biết)                 → slip rate

Update equations:
  P(Ln | correct) = P(Ln-1) * (1 - P(S)) / P(correct)
  P(Ln | incorrect) = P(Ln-1) * P(S) / P(incorrect)
  P(Ln+1) = P(Ln) + (1 - P(Ln)) * P(T)

Hạn chế:
  - Mỗi concept được model độc lập (không capture relations)
  - Không capture forgetting
  - Không xét độ khó của câu hỏi

Code:
  pip install pyBKT
```

**Item Response Theory (IRT)**
```
2-Parameter Logistic Model (2PL):
  P(correct | θ, a, b) = 1 / (1 + exp(-a(θ - b)))

  θ (theta) = khả năng/năng lực sinh viên (-3 đến +3)
  a         = độ phân biệt của câu hỏi (discrimination)
  b         = độ khó của câu hỏi (difficulty)

3PL (thêm guessing parameter c):
  P(correct | θ, a, b, c) = c + (1-c) / (1 + exp(-a(θ - b)))

Adaptive Testing (CAT):
  1. Cho câu hỏi có information cao nhất tại θ hiện tại
  2. Sinh viên trả lời
  3. Update θ estimate (Maximum Likelihood Estimation)
  4. Repeat until SE(θ) < threshold

Code:
  pip install girth  # IRT estimation
```

**Deep Knowledge Tracing (DKT) – MẠNG LSTM**
```
Input sequence: [(k1, r1), (k2, r2), ..., (kt, rt)]
  k_t = concept id tại thời điểm t
  r_t = 0 (sai) hoặc 1 (đúng)

Architecture:
  Embedding(k_t, r_t) → LSTM → Linear → Sigmoid → P(rt+1=1 | kt+1)

Loss function:
  L = -Σ [r_t * log(y_t) + (1-r_t) * log(1-y_t)]

Tại sao LSTM?
  - LSTM có memory → nhớ được lịch sử học tập
  - Forget gate → model được quên (forgetting curve)
  - Capture long-range dependencies

Điểm mạnh so với BKT:
  - Model được concept dependencies (học A giúp hiểu B)
  - Xử lý được chuỗi dài
  - Không cần define parameters thủ công
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S6-01 | Là DS, tôi muốn BKT baseline chạy được trên ASSISTments | HIGH | 5 |
| S6-02 | Là DS, tôi muốn IRT model fit được trên quiz data | HIGH | 5 |
| S6-03 | Là DS, tôi muốn DKT model train và evaluate được | HIGH | 8 |
| S6-04 | Là researcher, tôi muốn benchmark report so sánh 3 models | HIGH | 5 |

### 🔨 Tasks Cụ Thể

**Task S6-01: BKT Baseline**
```python
# Module: knowledge_tracing/models/bkt_model.py

from pyBKT.models import Model as BKTModel
import pandas as pd

class BKTKnowledgeTracer:
    def __init__(self):
        self.models = {}  # one model per skill/concept

    def fit(self, interactions_df: pd.DataFrame):
        """
        interactions_df columns:
          user_id, skill_name, correct (0/1), order_id
        """
        self.model = BKTModel(seed=0, num_fits=5)
        self.model.fit(data=interactions_df)
        print(self.model.params())

    def predict(self, user_id: str, concept_id: str) -> float:
        """Trả về P(mastery) cho user x concept"""
        ...

    def evaluate(self, test_df: pd.DataFrame) -> dict:
        preds = self.model.predict(data=test_df)
        from sklearn.metrics import roc_auc_score, accuracy_score
        return {
            "auc": roc_auc_score(test_df["correct"], preds["correct_predictions"]),
            "accuracy": accuracy_score(test_df["correct"], preds["correct_predictions"] > 0.5)
        }

# Expected AUC on ASSISTments2009: ~0.67
```

**Task S6-02: IRT Model**
```python
# Module: knowledge_tracing/models/irt_model.py

import numpy as np
from scipy.optimize import minimize

class IRTModel:
    """2-Parameter Logistic IRT"""

    def fit(self, responses: np.ndarray):
        """
        responses: (n_students, n_items) matrix
        """
        # EM algorithm để estimate θ, a, b
        from girth import twopl_mml
        result = twopl_mml(responses)
        self.discrimination = result['Discrimination']
        self.difficulty = result['Difficulty']
        self.student_ability = result['Ability']

    def predict_probability(self, theta: float, item_idx: int) -> float:
        """P(correct | student_ability=theta, item=i)"""
        a = self.discrimination[item_idx]
        b = self.difficulty[item_idx]
        return 1 / (1 + np.exp(-a * (theta - b)))

    def information(self, theta: float, item_idx: int) -> float:
        """Fisher Information – dùng cho adaptive testing"""
        p = self.predict_probability(theta, item_idx)
        return p * (1-p)

    def select_next_item(self, theta: float, answered_items: list) -> int:
        """CAT: chọn câu hỏi có information cao nhất"""
        unanswered = [i for i in range(len(self.difficulty)) if i not in answered_items]
        infos = [self.information(theta, i) for i in unanswered]
        return unanswered[np.argmax(infos)]
```

**Task S6-03: DKT với PyTorch**
```python
# Module: knowledge_tracing/models/dkt_model.py

import torch
import torch.nn as nn

class DKTModel(nn.Module):
    """Deep Knowledge Tracing với LSTM"""

    def __init__(self, n_concepts: int, hidden_size: int = 200, n_layers: int = 2):
        super().__init__()
        self.n_concepts = n_concepts
        # Input: 2*n_concepts (concept + correctness one-hot)
        self.lstm = nn.LSTM(
            input_size=2 * n_concepts,
            hidden_size=hidden_size,
            num_layers=n_layers,
            batch_first=True,
            dropout=0.3
        )
        self.output_layer = nn.Linear(hidden_size, n_concepts)
        self.sigmoid = nn.Sigmoid()

    def forward(self, inputs: torch.Tensor) -> torch.Tensor:
        """
        inputs: (batch, seq_len, 2*n_concepts)
        output: (batch, seq_len, n_concepts) → P(correct) for each concept
        """
        lstm_out, _ = self.lstm(inputs)
        output = self.sigmoid(self.output_layer(lstm_out))
        return output

class DKTTrainer:
    def __init__(self, model: DKTModel, lr: float = 0.001):
        self.model = model
        self.optimizer = torch.optim.Adam(model.parameters(), lr=lr)
        self.criterion = nn.BCELoss()

    def train_epoch(self, dataloader) -> float:
        self.model.train()
        total_loss = 0
        for batch in dataloader:
            inputs, targets, masks = batch
            self.optimizer.zero_grad()
            outputs = self.model(inputs)
            loss = self.criterion(outputs[masks], targets[masks])
            loss.backward()
            torch.nn.utils.clip_grad_norm_(self.model.parameters(), 1.0)
            self.optimizer.step()
            total_loss += loss.item()
        return total_loss / len(dataloader)

# Training:
# model = DKTModel(n_concepts=123)  # 123 skills in ASSISTments
# trainer = DKTTrainer(model)
# for epoch in range(50): loss = trainer.train_epoch(train_loader)
# Expected AUC: ~0.78
```

### ✅ Definition of Done Sprint 6
- [ ] BKT: AUC >= 0.67 trên ASSISTments test set
- [ ] IRT: parameters estimated, CAT algorithm working
- [ ] DKT: AUC >= 0.78 trên ASSISTments test set
- [ ] Benchmark report so sánh 3 models

---

## SPRINT 7 (Tuần 13–14): Advanced KT – AKT & SAINT+

### 🎯 Mục Tiêu Sprint
Implement state-of-the-art KT models để đạt AUC >= 0.82 và basis cho paper.

### 📚 Lý Thuyết Phải Hiểu

**Transformer Architecture**
```
Self-Attention Mechanism:
  Attention(Q, K, V) = softmax(QK^T / √d_k) · V

  Q (Query)  = "Tôi đang tìm gì?"
  K (Key)    = "Tôi có thể liên quan đến gì?"
  V (Value)  = "Thông tin tôi mang lại"

Multi-Head Attention:
  - Nhiều attention heads chạy song song
  - Mỗi head học một loại relationship khác nhau

Positional Encoding:
  - Transformer không có sequence order tự nhiên
  - Thêm sinusoidal encoding cho position

Trong KT:
  - Mỗi question-response pair là một "token"
  - Attention học được: câu hỏi nào ảnh hưởng đến câu nào
  - Head 1: recency (câu gần đây quan trọng hơn)
  - Head 2: concept similarity (câu về cùng topic)
```

**AKT (Attentive Knowledge Tracing, 2020)**
```
Novelty của AKT so với DKT:
  1. Rasch model integration: P(correct) dùng IRT difficulty
  2. Monotonic attention: gần đây → attention cao hơn
  3. Context-aware representations:
     - Concept representation: embedding của khái niệm
     - Question representation: embedding of specific question

Architecture:
  [Knowledge Retriever]  → xử lý lịch sử tương tác
  [Knowledge Encoder]    → encode current question
  [Prediction Layer]     → P(correct) = MLP(retrieved + encoded)

Code: dùng pyKT library
  from pykt.models import AKT
```

**SAINT+ (2021, SOTA)**
```
Encoder-Decoder Transformer cho KT:
  Encoder: xử lý exercise sequence (không có response)
  Decoder: xử lý response sequence (causal attention)

Thêm temporal features:
  - Elapsed time (thời gian làm câu hỏi)
  - Lag time (thời gian từ lần trả lời trước)
  - Giúp model hiểu forgetting và procrastination

Expected AUC: ~0.85 trên EdNet
```

### 🔨 Tasks Cụ Thể

**Task S7-01: AKT Implementation với pyKT**
```python
# Module: knowledge_tracing/models/akt_model.py

from pykt.models import AKT
from pykt.datasets import KTDataset
import torch

class AKTKnowledgeTracer:
    def __init__(self, n_questions: int, n_concepts: int):
        self.model = AKT(
            n_question=n_questions,
            n_concept=n_concepts,
            embed_l=256,
            d_model=256,
            dropout=0.05,
            kq_same=1,        # Key-Query same projection
            model_type="akt",
            l2=1e-5
        )

    def train(self, train_loader, val_loader, epochs: int = 200):
        optimizer = torch.optim.Adam(self.model.parameters(), lr=1e-4, weight_decay=1e-5)
        best_auc = 0
        for epoch in range(epochs):
            train_loss = self._train_epoch(train_loader, optimizer)
            val_auc, val_acc = self._evaluate(val_loader)
            if val_auc > best_auc:
                best_auc = val_auc
                torch.save(self.model.state_dict(), "best_akt.pt")
            print(f"Epoch {epoch}: loss={train_loss:.4f}, AUC={val_auc:.4f}")

    def predict_mastery(self, user_history: list) -> dict:
        """Return mastery probability for each concept"""
        ...
```

**Task S7-02: SAINT+ với Temporal Features**
```python
# Module: knowledge_tracing/models/saint_plus.py
# Dùng pyKT hoặc implement từ paper

from pykt.models import SAINT

class SAINTPlusTracer:
    def __init__(self, n_questions, n_concepts):
        self.model = SAINT(
            n_question=n_questions,
            n_concept=n_concepts,
            d_model=256,
            n_blocks=4,    # Transformer blocks
            heads=8,       # Attention heads
            dropout=0.1
        )

    # SAINT+ cần thêm temporal features:
    def prepare_temporal_features(self, interactions_df):
        """Tính elapsed_time và lag_time"""
        interactions_df['elapsed_time'] = interactions_df['timestamp'].diff()
        interactions_df['lag_time'] = interactions_df.groupby('user_id')['timestamp'].diff()
        return interactions_df
```

**Task S7-03: Model Selection & TVU Benchmark**
```python
# Module: knowledge_tracing/benchmark.py

class KTBenchmark:
    """So sánh tất cả KT models trên cùng dataset"""

    MODELS = ["bkt", "irt", "dkt", "akt", "saint+"]

    def run_full_benchmark(self, dataset: str) -> pd.DataFrame:
        results = []
        for model_name in self.MODELS:
            model = self.load_model(model_name)
            model.fit(self.train_data)
            metrics = model.evaluate(self.test_data)
            results.append({
                "model": model_name,
                "auc": metrics["auc"],
                "accuracy": metrics["accuracy"],
                "rmse": metrics["rmse"],
                "dataset": dataset
            })
        return pd.DataFrame(results)

    def generate_paper_table(self):
        """Tạo bảng so sánh theo format IEEE paper"""
        df = self.run_full_benchmark("assist2009")
        df_tvu = self.run_full_benchmark("tvu_dataset")
        # Export LaTeX table
        print(df.to_latex(index=False, float_format="%.4f"))
```

### ✅ Definition of Done Sprint 7
- [ ] AKT: AUC >= 0.82 trên ASSISTments
- [ ] SAINT+: AUC >= 0.83 trên ASSISTments
- [ ] Cross-dataset experiment: TVU data → significant improvement claim
- [ ] Basis cho **Paper 2 (KT paper)** hoàn thành draft

---

## SPRINT 8 (Tuần 15–16): Student Model Agent Integration

### 🎯 Mục Tiêu Sprint
Ghép KT models vào Student Model Agent chạy real-time với dữ liệu LMS.

### 🔨 Tasks Cụ Thể

**Task S8-01: Student Model Agent (Full)**
```python
# Module: agents/student_model_agent.py

from dataclasses import dataclass, field
from typing import Dict, List
import asyncio

@dataclass
class StudentProfile:
    """Hồ sơ học tập đầy đủ của một sinh viên"""
    user_id: str
    # Knowledge state (từ KT model)
    concept_mastery: Dict[str, float] = field(default_factory=dict)
    # Learning style (từ behavior analysis)
    learning_style: str = "unknown"  # visual/auditory/reading/kinesthetic
    # Engagement metrics
    current_engagement: float = 0.5
    avg_session_duration: float = 0.0
    preferred_time: str = "unknown"
    # Risk factors
    dropout_risk: float = 0.0
    # History
    completed_activities: List[str] = field(default_factory=list)
    weak_concepts: List[str] = field(default_factory=list)

class StudentModelAgent:
    """BDI Agent xây dựng và maintain Student Profile"""

    # BELIEFS
    beliefs: Dict[str, StudentProfile] = {}

    # DESIRES
    desires = ["accurate_knowledge_state", "detect_learning_style", "predict_dropout"]

    def __init__(self, kt_model, kg_client, lms_client):
        self.kt_model = kt_model    # AKT or SAINT+
        self.kg_client = kg_client  # Neo4j queries
        self.lms_client = lms_client

    async def update_on_event(self, event: dict):
        """INTENTION: Cập nhật profile khi có LMS event"""
        user_id = event["user_id"]
        event_type = event["type"]

        if event_type == "quiz_attempt":
            await self._update_knowledge_state(user_id, event)
        elif event_type == "video_watched":
            await self._update_engagement(user_id, event)
        elif event_type == "login":
            await self._update_activity_pattern(user_id, event)

    async def _update_knowledge_state(self, user_id: str, event: dict):
        """Chạy KT inference, update mastery scores"""
        history = await self.lms_client.get_interaction_history(user_id)
        mastery_scores = self.kt_model.predict(history)  # Dict[concept, float]

        # Update beliefs
        self.beliefs[user_id].concept_mastery = mastery_scores
        # Update KG
        for concept, score in mastery_scores.items():
            await self.kg_client.update_mastery(user_id, concept, score)
        # Identify weak concepts
        weak = [c for c, s in mastery_scores.items() if s < 0.6]
        self.beliefs[user_id].weak_concepts = weak

    async def get_profile(self, user_id: str) -> StudentProfile:
        if user_id not in self.beliefs:
            await self._initialize_profile(user_id)
        return self.beliefs[user_id]

    async def _predict_dropout_risk(self, user_id: str) -> float:
        """Early warning system"""
        features = self._extract_dropout_features(user_id)
        return self.dropout_model.predict_proba(features)[1]
```

### ✅ Definition of Done Sprint 8
- [ ] StudentModelAgent chạy real-time, update < 2 giây sau event
- [ ] Dropout prediction AUC >= 0.78
- [ ] Student Profile API endpoint hoạt động
- [ ] Load test: xử lý 100 concurrent students

---
---

# EPIC 4: Recommender System

---

## SPRINT 9 (Tuần 17–18): CF + CBF Baseline Recommenders

### 🎯 Mục Tiêu Sprint
Implement collaborative và content-based filtering, cold-start solution cơ bản.

### 📚 Lý Thuyết Phải Hiểu

**Matrix Factorization**
```
Bài toán: Điền vào ma trận User-Item (rỗng vì SV không rate hết)

SVD cơ bản:
  R ≈ U · Σ · V^T
  U: latent user factors (n_users × k)
  V: latent item factors (n_items × k)
  k: số latent dimensions (hyperparameter)

Implicit feedback (không có explicit ratings):
  - 1 = SV hoàn thành activity
  - 0 = SV không tương tác (nhưng không chắc là không thích)

  Dùng: ALS (Alternating Least Squares) cho implicit
  Library: implicit (pip install implicit)

Neural Collaborative Filtering (NCF):
  - Thay SVD bằng MLP
  - MLP học non-linear interactions
  - Thường tốt hơn MF đơn thuần
```

**Evaluation Split cho Education RecSys**
```
Khác với e-commerce:
  - Không dùng random split (vì temporal sequence quan trọng)
  - Dùng temporal split: train trên data cũ, test trên data mới

  Ví dụ:
    Train: Semester 1, 2
    Validation: Semester 3 (first half)
    Test: Semester 3 (second half)

  Metrics phù hợp cho education:
    - HR@10 (Hit Rate): có đề xuất đúng trong top 10?
    - NDCG@10: ranking quality
    - MRR (Mean Reciprocal Rank): rank của item đúng
    - Completion Rate Lift: SV có hoàn thành recommended items không?
```

### 🔨 Tasks Cụ Thể

**Task S9-01: CF với RecBole**
```python
# Module: recommender/cf_recommender.py

from recbole.quick_start import run_recbole
from recbole.config import Config
from recbole.data import create_dataset, data_preparation
from recbole.model.general_recommender import BPR, NeuMF, LightGCN

class CFRecommender:
    """Collaborative Filtering với nhiều models"""

    def __init__(self, model_name: str = "LightGCN"):
        self.model_name = model_name
        # LightGCN: tốt nhất cho implicit feedback education

    def train(self, interaction_data_path: str):
        config_dict = {
            "model": self.model_name,
            "dataset": "tvu_lms",
            "data_path": interaction_data_path,
            "USER_ID_FIELD": "user_id",
            "ITEM_ID_FIELD": "item_id",
            "RATING_FIELD": "completion",   # implicit: 1=completed
            "NEG_SAMPLING": {"uniform": 1},
            "epochs": 200,
            "train_batch_size": 4096,
            "eval_batch_size": 4096,
            "topk": [10, 20],
            "metrics": ["Recall", "NDCG", "Hit", "Precision", "MRR"]
        }
        result = run_recbole(model=self.model_name, config_dict=config_dict)
        return result

    def recommend(self, user_id: str, topk: int = 10) -> list:
        """Top-K activities cho sinh viên"""
        ...
```

**Task S9-02: Content-Based Filtering với PhoBERT**
```python
# Module: recommender/cbf_recommender.py

from transformers import AutoTokenizer, AutoModel
import torch
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

class PhoBERTContentRecommender:
    """CBF dựa trên embedding nội dung tiếng Việt"""

    def __init__(self):
        self.tokenizer = AutoTokenizer.from_pretrained("vinai/phobert-base-v2")
        self.model = AutoModel.from_pretrained("vinai/phobert-base-v2")
        self.item_embeddings = {}  # item_id → embedding

    def encode_item(self, text: str) -> np.ndarray:
        """Encode nội dung tài nguyên thành vector"""
        inputs = self.tokenizer(text, return_tensors="pt",
                                max_length=256, truncation=True, padding=True)
        with torch.no_grad():
            outputs = self.model(**inputs)
        # Dùng [CLS] token embedding
        return outputs.last_hidden_state[:, 0, :].numpy()

    def index_all_items(self, items_df):
        """Index toàn bộ tài nguyên trong LMS"""
        for _, row in items_df.iterrows():
            text = f"{row['title']} {row['description']} {row['learning_objectives']}"
            self.item_embeddings[row['item_id']] = self.encode_item(text)
        print(f"Indexed {len(self.item_embeddings)} items")

    def recommend_for_concept(self, concept_id: str, topk: int = 5) -> list:
        """Gợi ý items dạy một concept cụ thể"""
        concept_embedding = self.item_embeddings.get(f"concept_{concept_id}")
        similarities = {
            item_id: cosine_similarity(concept_embedding.reshape(1,-1),
                                       emb.reshape(1,-1))[0][0]
            for item_id, emb in self.item_embeddings.items()
        }
        return sorted(similarities, key=similarities.get, reverse=True)[:topk]
```

**Task S9-03: Cold-Start Module**
```python
# Module: recommender/cold_start.py

class ColdStartResolver:
    """Xử lý cold-start cho sinh viên mới"""

    def __init__(self, kg_client, popularity_recommender, cbf_recommender):
        self.kg = kg_client
        self.popular = popularity_recommender
        self.cbf = cbf_recommender

    async def resolve_new_student(self, user_id: str, onboarding_data: dict) -> list:
        """
        Chiến lược cho sinh viên mới (no history):
        1. Khảo sát ban đầu → estimate initial θ (IRT ability)
        2. Dùng KG để biết phải học gì trước
        3. Dùng popularity trong cohort (cùng ngành, năm)
        4. CBF dựa trên learning objectives người dùng tự chọn
        """
        # Step 1: Khảo sát 10 câu hỏi adaptive (CAT)
        initial_ability = await self._run_onboarding_assessment(user_id)

        # Step 2: KG-based starting point
        recommended_start_concepts = await self.kg.get_starting_concepts(
            course_id=onboarding_data["course_id"],
            ability_level=initial_ability
        )

        # Step 3: Popularity baseline
        popular_items = self.popular.get_popular_items(
            cohort=onboarding_data["cohort"],
            concept_ids=recommended_start_concepts
        )

        return popular_items[:10]
```

### ✅ Definition of Done Sprint 9
- [ ] LightGCN CF: NDCG@10 >= 0.65
- [ ] PhoBERT CBF: top-10 precision >= 0.55
- [ ] Cold-start resolution: first-visit recommendation < 3 giây
- [ ] A/B testing framework setup

---

## SPRINT 10 (Tuần 19–20): KG-Enhanced & Sequential Recommendation

### 🎯 Mục Tiêu Sprint
Implement Knowledge Graph-based RecSys và Sequential (SASRec) để đạt SOTA.

### 📚 Lý Thuyết Phải Hiểu

**Knowledge Graph Attention Network (KGAT)**
```
Tại sao KG giúp Recommendation?
  - CF: "Bạn A thích giống Bạn B → gợi ý cho A cái B thích"
  - KG-CF: "Bạn A học Vòng lặp → KG biết Tiếp theo là Mảng → gợi ý Mảng"
  - Giải quyết cold-start: dùng KG structure khi không có interaction

KGAT Architecture:
  1. KG Embedding Layer: học embedding cho entities & relations
  2. Attentive Embedding Propagation: truyền thông tin qua KG edges
     e_u = Σ (attention_weight * e_v) for v in N(u)
  3. Model Prediction: MLP(user_embed, item_embed) → score

RippleNet:
  - Propagate preference trên KG như sóng ripple
  - hop 1: items directly related to users' history
  - hop 2: items related to hop-1 items
  - ...
```

**SASRec (Self-Attentive Sequential Recommendation)**
```
Bài toán sequential: Given [item1, item2, ..., itemN], predict item(N+1)

SASRec = Transformer cho sequences:
  1. Item Embedding + Positional Embedding
  2. Multi-head Self-Attention (causal / left-to-right)
  3. Feed-Forward Network
  4. Output: probability distribution over items

Tại sao phù hợp cho education?
  - Sinh viên học theo trình tự: A → B → C
  - Trình tự có ý nghĩa (không random)
  - Attention học được: "sau khi học A và B, nên học C"
```

### 🔨 Tasks Cụ Thể

**Task S10-01: KGAT Implementation**
```python
# Module: recommender/kg_recommender.py
# Dùng DGL (Deep Graph Library)

import dgl
import torch
import torch.nn as nn

class KGATRecommender(nn.Module):
    """Knowledge Graph Attention Network"""

    def __init__(self, n_users, n_entities, n_relations, embed_dim=64, n_layers=3):
        super().__init__()
        self.entity_embed = nn.Embedding(n_entities, embed_dim)
        self.relation_embed = nn.Embedding(n_relations, embed_dim)
        self.user_embed = nn.Embedding(n_users, embed_dim)
        self.n_layers = n_layers
        # Attention layers
        self.layers = nn.ModuleList([
            KGATLayer(embed_dim) for _ in range(n_layers)
        ])

    def forward(self, kg_graph, user_ids, item_ids):
        # Propagate on KG
        entity_embeds = self.entity_embed.weight
        for layer in self.layers:
            entity_embeds = layer(kg_graph, entity_embeds, self.relation_embed.weight)
        # Score = dot product of user and item embeddings
        user_e = self.user_embed(user_ids)
        item_e = entity_embeds[item_ids]
        return (user_e * item_e).sum(-1)

class KGATLayer(nn.Module):
    def forward(self, g, entity_embed, relation_embed):
        # Compute attention weights
        # Propagate messages
        ...
```

**Task S10-02: SASRec cho Learning Sequences**
```python
# Module: recommender/sequential_recommender.py
# Dùng RecBole's SASRec

from recbole.model.sequential_recommender import SASRec as RecBoleSASRec

class SequentialLearningRecommender:
    """Sequential recommendation cho learning paths"""

    def __init__(self):
        config_dict = {
            "model": "SASRec",
            "dataset": "tvu_learning_sequences",
            "MAX_ITEM_LIST_LENGTH": 50,  # max items in sequence
            "hidden_size": 256,
            "inner_size": 256,
            "n_heads": 4,
            "n_layers": 2,
            "hidden_dropout_prob": 0.5,
            "attn_dropout_prob": 0.5,
            "hidden_act": "gelu",
            "layer_norm_eps": 1e-12,
            "epochs": 300,
        }
        self.config = config_dict

    def prepare_sequence_data(self, interactions_df):
        """
        Tạo sequences: [activity1, activity2, ..., activityN] theo temporal order
        Sorted by timestamp per user
        """
        sequences = (
            interactions_df
            .sort_values("timestamp")
            .groupby("user_id")["activity_id"]
            .apply(list)
            .reset_index()
        )
        return sequences
```

### ✅ Definition of Done Sprint 10
- [ ] KGAT: NDCG@10 >= 0.72 (improvement vs. CF baseline)
- [ ] SASRec: HR@10 >= 0.70 trên sequential evaluation
- [ ] KG-based cold-start: viable recommendations cho new students
- [ ] Ablation study: so sánh với/không có KG

---

## SPRINT 11 (Tuần 21–22): RL-Based Curriculum + Hybrid Fusion

### 🎯 Mục Tiêu Sprint
Implement Reinforcement Learning cho curriculum optimization và hybrid recommendation.

### 📚 Lý Thuyết Phải Hiểu

**Reinforcement Learning cho Education**
```
Formulation as MDP (Markov Decision Process):
  State (s)  = Student Profile (KT scores + engagement + history)
  Action (a) = Chọn activity/concept tiếp theo để học
  Reward (r) = Learning gain sau khi làm activity
               r = Σ(mastery_after - mastery_before) for affected concepts
  Policy (π) = Quy tắc chọn action tốt nhất cho mỗi state

POMDP (Partially Observable MDP):
  - Observable: quiz scores, time, completion
  - Hidden: true knowledge state (chỉ estimate được từ KT)
  → POMDP phù hợp hơn MDP cho bài toán này

Policy Optimization - PPO (Proximal Policy Optimization):
  - On-policy algorithm
  - Stable training
  - Hiệu quả với continuous state spaces
  - Dùng: Stable-Baselines3 (pip install stable-baselines3)
```

### 🔨 Tasks Cụ Thể

**Task S11-01: RL Environment**
```python
# Module: recommender/rl_curriculum.py

import gymnasium as gym
import numpy as np

class LearningPathEnv(gym.Env):
    """Gymnasium environment cho curriculum optimization"""

    def __init__(self, student_profiles, kg_client, kt_model):
        super().__init__()
        self.students = student_profiles
        self.kg = kg_client
        self.kt = kt_model

        # State: mastery scores for all concepts + engagement
        n_concepts = 200  # từ KG TVU
        self.observation_space = gym.spaces.Box(
            low=0, high=1,
            shape=(n_concepts + 5,),  # +5: engagement, completion_rate, time, etc.
            dtype=np.float32
        )

        # Action: chọn 1 trong N activities
        n_activities = 500
        self.action_space = gym.spaces.Discrete(n_activities)

    def reset(self, student_id: str):
        """Reset environment cho một sinh viên mới"""
        self.current_student = student_id
        self.current_state = self._get_state(student_id)
        self.episode_steps = 0
        return self.current_state, {}

    def step(self, action: int):
        """Sinh viên làm activity[action]"""
        activity_id = self.activity_list[action]

        # Simulate student doing the activity
        simulated_score = self._simulate_activity(
            student_id=self.current_student,
            activity_id=activity_id
        )

        # Update KT state
        new_mastery = self.kt.update(self.current_student, activity_id, simulated_score)

        # Reward = learning gain
        old_avg_mastery = np.mean(list(self.current_state["mastery"].values()))
        new_avg_mastery = np.mean(list(new_mastery.values()))
        reward = new_avg_mastery - old_avg_mastery

        # Penalty nếu activity quá dễ hoặc quá khó (out of ZPD)
        difficulty = self._get_activity_difficulty(activity_id)
        current_ability = old_avg_mastery
        if abs(difficulty - current_ability) > 0.3:  # outside ZPD
            reward -= 0.1

        self.current_state = self._get_state(self.current_student)
        done = self.episode_steps >= 14 * 7  # 1 semester
        return self.current_state, reward, done, False, {}

class RLCurriculumOptimizer:
    def __init__(self, env: LearningPathEnv):
        from stable_baselines3 import PPO
        self.model = PPO("MlpPolicy", env, verbose=1,
                         learning_rate=3e-4, n_steps=2048)

    def train(self, total_timesteps: int = 100_000):
        self.model.learn(total_timesteps=total_timesteps)

    def recommend(self, state: np.ndarray, topk: int = 5) -> list:
        action, _ = self.model.predict(state, deterministic=True)
        return [action]  # Mở rộng thành topk sau
```

**Task S11-02: Hybrid Fusion Layer**
```python
# Module: recommender/hybrid_recommender.py

class HybridRecommender:
    """
    Final score = α*CF + β*CBF + γ*KG + δ*KT_readiness + ε*RL_policy

    Trọng số (α, β, γ, δ, ε) được học qua Bayesian Optimization
    """

    def __init__(self, cf, cbf, kg_rec, kt_model, rl_policy):
        self.cf = cf
        self.cbf = cbf
        self.kg_rec = kg_rec
        self.kt = kt_model
        self.rl = rl_policy
        # Initial weights (sẽ được optimize)
        self.weights = {"cf": 0.25, "cbf": 0.20, "kg": 0.25, "kt": 0.20, "rl": 0.10}

    def optimize_weights(self, val_data):
        """Bayesian Optimization để tìm trọng số tối ưu"""
        from bayes_opt import BayesianOptimization

        def objective(cf_w, cbf_w, kg_w, kt_w):
            rl_w = 1 - cf_w - cbf_w - kg_w - kt_w
            if rl_w < 0: return -999
            temp_weights = {"cf": cf_w, "cbf": cbf_w, "kg": kg_w, "kt": kt_w, "rl": rl_w}
            ndcg = self._evaluate_with_weights(val_data, temp_weights)
            return ndcg

        optimizer = BayesianOptimization(
            f=objective,
            pbounds={"cf_w": (0, 0.5), "cbf_w": (0, 0.4),
                     "kg_w": (0, 0.5), "kt_w": (0, 0.4)}
        )
        optimizer.maximize(n_iter=50)
        best = optimizer.max["params"]
        self.weights = best
        print(f"Optimal weights: {self.weights}")

    def recommend(self, user_id: str, topk: int = 10) -> list:
        """Tổng hợp từ tất cả sources"""
        student_profile = self.student_agent.get_profile(user_id)

        # Get scores from each component
        cf_scores = self.cf.get_scores(user_id)
        cbf_scores = self.cbf.get_scores_for_weak_concepts(student_profile.weak_concepts)
        kg_scores = self.kg_rec.get_scores(user_id)
        kt_scores = self.kt.get_readiness_scores(user_id)  # readiness = 0.5 ± 0.15 of current
        rl_scores = self.rl.get_scores(student_profile.to_state_vector())

        # Weighted fusion
        final_scores = {}
        for item_id in self._get_all_candidate_items():
            final_scores[item_id] = (
                self.weights["cf"] * cf_scores.get(item_id, 0) +
                self.weights["cbf"] * cbf_scores.get(item_id, 0) +
                self.weights["kg"] * kg_scores.get(item_id, 0) +
                self.weights["kt"] * kt_scores.get(item_id, 0) +
                self.weights["rl"] * rl_scores.get(item_id, 0)
            )

        # Filter: không recommend đã hoàn thành
        final_scores = {k: v for k, v in final_scores.items()
                       if k not in student_profile.completed_activities}

        # Sort and return top-k
        return sorted(final_scores, key=final_scores.get, reverse=True)[:topk]
```

### ✅ Definition of Done Sprint 11
- [ ] RL environment stable, agent trains đến convergence
- [ ] Hybrid fusion: NDCG@10 >= 0.78 (tốt hơn bất kỳ single model)
- [ ] Weight optimization hoàn thành
- [ ] Basis cho **Paper 3 (RecSys paper)** draft hoàn thành

---
---

# EPIC 5: Multi-Agent Orchestration

---

## SPRINT 12 (Tuần 23–24): Orchestrator Agent + Agent Communication

### 🎯 Mục Tiêu Sprint
Kết nối tất cả agents thành hệ thống hoàn chỉnh với LangGraph.

### 📚 Lý Thuyết Phải Hiểu

**LangGraph**
```
LangGraph = framework xây dựng stateful multi-agent workflows

Concepts chính:
  StateGraph: đồ thị các trạng thái
  Nodes: mỗi bước xử lý (có thể là LLM call, tool call, agent call)
  Edges: điều kiện chuyển trạng thái
  Checkpointing: lưu trạng thái để resume

Ví dụ pipeline:
  student_login → [check_new_student?] → [cold_start] → [recommend]
                                       ↘ [update_KT] → [re_recommend]

State = shared memory giữa tất cả nodes
```

### 🔨 Tasks Cụ Thể

**Task S12-01: LangGraph Orchestration**
```python
# Module: agents/orchestrator.py

from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated
import operator

class SystemState(TypedDict):
    """Shared state giữa tất cả agents"""
    user_id: str
    event_type: str
    event_data: dict
    student_profile: dict       # từ StudentModelAgent
    recommendations: list       # từ RecommendationAgent
    kt_updated: bool
    alert_sent: bool
    messages: Annotated[list, operator.add]

class OrchestratorAgent:
    def __init__(self, student_agent, rec_agent, assessment_agent, monitoring_agent):
        self.student_agent = student_agent
        self.rec_agent = rec_agent
        self.assessment_agent = assessment_agent
        self.monitoring_agent = monitoring_agent
        self.graph = self._build_graph()

    def _build_graph(self) -> StateGraph:
        workflow = StateGraph(SystemState)

        # Nodes
        workflow.add_node("update_student_model", self._update_student_model)
        workflow.add_node("generate_recommendations", self._generate_recommendations)
        workflow.add_node("check_assessment_needed", self._check_assessment)
        workflow.add_node("send_alert", self._send_alert)
        workflow.add_node("generate_feedback", self._generate_nlg_feedback)

        # Edges với điều kiện
        workflow.set_entry_point("update_student_model")
        workflow.add_edge("update_student_model", "check_assessment_needed")
        workflow.add_conditional_edges(
            "check_assessment_needed",
            self._route_after_student_update,
            {
                "high_risk": "send_alert",
                "needs_assessment": "check_assessment_needed",
                "normal": "generate_recommendations"
            }
        )
        workflow.add_edge("generate_recommendations", "generate_feedback")
        workflow.add_edge("generate_feedback", END)
        workflow.add_edge("send_alert", "generate_recommendations")

        return workflow.compile(checkpointer=self._get_checkpointer())

    async def process_event(self, event: dict) -> dict:
        """Entry point: xử lý mọi LMS event"""
        initial_state = SystemState(
            user_id=event["user_id"],
            event_type=event["type"],
            event_data=event,
            student_profile={},
            recommendations=[],
            kt_updated=False,
            alert_sent=False,
            messages=[]
        )
        result = await self.graph.ainvoke(initial_state)
        return result

    def _route_after_student_update(self, state: SystemState) -> str:
        """Routing logic dựa trên student state"""
        profile = state["student_profile"]
        if profile.get("dropout_risk", 0) > 0.7:
            return "high_risk"
        if profile.get("assessment_due", False):
            return "needs_assessment"
        return "normal"
```

**Task S12-02: Human-in-the-Loop Interface**
```python
# Module: agents/hitl_interface.py
# Giảng viên có thể review + override AI decisions

class HumanInTheLoopInterface:
    """Interface cho giảng viên can thiệp vào AI decisions"""

    async def get_pending_reviews(self, teacher_id: str) -> list:
        """Lấy danh sách quyết định AI cần review"""
        return [
            {
                "case_id": "001",
                "student_id": "sv1001",
                "ai_recommendation": ["activity_X", "activity_Y"],
                "ai_reasoning": "Student weak in recursion...",
                "confidence": 0.65,  # thấp → cần review
                "teacher_action": None  # chưa xử lý
            }
        ]

    async def override_recommendation(
        self,
        case_id: str,
        teacher_override: list,
        teacher_note: str
    ):
        """Giảng viên override recommendation của AI"""
        # Log override để improve model sau này
        await self._log_override(case_id, teacher_override, teacher_note)
        # Update recommendation cho student
        await self._apply_override(case_id, teacher_override)
        # Feedback loop: cải thiện AI từ giảng viên override
        await self._update_training_data(case_id, teacher_override)
```

### ✅ Definition of Done Sprint 12
- [ ] LangGraph workflow xử lý 5 event types khác nhau chính xác
- [ ] HITL interface: giảng viên override < 3 clicks
- [ ] End-to-end test: event → recommendation trong < 3 giây
- [ ] Agent communication logs đầy đủ

---
---

# EPIC 6: LMS Integration + XAI

---

## SPRINT 13–14 (Tuần 25–28): Moodle Integration + Dashboard

### 🎯 Mục Tiêu Sprint
Deploy hệ thống tích hợp hoàn chỉnh với Moodle, dashboard cho SV và GV.

### 🔨 Tasks Cụ Thể

**Task S13-01: Moodle Plugin**
```php
<?php
// File: local/mas_adaptive/version.php
$plugin->version   = 2026010100;
$plugin->requires  = 2022112800;  // Moodle 4.1
$plugin->component = 'local_mas_adaptive';
$plugin->maturity  = MATURITY_STABLE;

// File: local/mas_adaptive/lib.php
function local_mas_adaptive_after_config() {
    // Hook vào mọi page load của Moodle
}

// File: local/mas_adaptive/classes/observer.php
class observer {
    // Listen to Moodle events
    public static function quiz_attempt_submitted(\mod_quiz\event\attempt_submitted $event) {
        $data = [
            'user_id'    => $event->userid,
            'quiz_id'    => $event->objectid,
            'score'      => $event->other['sumgrades'],
            'timestamp'  => $event->timecreated,
            'type'       => 'quiz_attempt'
        ];
        // Gửi event đến AI Platform qua HTTP
        $curl = new \curl();
        $curl->post("http://ai-platform:8000/events", json_encode($data));
    }

    public static function course_module_completion_updated($event) { ... }
    public static function user_loggedin($event) { ... }
}
```

**Task S14-01: Student Dashboard (React)**
```jsx
// File: dashboard/src/pages/StudentDashboard.tsx

const StudentDashboard = ({ userId }: { userId: string }) => {
  const { profile, recommendations, feedback } = useStudentData(userId);

  return (
    <div className="dashboard">
      {/* Section 1: Learning Progress */}
      <KnowledgeMap
        concepts={profile.concept_mastery}
        weakConcepts={profile.weak_concepts}
      />

      {/* Section 2: Today's Recommendations */}
      <RecommendationPanel
        items={recommendations}
        onItemClick={(item) => navigateToLMS(item.moodle_url)}
        explanations={recommendations.map(r => r.explanation)}
      />

      {/* Section 3: AI Feedback */}
      <FeedbackCard
        message={feedback.nlg_text}
        predictedGrade={feedback.predicted_final_grade}
        progressPercent={feedback.completion_rate}
      />

      {/* Section 4: Learning Path Visualization */}
      <LearningPathGraph
        path={profile.recommended_learning_path}
        completed={profile.completed_activities}
        current={profile.current_activity}
      />
    </div>
  );
};
```

### ✅ Definition of Done Sprint 13-14
- [ ] Moodle plugin capture 5+ event types
- [ ] Student dashboard live với real data
- [ ] Teacher dashboard: class overview + student alerts
- [ ] E2E integration test: Moodle event → dashboard update < 5s

---

## SPRINT 15–16 (Tuần 29–32): XAI + NLG Feedback Module

### 📚 Lý Thuyết Phải Hiểu

**SHAP (SHapley Additive Explanations)**
```
Shapley value (từ Game Theory):
  φ_i = Σ [|S|!(|N|-|S|-1)!/|N|!] * [v(S∪{i}) - v(S)]

  Ý nghĩa: Feature i đóng góp bao nhiêu vào prediction?
  - φ_i > 0: feature i tăng prediction
  - φ_i < 0: feature i giảm prediction
  - Σ(φ_i) = prediction - baseline

Với: pip install shap
```

### 🔨 Tasks Cụ Thể

**Task S15-01: SHAP Explanations cho KT**
```python
# Module: xai/kt_explainer.py

import shap
import numpy as np

class KTExplainer:
    """Giải thích tại sao KT model dự đoán P(mastery) = X"""

    def __init__(self, kt_model):
        self.model = kt_model
        self.explainer = shap.DeepExplainer(
            model=kt_model.pytorch_model,
            data=self._get_background_data()
        )

    def explain_prediction(self, user_id: str, concept_id: str) -> dict:
        """Trả về explanation cho một prediction"""
        input_sequence = self._get_user_sequence(user_id, concept_id)
        shap_values = self.explainer.shap_values(input_sequence)

        top_factors = self._extract_top_factors(shap_values, input_sequence)

        return {
            "prediction": float(self.model.predict_mastery(user_id, concept_id)),
            "top_positive": top_factors["positive"][:3],  # yếu tố giúp tăng
            "top_negative": top_factors["negative"][:3],  # yếu tố kéo giảm
            "shap_values": shap_values.tolist()
        }
```

**Task S16-01: NLG Feedback bằng LLM**
```python
# Module: xai/nlg_feedback.py

from langchain.prompts import ChatPromptTemplate
from langchain.chat_models import ChatOpenAI  # hoặc Vistral cho tiếng Việt

FEEDBACK_PROMPT = ChatPromptTemplate.from_template("""
Bạn là trợ lý học tập AI tại Đại học Trà Vinh. Hãy viết phản hồi học tập
cho sinh viên bằng tiếng Việt, thân thiện và khích lệ.

Thông tin sinh viên:
- Điểm yếu: {weak_concepts}
- Điểm mạnh: {strong_concepts}
- Tỷ lệ hoàn thành: {completion_rate:.0%}
- Điểm dự đoán cuối kỳ: {predicted_grade:.1f}/10
- Tài nguyên đề xuất: {top_recommendation}
- Lý do đề xuất: {recommendation_reason}

Viết phản hồi ngắn gọn (3-4 câu), format:
1. Nhận xét tổng thể (tích cực)
2. Điểm cần cải thiện + tài nguyên cụ thể
3. Dự đoán và động lực

Không đề cập đến "AI" hay "hệ thống máy tính".
""")

class NLGFeedbackGenerator:
    def __init__(self, llm_model: str = "gpt-4o-mini"):
        self.llm = ChatOpenAI(model=llm_model, temperature=0.7)
        self.chain = FEEDBACK_PROMPT | self.llm

    async def generate(self, student_data: dict) -> str:
        response = await self.chain.ainvoke(student_data)
        return response.content
```

### ✅ Definition of Done Sprint 15-16
- [ ] SHAP explanations cho top 10 recommendations
- [ ] NLG feedback tiếng Việt, coherent và helpful
- [ ] User study: 20 sinh viên đánh giá chất lượng explanation
- [ ] Explainability score >= 4.0/5.0 trong user study

---
---

# EPIC 7 & 8: Thí Nghiệm, Đánh Giá & Công Bố

---

## SPRINT 17 (Tuần 33–34): Full Experiment & Analysis

### 🎯 Mục Tiêu Sprint
Chạy thí nghiệm chính thức với 800+ sinh viên, phân tích toàn diện.

### 🔨 Tasks Cụ Thể

**Task S17-01: Statistical Analysis**
```python
# Module: evaluation/statistical_analysis.py

import scipy.stats as stats
import statsmodels.api as sm
import pandas as pd

class ExperimentAnalyzer:

    def primary_analysis(self, control_df, treatment_df):
        """
        Primary outcome: Normalized Learning Gain
        NLG = (post - pre) / (max - pre)
        """
        control_nlg = (control_df['post'] - control_df['pre']) / (10 - control_df['pre'])
        treatment_nlg = (treatment_df['post'] - treatment_df['pre']) / (10 - treatment_df['pre'])

        # Independent t-test
        t_stat, p_value = stats.ttest_ind(control_nlg, treatment_nlg)

        # Effect size (Cohen's d)
        pooled_std = np.sqrt((control_nlg.std()**2 + treatment_nlg.std()**2) / 2)
        cohens_d = (treatment_nlg.mean() - control_nlg.mean()) / pooled_std

        # ANCOVA (control for pre-test differences)
        combined_df = pd.concat([
            control_df.assign(group=0),
            treatment_df.assign(group=1)
        ])
        model = sm.OLS(combined_df['post'],
                      sm.add_constant(combined_df[['pre', 'group']])).fit()

        return {
            "control_nlg_mean": control_nlg.mean(),
            "treatment_nlg_mean": treatment_nlg.mean(),
            "t_statistic": t_stat,
            "p_value": p_value,
            "cohens_d": cohens_d,
            "significant": p_value < 0.05,
            "ancova_summary": model.summary()
        }

    def subgroup_analysis(self, merged_df):
        """Phân tích theo: giới tính, GPA ban đầu, ngành học"""
        subgroups = ["gender", "initial_gpa_quartile", "department"]
        results = {}
        for sg in subgroups:
            for group_val in merged_df[sg].unique():
                subset = merged_df[merged_df[sg] == group_val]
                results[f"{sg}={group_val}"] = self.primary_analysis(
                    subset[subset["group"] == 0],
                    subset[subset["group"] == 1]
                )
        return results

    def fairness_analysis(self, merged_df):
        """Kiểm tra hệ thống có fair với mọi nhóm sinh viên?"""
        from fairlearn.metrics import MetricFrame
        from sklearn.metrics import accuracy_score

        metric_frame = MetricFrame(
            metrics={"accuracy": accuracy_score},
            y_true=merged_df["actual_pass"],
            y_pred=merged_df["predicted_pass"],
            sensitive_features=merged_df[["gender", "department"]]
        )
        print(metric_frame.by_group)
        return metric_frame
```

---

## SPRINT 18 (Tuần 35–36): Paper Writing & System Finalization

### 🎯 Mục Tiêu Sprint
Finalize 2 papers, clean up code, documentation đầy đủ.

### 🔨 Tasks Cụ Thể

**Task S18-01: Paper Writing Guide**
```
Structure cho Paper 1 (System paper – Q1):
  Title: "MAS-LearnPath: A Multi-Agent System for Personalized
          Adaptive Learning in Vietnamese Higher Education"

  Abstract (250 words):
    1. Problem: one-size-fits-all LMS không hiệu quả
    2. Solution: Multi-agent system tích hợp KT + RecSys + AL
    3. Results: +X% learning gain, p<0.05, n=800
    4. Contribution: system + dataset + experiment

  1. Introduction (2 pages):
    - 2 Sigma problem (Bloom 1984)
    - Gap trong giáo dục VN
    - Đóng góp của bài báo (bullet points)

  2. Related Work (2 pages):
    - MAS in education
    - Knowledge Tracing evolution
    - Recommender Systems for learning
    - Khác với các công trình trước → novelty

  3. System Architecture (3 pages):
    - 6 agents overview
    - Knowledge Graph design
    - KT model (AKT)
    - Hybrid RecSys
    - Formal MAS specification

  4. Experiment (3 pages):
    - Dataset & subjects
    - Experimental design (RCT)
    - Evaluation metrics
    - Baseline comparisons

  5. Results (2 pages):
    - Learning gain comparison
    - RecSys performance
    - KT accuracy
    - User satisfaction

  6. Discussion (1 page):
    - Implications
    - Limitations
    - Future work

  7. Conclusion (0.5 page)
```

---

---
---

# EPIC 10: AI Self-Reflection & Digital Twin

> **Triết lý**: Chuyển hệ thống từ Automation (tự động) sang **Autonomous** (tự chủ) – tiêu chuẩn cao nhất trong AI nghiên cứu hiện đại.

---

## SPRINT 19 (Tuần 37–38): Critic Agent & Self-Reflection Loop

### 🎯 Mục Tiêu Sprint
Xây dựng CriticAgent tự đánh giá lộ trình, implement Self-Reflection Loop, tạo Confidence Score cho mọi recommendation.

### 📚 Lý Thuyết Phải Hiểu

**Constitutional AI (Anthropic, 2022)**
```
Nguyên tắc: AI tự phê bình theo bộ nguyên tắc (constitution) định sẵn
  1. Generate → đề xuất lộ trình
  2. Critique → tự hỏi: "Lộ trình này vi phạm nguyên tắc nào không?"
  3. Revise → chỉnh sửa dựa trên critique
  4. Output → lộ trình đã qua kiểm tra

Apply vào dự án:
  Constitution = Nguyên tắc sư phạm:
    P1: Không quá tải (workload ≤ ngưỡng cá nhân)
    P2: Không trùng lặp (similarity < threshold)
    P3: Tuân thủ Bloom's progression
    P4: Phù hợp với prerequisite graph trong KG
    P5: Đa dạng loại tài nguyên (video + text + quiz)
```

**Reflexion Framework (Shinn et al., NeurIPS 2023)**
```
Reflexion = LLM + Verbal Reinforcement Learning
  Actor  → thực hiện hành động (tạo path)
  Evaluator → đánh giá kết quả (critic)
  Self-Reflection  → sinh ra verbal feedback
  Memory → lưu reflection để dùng lại

Khác với RL truyền thống:
  KHÔNG cần gradient update
  Dùng ngôn ngữ tự nhiên làm "reward signal"
  Nhanh và interpretable
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S19-01 | Là hệ thống, tôi muốn tự kiểm tra lộ trình có quá tải không | HIGH | 13 |
| S19-02 | Là sinh viên, tôi muốn thấy độ tin cậy (confidence score) của lộ trình | HIGH | 8 |
| S19-03 | Là GS researcher, tôi muốn log self-reflection để dùng trong paper | HIGH | 5 |
| S19-04 | Là hệ thống, tôi muốn tự động refine khi confidence < threshold | MEDIUM | 8 |

### 🔨 Tasks Cụ Thể

**Task S19-01: CriticAgent Core**
```python
# Module: agents/critic_agent.py

from dataclasses import dataclass
from typing import List, Dict
import numpy as np

@dataclass
class CriticReport:
    """Báo cáo đánh giá của CriticAgent"""
    confidence_score: float          # 0.0 – 1.0
    overload_flag: bool              # True nếu quá tải
    redundancy_flag: bool            # True nếu có trùng lặp
    bloom_coherence_score: float     # 0.0 – 1.0, Bloom's progression
    prerequisite_violated: List[str] # Danh sách vi phạm prerequisite
    diversity_score: float           # 0.0 – 1.0, đa dạng tài nguyên
    suggestions: List[str]           # Gợi ý cải thiện cụ thể
    reflection_log: str              # Verbal reflection (dùng LLM)

class CriticAgent:
    """
    BDI Critic Agent tự đánh giá chất lượng learning path
    Implement Constitutional AI approach trong giáo dục
    """

    # BELIEFS: nguyên tắc sư phạm
    CONSTITUTION = {
        "max_daily_hours": 3.0,          # giờ/ngày tối đa
        "max_weekly_items": 15,          # activities/tuần
        "redundancy_threshold": 0.85,    # cosine similarity
        "bloom_jump_allowed": 1,         # chỉ được nhảy 1 level
        "min_diversity_types": 2,        # ít nhất 2 loại tài nguyên
    }

    def __init__(self, kg_client, embedding_model, llm_client):
        self.kg = kg_client
        self.embedder = embedding_model
        self.llm = llm_client

    async def critique(self, learning_path: List[dict], student_profile: dict) -> CriticReport:
        """
        INTENTION: Kiểm tra 5 tiêu chí và tạo báo cáo
        """
        # 1. Overload Check
        overload, overload_msg = await self._check_overload(learning_path, student_profile)

        # 2. Redundancy Check (dùng sentence embeddings)
        redundant, redundancy_msg = await self._check_redundancy(learning_path)

        # 3. Bloom's Taxonomy Coherence
        bloom_score, bloom_msg = self._check_bloom_progression(learning_path)

        # 4. Prerequisite Validation (qua KG)
        prereq_violations = await self._check_prerequisites(learning_path)

        # 5. Diversity Check
        diversity_score, diversity_msg = self._check_diversity(learning_path)

        # Tổng hợp confidence score
        confidence = self._compute_confidence(
            overload, redundant, bloom_score, prereq_violations, diversity_score
        )

        # Sinh reflection bằng LLM (tiếng Việt)
        reflection = await self._generate_reflection(
            confidence, [overload_msg, redundancy_msg, bloom_msg, diversity_msg]
        )

        return CriticReport(
            confidence_score=confidence,
            overload_flag=overload,
            redundancy_flag=redundant,
            bloom_coherence_score=bloom_score,
            prerequisite_violated=prereq_violations,
            diversity_score=diversity_score,
            suggestions=self._extract_suggestions(reflection),
            reflection_log=reflection
        )

    async def _check_overload(self, path: List[dict], profile: dict):
        total_duration_hours = sum(a.get("duration_min", 30) for a in path) / 60
        # Cá nhân hóa: sinh viên có engagement cao → ngưỡng cao hơn
        adjusted_max = self.CONSTITUTION["max_daily_hours"] * (1 + profile.get("engagement", 0.5) * 0.5)
        overloaded = total_duration_hours > adjusted_max * len(set(a["date"] for a in path))
        return overloaded, f"Tổng thời gian: {total_duration_hours:.1f}h (ngưỡng: {adjusted_max:.1f}h/ngày)"

    async def _check_redundancy(self, path: List[dict]):
        embeddings = [self.embedder.encode(a["description"]) for a in path]
        max_sim = 0.0
        for i in range(len(embeddings)):
            for j in range(i+1, len(embeddings)):
                sim = np.dot(embeddings[i], embeddings[j]) / (
                    np.linalg.norm(embeddings[i]) * np.linalg.norm(embeddings[j])
                )
                max_sim = max(max_sim, sim)
        flag = max_sim > self.CONSTITUTION["redundancy_threshold"]
        return flag, f"Max similarity: {max_sim:.2f} (ngưỡng: {self.CONSTITUTION['redundancy_threshold']})"

    def _check_bloom_progression(self, path: List[dict]):
        BLOOM_ORDER = ["remember", "understand", "apply", "analyze", "evaluate", "create"]
        bloom_levels = [BLOOM_ORDER.index(a.get("bloom_level", "remember")) for a in path]
        violations = sum(1 for i in range(1, len(bloom_levels))
                        if bloom_levels[i] - bloom_levels[i-1] > self.CONSTITUTION["bloom_jump_allowed"])
        score = max(0.0, 1.0 - violations * 0.2)
        return score, f"Bloom violations: {violations}"

    def _compute_confidence(self, overload, redundant, bloom_score, prereq_violations, diversity_score):
        score = 1.0
        if overload: score -= 0.25
        if redundant: score -= 0.20
        score -= (1.0 - bloom_score) * 0.20
        score -= min(len(prereq_violations) * 0.10, 0.25)
        score -= (1.0 - diversity_score) * 0.10
        return max(0.0, score)

    async def _generate_reflection(self, confidence: float, issues: List[str]) -> str:
        prompt = f"""
Bạn là chuyên gia sư phạm AI. Đánh giá lộ trình học sau với confidence={confidence:.0%}.
Các vấn đề phát hiện:
{chr(10).join(f'- {issue}' for issue in issues if issue)}

Viết nhận xét ngắn gọn bằng tiếng Việt (3-5 câu) và đề xuất cải thiện cụ thể."""
        return await self.llm.ainvoke(prompt)
```

**Task S19-02: Self-Reflection Loop tích hợp vào Orchestrator**
```python
# Module: agents/orchestrator_agent.py (bổ sung)

REFLECTION_THRESHOLD = 0.70  # confidence < 70% → refine
MAX_REFLECTION_ROUNDS = 3    # tối đa 3 vòng refine

async def generate_learning_path_with_reflection(
    orchestrator,
    user_id: str
) -> dict:
    """
    Self-Reflection Loop:
    1. Generate path (RecommendationAgent)
    2. Critique path (CriticAgent)
    3. If confidence < threshold → Refine → Go to 2
    4. Return final path + confidence report
    """
    student_profile = await orchestrator.student_agent.get_profile(user_id)
    reflection_history = []

    for round_num in range(MAX_REFLECTION_ROUNDS):
        # Generate
        path = await orchestrator.recommendation_agent.generate(
            student_profile,
            feedback=reflection_history[-1] if reflection_history else None
        )

        # Critique
        report = await orchestrator.critic_agent.critique(path, student_profile)
        reflection_history.append(report.reflection_log)

        # Log for research
        await orchestrator.logger.log_reflection(user_id, round_num, report)

        # Converged?
        if report.confidence_score >= REFLECTION_THRESHOLD:
            break

    return {
        "learning_path": path,
        "critic_report": report,
        "reflection_rounds": round_num + 1,
        "final_confidence": report.confidence_score
    }
```

**Task S19-03: Confidence Score UI Component**
```jsx
// dashboard/src/components/ConfidenceIndicator.tsx

const ConfidenceIndicator = ({ score, report }: { score: number, report: CriticReport }) => {
  const color = score >= 0.8 ? '#22c55e' : score >= 0.6 ? '#f59e0b' : '#ef4444';
  const label = score >= 0.8 ? 'Rất tin cậy' : score >= 0.6 ? 'Tin cậy vừa' : 'Cần xem xét';

  return (
    <div className="confidence-card">
      <CircularProgress value={score * 100} color={color} />
      <span style={{ color }}>{label} ({(score * 100).toFixed(0)}%)</span>
      {report.suggestions.length > 0 && (
        <Tooltip content={
          <ul>{report.suggestions.map(s => <li key={s}>{s}</li>)}</ul>
        }>
          <InfoIcon />
        </Tooltip>
      )}
    </div>
  );
};
```

### ✅ Definition of Done Sprint 19
- [ ] CriticAgent đánh giá đúng 5 tiêu chí sư phạm
- [ ] Self-Reflection Loop: confidence cải thiện ≥ 10% sau refine
- [ ] Confidence score hiển thị trên UI sinh viên
- [ ] Log reflection đầy đủ để dùng cho paper analysis
- [ ] Unit tests cho từng tiêu chí critic (≥ 95% coverage)

---

## SPRINT 22 (Tuần 43–44): Digital Twin Engine

### 🎯 Mục Tiêu Sprint
Xây dựng Bản sao số sinh viên có thể chạy what-if simulation, dự báo điểm và nguy cơ bỏ học với giải thích chi tiết.

### 📚 Lý Thuyết Phải Hiểu

**Digital Twin trong Giáo dục**
```
Digital Twin (DT) = bản sao kỹ thuật số cập nhật real-time
Trong vật lý: NASA dùng DT cho tàu vũ trụ
Trong giáo dục: DT = mô hình tính toán tái hiện quá trình học

Các thành phần của Student Digital Twin:
  1. KnowledgeState   = vector mastery P(Kt) từ KT model
  2. LearningVelocity = tốc độ học trung bình
  3. EngagementModel  = pattern tương tác với hệ thống
  4. ForgettingRate   = Ebbinghaus forgetting curve tham số hóa
  5. CognitiveFatigue = mô hình mệt mỏi nhận thức

Counterfactual Reasoning:
  "Nếu SV A học lộ trình B thay vì C, điểm sẽ thay đổi thế nào?"
  → Basis cho Counterfactual Learning research (Q1 papers)
```

**Monte Carlo Simulation trong Dự Báo Giáo Dục**
```
Muốn dự đoán P(pass | learning_path):
  Không thể test trực tiếp (không muốn cho SV "fail thử")
  → Dùng Monte Carlo:
  
  for i in range(1000):
    sampled_state = sample_from_posterior(student_twin)
    simulated_outcome = simulate_learning(sampled_state, path)
    outcomes.append(simulated_outcome)
  
  P(pass) = mean(outcomes > passing_grade)
  CI_95%  = percentile(outcomes, [2.5, 97.5])
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S22-01 | Là sinh viên, tôi muốn xem xác suất đậu cuối kỳ | HIGH | 13 |
| S22-02 | Là giảng viên, tôi muốn dự báo sớm SV nào có nguy cơ bỏ học | HIGH | 13 |
| S22-03 | Là nhà trường, tôi muốn chạy kịch bản "nếu thay đổi curriculum" | MEDIUM | 8 |
| S22-04 | Là researcher, tôi muốn validate DT với historical cohort data | HIGH | 8 |

### 🔨 Tasks Cụ Thể

**Task S22-01: Student Digital Twin Data Class**
```python
# Module: digital_twin/student_twin.py

from dataclasses import dataclass, field
from typing import Dict, Tuple
import numpy as np

@dataclass
class StudentDigitalTwin:
    """
    Bản sao số đầy đủ của một sinh viên
    Được cập nhật real-time từ LMS events
    """
    user_id: str

    # === Knowledge Components ===
    concept_mastery: Dict[str, float] = field(default_factory=dict)  # P(Kt) per concept
    knowledge_trajectory: list = field(default_factory=list)  # lịch sử mastery theo thời gian

    # === Learning Dynamics ===
    learning_velocity: float = 0.05          # tốc độ học trung bình (mastery gain/session)
    forgetting_rate: float = 0.02            # tỷ lệ quên theo ngày (Ebbinghaus)
    cognitive_load_tolerance: float = 0.7    # 0-1, ngưỡng chịu tải

    # === Behavior Patterns ===
    avg_session_duration_min: float = 45.0
    preferred_resource_types: Dict[str, float] = field(default_factory=dict)
    time_of_day_preference: Dict[str, float] = field(default_factory=dict)
    procrastination_index: float = 0.3      # 0=không, 1=nặng

    # === Risk Factors ===
    dropout_risk_weekly: Dict[int, float] = field(default_factory=dict)  # week → risk
    engagement_trend: float = 0.0           # +: tăng, -: giảm

    def apply_forgetting(self, days_since_last_study: float):
        """Áp dụng Ebbinghaus forgetting curve"""
        retention = np.exp(-self.forgetting_rate * days_since_last_study)
        self.concept_mastery = {
            c: m * retention for c, m in self.concept_mastery.items()
        }

    def clone(self) -> 'StudentDigitalTwin':
        """Tạo bản sao để simulation mà không ảnh hưởng twin gốc"""
        import copy
        return copy.deepcopy(self)
```

**Task S22-02: Monte Carlo Simulation Engine**
```python
# Module: digital_twin/simulation_engine.py

import numpy as np
from typing import List
from concurrent.futures import ThreadPoolExecutor

class SimulationEngine:
    """
    Chạy Monte Carlo simulation để dự báo kết quả học tập
    Input:  student_twin + learning_path_candidate
    Output: probability distribution của final grade
    """

    N_SIMULATIONS = 1000
    PASSING_GRADE = 5.0

    def simulate_learning_path(
        self,
        twin: 'StudentDigitalTwin',
        learning_path: List[dict],
        n_simulations: int = N_SIMULATIONS
    ) -> dict:
        """
        Chạy N simulations và trả về phân phối kết quả
        """
        outcomes = []

        with ThreadPoolExecutor(max_workers=8) as executor:
            futures = [executor.submit(self._single_simulation, twin.clone(), learning_path)
                      for _ in range(n_simulations)]
            outcomes = [f.result() for f in futures]

        outcomes = np.array(outcomes)

        return {
            "mean_grade": float(np.mean(outcomes)),
            "std_grade": float(np.std(outcomes)),
            "p_pass": float(np.mean(outcomes >= self.PASSING_GRADE)),
            "p_distinction": float(np.mean(outcomes >= 8.0)),
            "ci_95": (float(np.percentile(outcomes, 2.5)), float(np.percentile(outcomes, 97.5))),
            "grade_distribution": np.histogram(outcomes, bins=10, range=(0, 10))[0].tolist()
        }

    def _single_simulation(self, twin: 'StudentDigitalTwin', path: List[dict]) -> float:
        """Một simulation run với noise ngẫu nhiên"""
        current_mastery = dict(twin.concept_mastery)

        for activity in path:
            # Stochastic learning: có ngày học tốt, có ngày học kém
            learning_gain = np.random.normal(
                loc=twin.learning_velocity,
                scale=twin.learning_velocity * 0.3
            )
            concept = activity.get("target_concept")
            if concept:
                current_mastery[concept] = min(1.0,
                    current_mastery.get(concept, 0.0) + learning_gain
                )

            # Forgetting giữa các sessions
            days_gap = activity.get("days_from_previous", 1)
            if days_gap > 1:
                decay = np.exp(-twin.forgetting_rate * days_gap)
                current_mastery = {c: m * decay for c, m in current_mastery.items()}

        # Convert mastery → grade (domain-specific calibration)
        avg_mastery = np.mean(list(current_mastery.values())) if current_mastery else 0.5
        # Thêm noise do exam conditions
        exam_noise = np.random.normal(0, 0.5)
        grade = avg_mastery * 10 + exam_noise
        return float(np.clip(grade, 0, 10))

    def counterfactual_analysis(
        self,
        twin: 'StudentDigitalTwin',
        path_A: List[dict],
        path_B: List[dict]
    ) -> dict:
        """
        What-if: So sánh hai lộ trình khác nhau
        Trả về: P(A > B), expected grade difference
        """
        result_A = self.simulate_learning_path(twin, path_A)
        result_B = self.simulate_learning_path(twin, path_B)

        grade_diff = result_A["mean_grade"] - result_B["mean_grade"]

        return {
            "path_A_result": result_A,
            "path_B_result": result_B,
            "expected_grade_difference": grade_diff,
            "recommendation": "A" if grade_diff > 0 else "B",
            "confidence": abs(grade_diff) / 2.0  # normalize
        }
```

**Task S22-03: Dropout Prediction với Weekly Timeline**
```python
# Module: digital_twin/dropout_predictor.py

import torch
import torch.nn as nn

class WeeklyDropoutPredictor(nn.Module):
    """
    Dự đoán nguy cơ bỏ học theo từng tuần
    Input: student_twin features + course features + weekly engagement
    Output: P(dropout) cho mỗi tuần tiếp theo
    """

    def __init__(self, feature_dim: int = 32, n_weeks: int = 15):
        super().__init__()
        self.n_weeks = n_weeks
        self.lstm = nn.LSTM(feature_dim, 64, batch_first=True, num_layers=2)
        self.attention = nn.MultiheadAttention(64, num_heads=4, batch_first=True)
        self.dropout_head = nn.Sequential(
            nn.Linear(64, 32),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(32, 1),
            nn.Sigmoid()
        )

    def forward(self, weekly_features: torch.Tensor) -> torch.Tensor:
        lstm_out, _ = self.lstm(weekly_features)
        attn_out, _ = self.attention(lstm_out, lstm_out, lstm_out)
        dropout_probs = self.dropout_head(attn_out).squeeze(-1)
        return dropout_probs  # (batch, n_weeks)

    def predict_with_explanation(self, twin: 'StudentDigitalTwin') -> dict:
        """Trả về nguy cơ + giải thích theo từng tuần"""
        # SHAP explanation for each week's prediction
        import shap
        features = self._twin_to_features(twin)
        probs = self.forward(features)

        return {
            "weekly_dropout_risk": probs.detach().numpy().tolist(),
            "peak_risk_week": int(probs.argmax().item()) + 1,
            "overall_risk": float(probs.max().item()),
            "alert_required": float(probs.max().item()) > 0.6
        }
```

### ✅ Definition of Done Sprint 22
- [ ] Digital Twin cập nhật real-time với mỗi LMS event
- [ ] Monte Carlo simulation: 1000 runs trong < 5 giây
- [ ] P(pass) prediction tương quan ≥ 0.7 với actual outcomes (validation trên cohort cũ)
- [ ] Dropout prediction AUC ≥ 0.82 (weekly resolution)
- [ ] Counterfactual API: so sánh 2 lộ trình trong < 10 giây
- [ ] Privacy: Twin data không bao giờ rời khỏi server

---
---

# EPIC 11: Multimodal Intelligence

> **Triết lý**: Kiến thức không chỉ nằm trong text. Video, slide, và hành vi tương tác đều là tín hiệu học tập quý giá.

---

## SPRINT 20 (Tuần 39–40): Video & Slide Intelligence

### 🎯 Mục Tiêu Sprint
Xây dựng pipeline xử lý nội dung video bài giảng và slide, tự động tạo knowledge atoms và map vào Knowledge Graph.

### 📚 Lý Thuyết Phải Hiểu

**Automatic Speech Recognition (ASR) với Whisper**
```
OpenAI Whisper (2022):
  - Encoder-Decoder Transformer trained trên 680k giờ audio
  - Hỗ trợ 99 ngôn ngữ kể cả tiếng Việt (whisper-large-v3)
  - Word-level timestamps → biết từ được nói ở giây thứ mấy
  - Zero-shot: không cần fine-tune

Chunk Strategy:
  - Không chunk theo thời gian cố định (30 giây)
  - Chunk theo semantic boundaries (topic changes)
  - Dùng topic segmentation model (TextTiling hoặc C99)
  - Target: mỗi chunk = 1 knowledge atom (5-10 phút)
```

**CLIP (Contrastive Language-Image Pretraining)**
```
OpenAI CLIP (2021):
  - Train trên 400M image-text pairs
  - Image encoder + Text encoder → same embedding space
  - Zero-shot classification: không cần labeled data

Dùng trong dự án:
  - Slide image → CLIP → visual embedding
  - Combine với text embedding → multimodal embedding
  - Similarity search: tìm slides tương tự câu hỏi của SV
  - Tag slide content sang Bloom's level tự động
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S20-01 | Là content manager, tôi muốn tự động transcript video bài giảng | HIGH | 13 |
| S20-02 | Là SV, tôi muốn xem nội dung video được chunk theo chủ đề nhỏ | HIGH | 8 |
| S20-03 | Là content manager, tôi muốn tự động extract text từ slides PDF | HIGH | 5 |
| S20-04 | Là hệ thống, tôi muốn map video chunks và slides vào Knowledge Graph | HIGH | 8 |

### 🔨 Tasks Cụ Thể

**Task S20-01: Video Processing Pipeline**
```python
# Module: multimodal/video_processor.py

import whisper
from typing import List
import ffmpeg
import numpy as np

class VideoKnowledgeExtractor:
    """
    Pipeline: Video file → Knowledge Atoms
    Knowledge Atom = {text, timestamp_start, timestamp_end, concept_id, bloom_level}
    """

    def __init__(
        self,
        whisper_model: str = "large-v3",  # "medium" cho tiếng Anh, "large-v3" cho Việt
        language: str = "vi"
    ):
        self.model = whisper.load_model(whisper_model)
        self.language = language

    def process_video(self, video_path: str, course_id: str) -> List[dict]:
        """
        1. Extract audio from video
        2. Transcribe with word-level timestamps
        3. Segment into knowledge atoms
        4. Auto-tag Bloom level
        """
        # Step 1: Extract audio
        audio_path = self._extract_audio(video_path)

        # Step 2: Transcribe (với timestamps)
        result = self.model.transcribe(
            audio_path,
            language=self.language,
            word_timestamps=True,
            verbose=False
        )

        # Step 3: Semantic chunking
        segments = result["segments"]
        knowledge_atoms = self._semantic_chunk(segments)

        # Step 4: Enrich atoms
        for atom in knowledge_atoms:
            atom["course_id"] = course_id
            atom["bloom_level"] = self._predict_bloom(atom["text"])
            atom["embedding"] = self._encode_text(atom["text"])
            atom["thumbnail"] = self._extract_frame(video_path, atom["start_time"])

        return knowledge_atoms

    def _semantic_chunk(self, segments: list, min_duration_sec: int = 180) -> List[dict]:
        """
        Gộp segments nhỏ thành knowledge atoms có nghĩa
        Minimum 3 phút/atom để đủ nội dung
        """
        atoms = []
        current_atom = {"text": "", "start_time": None, "end_time": None}

        for seg in segments:
            if current_atom["start_time"] is None:
                current_atom["start_time"] = seg["start"]

            current_atom["text"] += " " + seg["text"]
            current_atom["end_time"] = seg["end"]

            # Detect topic change hoặc đủ thời gian
            duration = current_atom["end_time"] - current_atom["start_time"]
            if duration >= min_duration_sec and self._is_topic_boundary(seg["text"]):
                atoms.append(dict(current_atom))
                current_atom = {"text": "", "start_time": None, "end_time": None}

        if current_atom["text"]:  # flush remaining
            atoms.append(current_atom)

        return atoms

    def _extract_audio(self, video_path: str) -> str:
        audio_path = video_path.replace(".mp4", "_audio.wav")
        ffmpeg.input(video_path).output(audio_path, ar=16000, ac=1).run(overwrite_output=True)
        return audio_path

    def _is_topic_boundary(self, text: str) -> bool:
        """Đơn giản: detect nếu câu kết thúc bằng dấu hiệu chuyển chủ đề"""
        boundary_phrases = [
            "tiếp theo", "bây giờ chúng ta", "phần tiếp", "moving on", "next", "vấn đề thứ"
        ]
        return any(phrase in text.lower() for phrase in boundary_phrases)
```

**Task S20-02: Slide PDF Intelligence**
```python
# Module: multimodal/slide_processor.py

import fitz  # PyMuPDF
from PIL import Image
import pytesseract
import clip
import torch

class SlideKnowledgeExtractor:
    """Extract kiến thức từ slide PDF, tạo multimodal embeddings"""

    def __init__(self):
        self.clip_model, self.clip_preprocess = clip.load("ViT-B/32")

    def process_slides(self, pdf_path: str, course_id: str) -> List[dict]:
        """
        PDF → List of slide atoms với text + visual embedding
        """
        doc = fitz.open(pdf_path)
        slide_atoms = []

        for page_num, page in enumerate(doc):
            # Extract text (direct)
            text = page.get_text()

            # Extract image for visual understanding
            pix = page.get_pixmap(mat=fitz.Matrix(2, 2))  # 2x zoom
            img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)

            # CLIP visual embedding
            img_tensor = self.clip_preprocess(img).unsqueeze(0)
            with torch.no_grad():
                visual_embedding = self.clip_model.encode_image(img_tensor).numpy().flatten()

            # OCR cho slides chứa nhiều ảnh (diagram slides)
            if len(text.strip()) < 50:  # slide ít text → có thể là diagram
                text += pytesseract.image_to_string(img, lang='vie+eng')

            slide_atoms.append({
                "slide_number": page_num + 1,
                "text": text.strip(),
                "visual_embedding": visual_embedding.tolist(),
                "course_id": course_id,
                "type": "slide",
                "bloom_level": self._tag_bloom(text)
            })

        return slide_atoms

    def find_relevant_slides(self, query: str, slide_atoms: List[dict], top_k: int = 3) -> List[dict]:
        """Tìm slides liên quan đến câu hỏi của sinh viên"""
        # Encode query với CLIP text encoder
        text_token = clip.tokenize([query])
        with torch.no_grad():
            query_embedding = self.clip_model.encode_text(text_token).numpy().flatten()

        # Cosine similarity
        similarities = [
            np.dot(query_embedding, np.array(atom["visual_embedding"])) /
            (np.linalg.norm(query_embedding) * np.linalg.norm(atom["visual_embedding"]))
            for atom in slide_atoms
        ]
        top_indices = np.argsort(similarities)[-top_k:][::-1]
        return [slide_atoms[i] for i in top_indices]
```

**Task S20-03: Multimodal KG Import**
```python
# Sau khi có knowledge atoms từ video + slide
# Import vào Neo4j như một loại Activity đặc biệt

async def import_multimodal_to_kg(neo4j_driver, atoms: List[dict]):
    for atom in atoms:
        await neo4j_driver.execute_query("""
            MERGE (a:Activity {
                id: $id,
                type: $type,
                title: $title,
                start_time: $start_time,
                duration_min: $duration_min
            })
            SET a.bloom_level = $bloom,
                a.embedding  = $embedding
            WITH a
            MATCH (c:Concept {id: $concept_id})
            MERGE (a)-[:TEACHES]->(c)
        """,
            id=atom["id"],
            type=atom["type"],           # "video_chunk" | "slide"
            title=atom["title"],
            start_time=atom.get("start_time"),
            duration_min=atom.get("duration_min", 5),
            bloom=atom["bloom_level"],
            embedding=atom["embedding"],
            concept_id=atom.get("concept_id")
        )
```

### ✅ Definition of Done Sprint 20
- [ ] Whisper pipeline transcript video tiếng Việt với WER ≤ 15%
- [ ] Semantic chunking tạo atoms có độ dài 3-10 phút
- [ ] Slide PDF OCR + CLIP embedding hoạt động cho 100 slides test
- [ ] Tất cả atoms được import vào Neo4j KG
- [ ] Bloom auto-tagging accuracy ≥ 75%

---

## SPRINT 21 (Tuần 41–42): Learning Behavior Intelligence

### 🎯 Mục Tiêu Sprint
Capture và phân tích tín hiệu hành vi học tập từ browser để hiểu sâu về phong cách học và mức độ tập trung.

### 📚 Lý Thuyết Phải Hiểu

**Behavioral Signals trong E-Learning**
```
Nguồn tín hiệu (không cần camera, không vi phạm privacy):

  1. Dwell Time:
     - Thời gian dừng trên từng paragraph/section
     - Dwell > threshold → nội dung khó → cần giải thích thêm
     - Dwell < threshold → nội dung quá dễ hoặc đã biết

  2. Scroll Behavior:
     - Scroll speed: nhanh = lướt, chậm = đọc kỹ
     - Scroll back = review (hiểu chưa rõ)
     - Skip ratio = % nội dung bị skip

  3. Video Interaction:
     - Replay count per segment: replay nhiều = khó
     - Pause frequency: pause thường = đang ghi chép / suy nghĩ
     - Playback speed: 1.5x = quá dễ, 0.75x = khó
     - Skip forward: không hứng thú

  4. Copy-Paste Detection:
     - Copy text từ slide/video → capture để suggest related content
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S21-01 | Là hệ thống, tôi muốn capture dwell time và scroll behavior | HIGH | 13 |
| S21-02 | Là hệ thống, tôi muốn detect video interaction patterns | HIGH | 8 |
| S21-03 | Là DS, tôi muốn classify VARK learning style từ behavior | HIGH | 8 |
| S21-04 | Là GV, tôi muốn biết đoạn nào trong video khó với SV nhất | MEDIUM | 5 |

### 🔨 Tasks Cụ Thể

**Task S21-01: Browser Behavior Tracker (JavaScript SDK)**
```javascript
// File: dashboard/src/sdk/behavior-tracker.ts
// Nhúng vào tất cả trang học liệu trên Moodle

class BehaviorTracker {
  private sessionId: string;
  private userId: string;
  private buffer: BehaviorEvent[] = [];
  private flushInterval = 30000; // flush mỗi 30 giây

  constructor(userId: string) {
    this.userId = userId;
    this.sessionId = crypto.randomUUID();
    this.startTracking();
  }

  private startTracking() {
    // 1. Dwell Time Tracker
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.startTimer(entry.target.id);
        } else {
          const dwell = this.stopTimer(entry.target.id);
          this.buffer.push({
            type: 'dwell',
            element_id: entry.target.id,
            dwell_ms: dwell,
            timestamp: Date.now()
          });
        }
      });
    }, { threshold: 0.5 });

    document.querySelectorAll('[data-track]').forEach(el => observer.observe(el));

    // 2. Scroll Speed Tracker
    let lastScrollY = window.scrollY;
    let lastScrollTime = Date.now();
    window.addEventListener('scroll', () => {
      const now = Date.now();
      const dy = Math.abs(window.scrollY - lastScrollY);
      const dt = now - lastScrollTime;
      const speed_px_per_sec = (dy / dt) * 1000;

      this.buffer.push({ type: 'scroll', speed_px_per_sec, timestamp: now });
      lastScrollY = window.scrollY;
      lastScrollTime = now;
    }, { passive: true });

    // 3. Flush periodically
    setInterval(() => this.flush(), this.flushInterval);
    window.addEventListener('beforeunload', () => this.flush());
  }

  private async flush() {
    if (this.buffer.length === 0) return;
    const batch = [...this.buffer];
    this.buffer = [];
    await fetch('/api/behavior-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: this.userId, session_id: this.sessionId, events: batch })
    });
  }
}

// Video Tracker (cho Moodle VideoJS player)
class VideoInteractionTracker {
  private replays: Map<string, number> = new Map(); // segment → count

  attachToPlayer(videoElement: HTMLVideoElement, videoId: string) {
    videoElement.addEventListener('seeked', (e) => {
      const currentTime = videoElement.currentTime;
      const segment = Math.floor(currentTime / 60); // phút
      this.replays.set(`${videoId}_${segment}`, (this.replays.get(`${videoId}_${segment}`) || 0) + 1);

      tracker.log({ type: 'video_seek', video_id: videoId, to_time: currentTime });
    });

    videoElement.addEventListener('ratechange', () => {
      tracker.log({ type: 'playback_rate', rate: videoElement.playbackRate, video_id: videoId });
    });

    videoElement.addEventListener('pause', () => {
      tracker.log({ type: 'pause', time: videoElement.currentTime, video_id: videoId });
    });
  }
}
```

**Task S21-02: VARK Learning Style Classifier**
```python
# Module: multimodal/learning_style_classifier.py
# Detect learning style từ behavior signals (không cần survey)

from sklearn.ensemble import GradientBoostingClassifier
import pandas as pd

class VARKClassifier:
    """
    Phân loại phong cách học (VARK) từ hành vi:
    V (Visual)   → dwell nhiều trên hình ảnh, xem slide thường
    A (Auditory) → replay video, tốc độ chậm, ít đọc text
    R (Reading)  → dwell cao trên text, tốc độ đọc chậm
    K (Kinesthetic) → làm quiz nhiều, thích hands-on activities
    """

    FEATURES = [
        'avg_video_replay_rate',      # A
        'avg_playback_speed',         # A (thấp → A)
        'image_dwell_ratio',          # V
        'text_dwell_score',           # R
        'quiz_attempt_frequency',     # K
        'scroll_back_rate',           # R
        'slide_view_count',           # V
        'copy_paste_count',           # R
    ]

    def __init__(self):
        self.model = GradientBoostingClassifier(n_estimators=100, max_depth=4)

    def predict(self, behavior_features: dict) -> dict:
        """Trả về VARK probabilities"""
        X = pd.DataFrame([behavior_features])[self.FEATURES]
        proba = self.model.predict_proba(X)[0]
        labels = ["Visual", "Auditory", "Reading", "Kinesthetic"]
        return dict(zip(labels, proba.tolist()))

    def get_dominant_style(self, behavior_features: dict) -> str:
        proba = self.predict(behavior_features)
        return max(proba, key=proba.get)
```

**Task S21-03: Difficulty Heatmap cho Giảng Viên**
```python
# Module: multimodal/content_analytics.py

class ContentDifficultyAnalyzer:
    """
    Phân tích đoạn nào trong video/khóa học khó với sinh viên nhất
    → Dashboard cho giảng viên để cải thiện nội dung
    """

    def compute_video_difficulty_heatmap(
        self,
        video_id: str,
        behavior_db: BehaviorDatabase
    ) -> dict:
        replays = behavior_db.get_replay_counts(video_id)     # {minute: count}
        pauses = behavior_db.get_pause_counts(video_id)       # {minute: count}
        seek_backs = behavior_db.get_seekback_counts(video_id) # {minute: count}

        # Normalize và combine → difficulty score per minute
        all_minutes = sorted(set(replays) | set(pauses) | set(seek_backs))
        difficulty = {}
        for m in all_minutes:
            score = (
                replays.get(m, 0) * 0.5 +
                pauses.get(m, 0) * 0.3 +
                seek_backs.get(m, 0) * 0.2
            )
            difficulty[m] = score

        return {
            "video_id": video_id,
            "difficulty_by_minute": difficulty,
            "hardest_minutes": sorted(difficulty, key=difficulty.get, reverse=True)[:5],
            "avg_difficulty": sum(difficulty.values()) / max(len(difficulty), 1)
        }
```

### ✅ Definition of Done Sprint 21
- [ ] JS SDK tracking dwell time, scroll, video interactions
- [ ] Behavior events lưu vào database với latency < 1 giây
- [ ] VARK classifier accuracy ≥ 72% (cross-validate trên survey-labeled data)
- [ ] Difficulty heatmap hiển thị trên teacher dashboard
- [ ] SV được thông báo về phong cách học được phát hiện

---
---

# EPIC 12: Human-in-the-Loop & Ethical AI

> **Triết lý**: AI là trợ lý thông minh, giảng viên là người ra quyết định cuối cùng. Quyền riêng tư là nền tảng kiến trúc, không phải tính năng bổ sung.

---

## SPRINT 23 (Tuần 45–46): Teacher Control Center

### 🎯 Mục Tiêu Sprint
Xây dựng Teacher Control Center – nơi giảng viên can thiệp, gắn nhãn và "dạy lại" AI; implement RLHF-lite để cập nhật model từ feedback giảng viên.

### 📚 Lý Thuyết Phải Hiểu

**RLHF (Reinforcement Learning from Human Feedback)**
```
RLHF (Christiano et al., 2017 – InstructGPT paper):
  1. Collect human preferences: A tốt hơn B?
  2. Train Reward Model: học cách assign reward
  3. Fine-tune Policy với PPO: max expected reward

RLHF-lite cho dự án này (không cần PPO):
  1. Giảng viên rate/override recommendation
  2. Override data = preference pairs (AI path vs. Teacher path)
  3. DPO (Direct Preference Optimization – Rafailov 2023):
     - Không cần separate reward model
     - Trực tiếp fine-tune RecSys model trên preference pairs
     - Học từ: {prompt: student_context, chosen: teacher_path, rejected: ai_path}

Tần suất: Fine-tune mỗi 7 ngày khi có ≥ 10 samples mới
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S23-01 | Là GV, tôi muốn xem tất cả recommendations AI đang đề xuất cho lớp | HIGH | 8 |
| S23-02 | Là GV, tôi muốn override recommendation với 1 click và ghi lý do | HIGH | 13 |
| S23-03 | Là GV, tôi muốn gắn nhãn "tốt/không tốt" cho lộ trình AI đã tạo | HIGH | 8 |
| S23-04 | Là AI system, tôi muốn cải thiện từ feedback giảng viên mỗi tuần | HIGH | 13 |
| S23-05 | Là admin, tôi muốn xem AI đã cải thiện bao nhiêu % sau feedback | MEDIUM | 5 |

### 🔨 Tasks Cụ Thể

**Task S23-01: Teacher Control Center UI (React)**
```jsx
// dashboard/src/pages/TeacherControlCenter.tsx

const TeacherControlCenter = ({ teacherId }: { teacherId: string }) => {
  const { pendingReviews, classSummary, aiImprovement } = useTeacherData(teacherId);

  return (
    <div className="teacher-control-center">
      {/* Section 1: Class Overview */}
      <ClassOverviewPanel
        students={classSummary.students}
        atRiskCount={classSummary.at_risk_count}
        avgConfidence={classSummary.avg_ai_confidence}
      />

      {/* Section 2: Pending AI Reviews (confidence < 0.70) */}
      <ReviewQueue
        items={pendingReviews}
        onApprove={(caseId) => approveRecommendation(caseId)}
        onOverride={(caseId, newPath, reason) => overrideRecommendation(caseId, newPath, reason)}
        onAnnotate={(caseId, rating) => annotateRecommendation(caseId, rating)}
      />

      {/* Section 3: Batch Override (cho cả nhóm SV) */}
      <BatchOverridePanel
        studentGroups={classSummary.groups}
        onBatchOverride={(groupId, newPath) => batchOverride(groupId, newPath)}
      />

      {/* Section 4: AI Learning Progress */}
      <AIImprovementChart
        weeklyAccuracy={aiImprovement.weekly_accuracy}
        overrideCount={aiImprovement.total_overrides}
        improvementPercent={aiImprovement.improvement_vs_baseline}
      />
    </div>
  );
};

// Override Modal
const OverrideModal = ({ caseId, originalPath, onSubmit }) => {
  const [newPath, setNewPath] = useState(originalPath);
  const [reason, setReason] = useState('');
  const reasonOptions = [
    'Lộ trình quá khó với sinh viên này',
    'Có tài nguyên tốt hơn',
    'Thứ tự học chưa phù hợp',
    'Cần thêm bài tập thực hành',
    'Lý do khác...'
  ];

  return (
    <Modal title="Override AI Recommendation">
      <LearningPathEditor path={newPath} onChange={setNewPath} />
      <Select label="Lý do override" options={reasonOptions} onChange={setReason} />
      <Button onClick={() => onSubmit(caseId, newPath, reason)}>Xác nhận Override</Button>
    </Modal>
  );
};
```

**Task S23-02: Override Backend & Preference Collection**
```python
# Module: hitl/override_manager.py

from datetime import datetime
import asyncio

class OverrideManager:
    """
    Quản lý quá trình giảng viên override + thu thập preference data
    """

    def __init__(self, db, recommendation_agent, rlhf_trainer):
        self.db = db
        self.rec_agent = recommendation_agent
        self.rlhf_trainer = rlhf_trainer

    async def process_override(
        self,
        teacher_id: str,
        student_id: str,
        original_path: list,
        override_path: list,
        reason: str,
        rating: int = None  # 1-5 stars
    ) -> dict:
        """
        Xử lý một override action:
        1. Apply override cho student
        2. Log preference pair
        3. Check trigger RLHF training
        """
        # 1. Apply override
        await self._apply_override_to_student(student_id, override_path)

        # 2. Log preference pair
        preference_record = {
            "teacher_id": teacher_id,
            "student_id": student_id,
            "student_context": await self._get_student_context(student_id),
            "rejected_path": original_path,   # AI's path
            "chosen_path": override_path,      # Teacher's path
            "reason": reason,
            "rating": rating,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.db.preference_pairs.insert_one(preference_record)

        # 3. Trigger training nếu đủ data
        total_pairs = await self.db.preference_pairs.count_documents({})
        new_pairs_since_last_train = await self._count_new_pairs()
        if new_pairs_since_last_train >= 10:
            asyncio.create_task(self.rlhf_trainer.trigger_weekly_training())

        return {"status": "override_applied", "preference_logged": True}

    async def batch_override(
        self,
        teacher_id: str,
        student_ids: list,
        override_path: list,
        reason: str
    ) -> dict:
        """Override cho cả nhóm sinh viên cùng lúc"""
        results = await asyncio.gather(*[
            self.process_override(teacher_id, sid, [], override_path, reason)
            for sid in student_ids
        ])
        return {"overridden_count": len(results), "results": results}
```

**Task S23-03: RLHF-lite Training (DPO)**
```python
# Module: hitl/rlhf_trainer.py

class RLHFLiteTrainer:
    """
    Direct Preference Optimization (DPO) để fine-tune
    Recommendation model từ teacher preferences
    Không cần PPO, không cần separate reward model
    """

    def __init__(self, recommendation_model, db, beta: float = 0.1):
        self.model = recommendation_model
        self.db = db
        self.beta = beta  # DPO temperature
        self.training_log = []

    async def trigger_weekly_training(self):
        """Chạy mỗi 7 ngày hoặc khi đủ 10+ samples mới"""
        # 1. Load preference pairs
        pairs = await self.db.preference_pairs.find(
            {"used_in_training": {"$ne": True}}
        ).to_list(None)

        if len(pairs) < 10:
            return {"status": "insufficient_data", "pairs": len(pairs)}

        # 2. Format for DPO
        dpo_dataset = [
            {
                "prompt": self._format_student_context(p["student_context"]),
                "chosen": self._format_path(p["chosen_path"]),
                "rejected": self._format_path(p["rejected_path"])
            }
            for p in pairs
        ]

        # 3. DPO Loss: L = -E[log σ(β * log(π(chosen)/π_ref(chosen) - log(π(rejected)/π_ref(rejected))))]
        loss = self._compute_dpo_loss(dpo_dataset)
        self._update_model_weights(loss)

        # 4. Mark as used
        for p in pairs:
            await self.db.preference_pairs.update_one(
                {"_id": p["_id"]},
                {"$set": {"used_in_training": True}}
            )

        # 5. Log improvement
        improvement = await self._evaluate_improvement()
        self.training_log.append({
            "date": datetime.utcnow().isoformat(),
            "pairs_used": len(pairs),
            "improvement": improvement
        })

        return {"status": "training_complete", "improvement": improvement}
```

### ✅ Definition of Done Sprint 23
- [ ] Teacher dashboard: hiển thị pending reviews, batch override hoạt động
- [ ] Override API: apply < 2 giây, preference pair logged ngay lập tức
- [ ] RLHF-lite training tự động kích hoạt khi đủ ≥ 10 pairs
- [ ] Recommendation accuracy cải thiện ≥ 5% sau 30 overrides
- [ ] Explanation cho giảng viên: "Tại sao AI đề xuất lộ trình này?"
- [ ] IRB approval cho việc dùng teacher feedback data

---

## SPRINT 24 (Tuần 47–48): Federated Learning + XAI + Privacy

### 🎯 Mục Tiêu Sprint
Implement Federated Learning để bảo vệ quyền riêng tư, XAI conversational interface, và Student Privacy Dashboard.

### 📚 Lý Thuyết Phải Hiểu

**Federated Learning (McMahan et al., Google 2017 – FedAvg)**
```
Vấn đề với centralized learning:
  - Gom raw data về server trung tâm → vi phạm GDPR/quyền riêng tư SV
  - Single point of failure
  - Khó được phê duyệt IRB tại các trường

Federated Learning giải quyết:
  Round 1:
    Server → gửi global model M_0 cho tất cả clients (khoa)
    Client A (Khoa CNTT) → train trên data local → gửi Δw_A (gradient)
    Client B (Khoa Kinh tế) → train trên data local → gửi Δw_B
    Server → aggregate: M_1 = M_0 + η * (Δw_A + Δw_B) / 2  [FedAvg]
  Repeat...

  Raw data KHÔNG bao giờ rời khỏi mỗi khoa
  Chỉ model weights (gradients) được gửi → privacy preserved

Differential Privacy (DP) cho FL:
  Trước khi gửi gradient, thêm Gaussian/Laplace noise:
  Δw_noisy = Δw + N(0, σ²)
  Đảm bảo: không thể reconstruct raw data từ gradient
  Trade-off: nhiều noise → privacy cao hơn nhưng accuracy giảm
  Target: ε = 1.0 (DP budget)
```

**Explainable AI (XAI) + Conversational Interface**
```
XAI Stack trong dự án:
  1. Feature-level: SHAP
     → Tại sao predict P(mastery) = 0.73?
     → Feature contribution: quiz_score (+0.3), video_watch (+0.2), ...

  2. Example-level: Counterfactual
     → "Nếu bạn đã xem video thêm 30 phút, P(mastery) = 0.85"

  3. Rule-level: Decision Tree distillation
     → Đơn giản hóa black-box model thành rules
     → "Nếu quiz_score > 7 VÀ completion > 80% → đề xuất nội dung nâng cao"

  4. Natural Language Generation:
     → SHAP values → template/LLM → câu giải thích tiếng Việt tự nhiên
     → ChatBot interface: SV hỏi "Tại sao?" → nhận giải thích
```

### 📋 PBIs

| ID | User Story | Priority | Points |
|---|---|---|---|
| S24-01 | Là admin, tôi muốn model train mà không expose raw data của SV | HIGH | 13 |
| S24-02 | Là SV, tôi muốn hỏi "Tại sao AI gợi ý tôi học bài này?" | HIGH | 13 |
| S24-03 | Là SV, tôi muốn xem và kiểm soát dữ liệu AI lưu về tôi | HIGH | 8 |
| S24-04 | Là researcher, tôi muốn chứng minh hệ thống không bị bias | MEDIUM | 8 |

### 🔨 Tasks Cụ Thể

**Task S24-01: Federated Learning với Flower Framework**
```python
# Module: federated/fl_server.py

import flwr as fl
import numpy as np
from typing import Dict, List, Tuple

class MASLearningServer(fl.server.strategy.FedAvg):
    """
    Flower FL Server với Differential Privacy aggregation
    Mỗi FL client = 1 khoa/đơn vị trong trường
    """

    def __init__(self, dp_noise_multiplier: float = 1.1, dp_clip_norm: float = 1.0):
        super().__init__(
            fraction_fit=1.0,         # 100% clients tham gia mỗi round
            fraction_evaluate=1.0,
            min_fit_clients=2,        # Tối thiểu 2 khoa
            min_evaluate_clients=2,
            min_available_clients=2,
        )
        self.dp_noise_multiplier = dp_noise_multiplier
        self.dp_clip_norm = dp_clip_norm

    def aggregate_fit(
        self,
        server_round: int,
        results: List[Tuple],
        failures: List
    ):
        """FedAvg + Differential Privacy"""
        if not results:
            return None, {}

        # Standard FedAvg aggregation
        weights_results = [(fit_res.parameters, fit_res.num_examples)
                          for _, fit_res in results]
        aggregated = fl.common.ndarrays_to_parameters(
            self._fedavg_aggregate(weights_results)
        )

        # Apply DP noise to aggregated weights
        aggregated_with_dp = self._apply_differential_privacy(aggregated)

        metrics = {"round": server_round, "clients": len(results)}
        return aggregated_with_dp, metrics

    def _apply_differential_privacy(self, parameters):
        """Thêm Gaussian noise để đảm bảo ε-DP"""
        ndarrays = fl.common.parameters_to_ndarrays(parameters)
        noisy = [
            w + np.random.normal(0, self.dp_noise_multiplier * self.dp_clip_norm, w.shape)
            for w in ndarrays
        ]
        return fl.common.ndarrays_to_parameters(noisy)


# Module: federated/fl_client.py
class DepartmentFLClient(fl.client.NumPyClient):
    """
    FL Client chạy tại mỗi khoa/đơn vị
    Raw data của SV KHÔNG bao giờ rời khỏi client
    """

    def __init__(self, model, local_data):
        self.model = model
        self.local_data = local_data  # Chỉ có data của khoa mình

    def get_parameters(self, config):
        return self.model.get_weights()

    def fit(self, parameters, config):
        self.model.set_weights(parameters)  # Nhận global model
        # Train trên local data (chỉ trong phạm vi khoa)
        history = self.model.fit(
            self.local_data["X_train"],
            self.local_data["y_train"],
            epochs=config.get("local_epochs", 5),
            batch_size=32
        )
        return self.model.get_weights(), len(self.local_data["X_train"]), {}

    def evaluate(self, parameters, config):
        self.model.set_weights(parameters)
        loss, accuracy = self.model.evaluate(
            self.local_data["X_val"],
            self.local_data["y_val"]
        )
        return loss, len(self.local_data["X_val"]), {"accuracy": accuracy}


# Chạy FL:
# server: fl.server.start_server(server_address="0.0.0.0:8080", strategy=MASLearningServer())
# client: fl.client.start_numpy_client(server_address="server:8080", client=DepartmentFLClient(...))
```

**Task S24-02: Conversational XAI Interface**
```python
# Module: xai/conversational_xai.py

from langchain.prompts import ChatPromptTemplate

XAI_SYSTEM_PROMPT = """
Bạn là trợ lý học tập AI tại Đại học Trà Vinh.
Nhiệm vụ: Giải thích QUÁ TRÌNH AI đưa ra gợi ý học tập cho sinh viên
bằng ngôn ngữ đơn giản, sư phạm, KHÔNG dùng thuật ngữ kỹ thuật.

Bạn PHẢI:
- Giải thích dựa trên dữ liệu học tập của sinh viên
- Dùng logic sư phạm (không phải logic máy tính)
- Khích lệ sinh viên
- Đề xuất bước tiếp theo cụ thể
"""

class ConversationalXAI:
    """Chatbot giải thích tại sao AI đưa ra gợi ý cụ thể"""

    def __init__(self, llm, shap_explainer, kg_client, student_db):
        self.llm = llm
        self.shap = shap_explainer
        self.kg = kg_client
        self.db = student_db

    async def explain(
        self,
        user_id: str,
        question: str,
        recommendation_id: str
    ) -> str:
        """
        SV hỏi: "Tại sao tôi phải học bài Con trỏ ngay bây giờ?"
        Trả lời: câu giải thích tự nhiên bằng tiếng Việt
        """
        # 1. Lấy context
        student_profile = await self.db.get_profile(user_id)
        recommendation = await self.db.get_recommendation(recommendation_id)
        shap_values = self.shap.explain_recommendation(user_id, recommendation)

        # 2. Lấy KG context – tại sao concept này quan trọng?
        concept_id = recommendation.get("target_concept")
        prerequisites_of = await self.kg.get_concepts_requiring_this(concept_id)
        mastery = student_profile.concept_mastery.get(concept_id, 0)

        # 3. Build context cho LLM
        xai_context = {
            "student_name": student_profile.name,
            "recommended_activity": recommendation["title"],
            "concept": concept_id,
            "current_mastery_pct": f"{mastery*100:.0f}%",
            "top_shap_feature": shap_values["top_positive"][0],
            "unlocks_concepts": ", ".join(prerequisites_of[:3]),
            "student_question": question
        }

        prompt = f"""
{XAI_SYSTEM_PROMPT}

Context về sinh viên:
- Tên: {xai_context['student_name']}
- Đang được gợi ý: {xai_context['recommended_activity']}
- Mức độ nắm vững hiện tại: {xai_context['current_mastery_pct']}
- Yếu tố chính dẫn đến gợi ý này: {xai_context['top_shap_feature']}
- Học xong sẽ mở khóa: {xai_context['unlocks_concepts']}

Sinh viên hỏi: "{question}"

Viết câu trả lời bằng tiếng Việt (3-5 câu, thân thiện, dùng "bạn"):"""

        response = await self.llm.ainvoke(prompt)
        return response.content
```

**Task S24-03: Student Privacy Dashboard**
```jsx
// dashboard/src/pages/PrivacyDashboard.tsx

const PrivacyDashboard = ({ userId }) => {
  const { myData, dataUsage, privacyControls } = usePrivacyData(userId);

  return (
    <div className="privacy-dashboard">
      <h1>Dữ Liệu AI Của Bạn</h1>

      {/* Section 1: Xem dữ liệu AI lưu về bạn */}
      <DataViewer
        knowledgeState={myData.concept_mastery}
        learningStyle={myData.learning_style}
        dropoutRisk={myData.dropout_risk}
        behaviorSummary={myData.behavior_summary}
      />

      {/* Section 2: Kiểm soát dữ liệu */}
      <PrivacyControls
        controls={[
          { label: 'Cho phép phân tích hành vi duyệt web', key: 'behavior_tracking', value: privacyControls.behavior_tracking },
          { label: 'Cho phép dùng dữ liệu cải thiện mô hình', key: 'model_training', value: privacyControls.model_training },
          { label: 'Nhận thông báo từ AI', key: 'notifications', value: privacyControls.notifications }
        ]}
        onToggle={(key, val) => updatePrivacyControl(userId, key, val)}
      />

      {/* Section 3: Xóa dữ liệu */}
      <DataDeletionPanel
        onDeleteInteractions={() => deleteMyInteractions(userId)}
        onDeleteProfile={() => requestFullDeletion(userId)}
      />

      {/* Section 4: Audit log – AI đã làm gì với data của tôi */}
      <AuditLog events={dataUsage.events} />
    </div>
  );
};
```

**Task S24-04: Fairness Audit Module**
```python
# Module: ethics/fairness_audit.py

from fairlearn.metrics import MetricFrame, demographic_parity_difference
from sklearn.metrics import accuracy_score
import pandas as pd

class FairnessAuditor:
    """
    Kiểm tra hệ thống có đối xử công bằng với:
    - Giới tính (male/female)
    - Năm học (năm 1/2/3/4)
    - Khu vực (thành thị/nông thôn)
    - GPA nhóm (tiên tiến/trung bình/yếu)
    """

    def full_audit(
        self,
        predictions_df: pd.DataFrame,
        sensitive_features: list
    ) -> dict:
        """
        predictions_df cần có: y_true, y_pred, + các sensitive feature columns
        """
        results = {}

        for feature in sensitive_features:
            mf = MetricFrame(
                metrics={
                    "accuracy": accuracy_score,
                    "recommendation_coverage": self._coverage_metric
                },
                y_true=predictions_df["y_true"],
                y_pred=predictions_df["y_pred"],
                sensitive_features=predictions_df[feature]
            )

            dpd = demographic_parity_difference(
                predictions_df["y_true"],
                predictions_df["y_pred"],
                sensitive_features=predictions_df[feature]
            )

            results[feature] = {
                "by_group": mf.by_group.to_dict(),
                "overall": mf.overall.to_dict(),
                "demographic_parity_difference": dpd,
                "fair": abs(dpd) < 0.1  # threshold: DPD < 10%
            }

        return results

    def generate_fairness_report(self, audit_results: dict) -> str:
        """Tạo báo cáo fairness để đưa vào paper"""
        pass
```

### ✅ Definition of Done Sprint 24
- [ ] FL server + 2 FL clients (mock) chạy ổn định qua 10 rounds
- [ ] DP guarantee: ε ≤ 1.0 được kiểm chứng với dp_accounting library
- [ ] Conversational XAI: SV nhận câu trả lời coherent, không có thuật ngữ kỹ thuật
- [ ] Privacy Dashboard: SV có thể xem, chỉnh sửa và xóa data của mình
- [ ] Fairness Audit: DPD < 0.10 cho tất cả sensitive groups
- [ ] Documentation GDPR compliance đầy đủ

---
---

# TÓM TẮT SCRUM BACKLOG V2.0

## Product Backlog Summary (Updated)

| Epic | Sprints | Story Points | Key Output | Giá Trị Khoa Học |
|---|---|---|---|---|
| Nền tảng NC | 1–3 | 58 | Literature review, Architecture, Data pipeline | — |
| Knowledge Graph | 4–5 | 37 | Neo4j KG, Embeddings, API | — |
| Knowledge Tracing | 6–8 | 56 | BKT→AKT→SAINT+, Student Agent | Paper 2 (KT, Q2) |
| Recommender System | 9–11 | 72 | CF+CBF+KG+Sequential+RL+Hybrid | Paper 3 (RecSys, Q2) |
| Multi-Agent | 12–13 | 40 | LangGraph orchestration | Paper 1 (System, Q1) |
| LMS Integration | 14–15 | 45 | Moodle plugin, Dashboard | Triển khai thực tế |
| XAI + NLG | 16 | 25 | SHAP, LIME, NLG Feedback | Paper 4 (XAI, Q2) |
| Thí nghiệm | 17 | 30 | RCT, Statistical analysis | Empirical evidence |
| Công bố | 18 | 20 | 2 papers drafted | — |
| **🆕 AI Self-Reflection & Digital Twin** | **19, 22** | **67** | Critic Agent, Digital Twin, Simulation Engine | **Paper 5 (Constitutional AI + DT, Q1)** |
| **🆕 Multimodal Intelligence** | **20–21** | **55** | Video/Slide processor, Behavior Tracker, VARK | **Paper 6 (Multimodal Learning, Q1)** |
| **🆕 Human-in-Loop & Ethical AI** | **23–24** | **82** | HITL Dashboard, FL, XAI Chat, Privacy | **Paper 7 (Ethical AI + FL, Q1)** |
| **TOTAL** | **24 Sprints** | **587 pts** | **Full System V2 + 7 Papers** | **3 Q1 + 4 Q2 target** |

## Sprint Sequencing V2 (Sprint 19–24)

```
Sprint 19: Critic Agent & Self-Reflection  ← sau Sprint 12 (Multi-Agent done)
Sprint 20: Video & Slide Intelligence      ← có thể song song với Sprint 15
Sprint 21: Learning Behavior Intelligence  ← song song với Sprint 16
Sprint 22: Digital Twin Engine             ← sau Sprint 19 + Sprint 8 (KT Model done)
Sprint 23: Teacher Control Center (HITL)   ← sau Sprint 14 (Dashboard cơ bản done)
Sprint 24: Federated Learning + XAI        ← sau Sprint 23
```

## New Tech Stack Additions

| Thành Phần Mới | Công Nghệ | Epic |
|---|---|---|
| Video Transcription | OpenAI Whisper large-v3 | EPIC 11 |
| Multimodal Embedding | OpenAI CLIP ViT-B/32 | EPIC 11 |
| PDF/Slide Processing | PyMuPDF + pytesseract | EPIC 11 |
| Behavior Tracking | Custom JS SDK (IntersectionObserver) | EPIC 11 |
| LLM Self-Reflection | GPT-4o / VinaLLM (Constitutional AI) | EPIC 10 |
| Digital Twin Simulation | NumPy Monte Carlo | EPIC 10 |
| HITL Fine-tuning | DPO (Direct Preference Optimization) | EPIC 12 |
| Federated Learning | **Flower (flwr)** framework | EPIC 12 |
| Differential Privacy | **dp_accounting** library (Google) | EPIC 12 |
| Conversational XAI | SHAP + LangChain + GPT-4o | EPIC 12 |
| Fairness Auditing | **fairlearn** library | EPIC 12 |

## Đường Tới 7 Publications

```
BKT+DKT+AKT+SAINT+                → Paper 2 (KT survey+experiment, Q2)
KGAT + Hybrid RecSys               → Paper 3 (RecSys, Q2)
Full MAS + RCT n=1000              → Paper 1 (System paper, Q1)
XAI SHAP + NLG user study          → Paper 4 (XAI in Education, Q2)
Critic Agent + Constitutional AI   → Paper 5 (Autonomous AI Edu, Q1) ★
Multimodal + VARK Detection        → Paper 6 (Multimodal Learning, Q1) ★
FL + DPO + Privacy Dashboard       → Paper 7 (Ethical AI, Q1) ★
TVU Dataset release (anonymized)   → Data paper (Citation magnet)

★ = papers mới nhờ 5 tính năng nâng cao – tất cả Q1 target
```

---
*SCRUM BACKLOG v2.0 | 26/04/2026 | Đại Học Trà Vinh – Multi-Agent LMS Research*
*Nâng cấp: Thêm EPIC 10, 11, 12 | Sprint 19–24 | 5 tính năng nâng cao | Target 7 publications*
