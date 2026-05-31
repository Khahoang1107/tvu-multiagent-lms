# 📚 TÀI LIỆU KIẾN TRÚC AGENT – TVU Multi-Agent LMS
## Luồng hoạt động + Trạng thái triển khai từng Agent

> **Cập nhật:** 19/5/2026 | **Tổng:** 9 agents | **Đã có logic thật:** 2/9

---

## 🗺️ TỔNG QUAN LUỒNG HOẠT ĐỘNG

```
                    [LMS Event / API Request]
                            │
                            ▼
              ┌─────────────────────────┐
              │   ORCHESTRATOR AGENT    │  ← Điều phối toàn bộ
              │   (LangGraph workflow)  │
              └──┬──────────┬───────────┘
                 │          │
        ┌────────▼──┐   ┌───▼──────────────────┐
        │  STUDENT  │   │    ASSESSMENT AGENT   │
        │  MODEL    │   │    (IRT + CAT)        │
        │  AGENT    │   └───────────────────────┘
        │ (BKT/DKT) │          │ AbilityUpdated
        └────┬──────┘          │
             │ StudentStateUpdated
             ▼
    ┌──────────────────┐
    │  RECOMMENDATION  │──→ hỏi CONTENT AGENT tìm tài liệu
    │  AGENT           │
    └────────┬─────────┘
             │ RecommendationsGenerated
             ▼
    ┌──────────────────┐
    │  CRITIC AGENT    │  ← Kiểm tra chất lượng gợi ý
    └────────┬─────────┘
             │ quality_score >= 0.7?
             ├── YES → deliver cho SV
             └── NO  → refine (tối đa 3 lần)
                            │
                ┌───────────▼───────────┐
                │  DIGITAL TWIN AGENT   │  ← Simulate path tốt nhất
                └───────────────────────┘
                            │
                ┌───────────▼───────────┐
                │  MONITORING AGENT     │  ← Theo dõi + alert
                └───────────────────────┘
                ┌───────────────────────┐
                │  MULTIMODAL AGENT     │  ← Video/Slide processing
                └───────────────────────┘
```

---

## 📋 TRẠNG THÁI TRIỂN KHAI

| # | Agent | File | Size | Trạng thái | Việc còn thiếu |
|---|-------|------|------|-----------|----------------|
| 1 | Student Model | `agents/student_model/agent.py` | 20KB | ✅ **HOÀN CHỈNH** | — |
| 2 | Content Agent | `agents/content/agent.py` | 13KB | ⚠️ **CÒN THIẾU** | Pinecone chưa test |
| 3 | Recommendation | `agents/recommendation/agent.py` | 8KB | ⚠️ **PLACEHOLDER** | Dùng mock data |
| 4 | Orchestrator | `agents/orchestrator/agent.py` | 508B | ❌ **CHỈ SKELETON** | Cần viết LangGraph |
| 5 | Critic | `agents/critic/agent.py` | — | ❌ **KHÔNG CÓ** | Cần tạo từ đầu |
| 6 | Assessment | `agents/assessment/agent.py` | 504B | ❌ **CHỈ SKELETON** | Cần IRT + CAT |
| 7 | Digital Twin | `agents/digital_twin/` | — | ❌ **KHÔNG CÓ** | Cần tạo từ đầu |
| 8 | Monitoring | `agents/monitoring/agent.py` | 504B | ❌ **CHỈ SKELETON** | Cần alert rules |
| 9 | Multimodal | `agents/multimodal/` | — | 🔵 **OPTIONAL** | Phase sau |

---

## 1️⃣ STUDENT MODEL AGENT ✅

**File:** `agents/student_model/agent.py` (20KB – hoàn chỉnh nhất)

### Chức năng
> Theo dõi P(mastery) của từng sinh viên cho từng kỹ năng (Learning Outcome)

### Luồng hoạt động
```
[INPUT EVENT]  submission_graded
               {student_id: 1001, item_id: "soa_asgn_demo", score: 3, max_score: 10}
                    │
                    ▼ perceive()
         _pending_intentions.append(UPDATE_MASTERY)
                    │
                    ▼ reason()
         return ["UPDATE_MASTERY"]
                    │
                    ▼ act() → _update_mastery()
         │
         ├── _fetch_sequences(student_id=1001)
         │   SQL: SELECT user_id, lo_id, correct, order_id
         │        FROM submissions JOIN course_items JOIN learning_outcomes
         │   → DataFrame 1080 rows
         │
         ├── _compute_state(student_id, sequences)
         │   → kt_model.get_mastery_table(sequences)
         │   → skill_mastery = {"soa_LO1": 0.75, "soa_LO2": 0.28, "soa_LO3": 0.15}
         │   → at_risk_skills = ["soa_LO2", "soa_LO3"]  ← p < 0.40
         │   → risk_level = "HIGH"
         │
         ├── _save_state_to_db(state)
         │   → UPSERT vào student_mastery_states
         │
         └── _publish_to_redis("StudentStateUpdated", state.to_dict())
             → Redis channel: "student_model_events"

[OUTPUT EVENT] StudentStateUpdated
               {student_id: 1001, skill_mastery: {...}, risk_level: "HIGH",
                at_risk_count: 2, at_risk_skills: ["soa_LO2", "soa_LO3"]}
```

### Hàm quan trọng
| Hàm | Input | Output |
|-----|-------|--------|
| `perceive(event)` | dict event | lưu vào `_pending_intentions` |
| `reason()` | — | list intention types |
| `act(intentions)` | list str | list AgentMessage |
| `_compute_state()` | student_id, DataFrame | StudentState |
| `get_student_state_sync()` | student_id | StudentState |
| `get_all_states_sync()` | — | Dict[id→StudentState] |

### Còn thiếu
- [ ] `days_inactive` chưa được tính (cần join `activity_completion.viewed_at`)
- [ ] Forgetting curve (Ebbinghaus) chưa có

---

## 2️⃣ CONTENT AGENT ⚠️

**File:** `agents/content/agent.py` (13KB – có logic nhưng chưa test Pinecone)

### Chức năng
> Index 31 course_items lên Pinecone; tìm kiếm tài liệu theo LO và Bloom level

### Luồng hoạt động
```
[GIAI ĐOẠN 1 – INDEXING] (1 lần khi khởi động)
  PostgreSQL course_items (31 rows)
    │
    ▼ embed title + lo_ids bằng text-embedding-3-small
    │  "Slide bài giảng SOA" → vector[1536]
    │
    ▼ upsert vào Pinecone (index: tvu-content-index)
    │  metadata: {lo_id, bloom_level, item_type, difficulty}
    │
  ✅ 31 vectors ready

[GIAI ĐOẠN 2 – SEARCH] (khi Rec Agent yêu cầu)
[INPUT EVENT]  search_content
               {skill_id: "soa_LO2", bloom_level: "apply", top_k: 5}
                    │
                    ▼ perceive() → SEARCH_CONTENT
                    │
                    ▼ _search_pinecone(query, filter)
                    │  query = "soa_LO2 apply"
                    │  filter = {lo_id: "soa_LO2", bloom_level: "apply"}
                    │  → cosine similarity → top-5 items
                    │
[OUTPUT EVENT] ContentFound
               {skill_id: "soa_LO2",
                content: [
                  {item_id: "soa_slide_all", title: "Slide SOA", similarity: 0.92},
                  {item_id: "soa_asgn_demo", title: "Demo RESTful", similarity: 0.88},
                ]}
```

### Hàm quan trọng
| Hàm | Input | Output |
|-----|-------|--------|
| `index_all_items()` | — | 31 vectors trên Pinecone |
| `search(query, filter)` | str, dict | List[ContentItem] |
| `perceive(event)` | dict | lưu pending |
| `act(intentions)` | list | AgentMessage |

### ❌ Còn thiếu
- [ ] Chưa chạy test Pinecone thực tế (31 vectors)
- [ ] `search_by_lo()` chưa verify filter hoạt động
- [ ] Chưa có fallback sang FAISS nếu Pinecone lỗi

---

## 3️⃣ RECOMMENDATION AGENT ⚠️

**File:** `agents/recommendation/agent.py` (8KB – có cấu trúc, dùng placeholder data)

### Chức năng
> Nhận StudentState → tìm skill yếu → gọi Content Agent → sắp xếp → top-5 gợi ý

### Luồng hoạt động
```
[INPUT EVENT]  StudentStateUpdated (từ Student Model Agent)
               {student_id: 1001, at_risk_skills: ["soa_LO2"], skill_mastery: {...}}
                    │
                    ▼ perceive() → RECOMMEND_FOR_STUDENT
                    │
                    ▼ _recommend_for_student()
                    │
                    ├── at_risk_skills = ["soa_LO2", "soa_LO3"]
                    │
                    ├── [THIẾU] Gọi Content Agent lấy real items
                    │   Hiện tại: tạo placeholder items
                    │   Cần: gọi ContentAgent.search(skill_id="soa_LO2")
                    │
                    ├── [THIẾU] Rank theo Bloom level + difficulty
                    │   mastery=0.28 → ưu tiên "easy" và "remember/understand"
                    │   mastery=0.50 → ưu tiên "medium" và "apply"
                    │
                    └── Trả top-5 ContentRecommendation

[OUTPUT EVENT] RecommendationsGenerated
               {student_id: 1001, recommendations: [...], count: 5}
```

### Hàm quan trọng
| Hàm | Input | Output |
|-----|-------|--------|
| `perceive(event)` | dict | lưu pending |
| `_recommend_for_student(ctx)` | dict | list AgentMessage |
| `_get_recommendations(ctx)` | dict | list AgentMessage |

### ❌ Còn thiếu (QUAN TRỌNG)
- [ ] **`_query_content_agent(skill_id)`** – gọi Content Agent thật (hiện dùng placeholder)
- [ ] **`_rank_by_difficulty(items, mastery)`** – sắp xếp dễ→khó
- [ ] **`_filter_by_bloom(items, mastery)`** – lọc theo Bloom level phù hợp
- [ ] **`_filter_already_completed(items, student_id)`** – loại bỏ đã xem
- [ ] Kết nối Redis để nhận event thật

---

## 4️⃣ ORCHESTRATOR AGENT ❌

**File:** `agents/orchestrator/agent.py` (508B – chỉ là skeleton trống)

> **Lưu ý:** Có file `orchestrator_parallel.py` (19KB) – đây là bản thử nghiệm cũ

### Chức năng
> Điều phối toàn bộ workflow bằng LangGraph StateGraph

### Luồng hoạt động CẦN IMPLEMENT
```
[INPUT]  submission_graded event từ LMS/API
              │
              ▼ LangGraph workflow
    ┌─────────────────────────────────────────┐
    │  Node 1: update_student_model           │
    │    → Gọi StudentModelAgent.run_cycle()  │
    │    → Nhận StudentState                  │
    └─────────────┬───────────────────────────┘
                  │ StudentStateUpdated
                  ▼
    ┌─────────────────────────────────────────┐
    │  Node 2: generate_recommendation        │
    │    → Gọi RecommendationAgent            │
    │    → Nhận top-5 items                   │
    └─────────────┬───────────────────────────┘
                  │ RecommendationsGenerated
                  ▼
    ┌─────────────────────────────────────────┐
    │  Node 3: critique_path                  │
    │    → Gọi CriticAgent.score()            │
    │    → quality_score: 0.0–1.0             │
    └─────────────┬───────────────────────────┘
                  │
        ┌─────────┴──────────┐
        │ score >= 0.7       │ score < 0.7 (max 3 lần)
        ▼                    ▼
    deliver_path       refine → Node 2

[OUTPUT]  RecommendationsDelivered
          {student_id, recommendations, quality_score, explanation}
```

### ❌ Cần implement từ đầu
- [ ] `LMSState` TypedDict (state truyền qua graph)
- [ ] `build_workflow()` → StateGraph
- [ ] `student_model_node()`, `recommendation_node()`, `critic_node()`, `delivery_node()`
- [ ] `route_after_critique()` conditional function
- [ ] `perceive()`, `reason()`, `act()` wrap workflow

---

## 5️⃣ CRITIC AGENT ❌

**File:** KHÔNG CÓ (chỉ có `agents/critic/criteria/` folder trống)

### Chức năng
> Đánh giá chất lượng gợi ý bằng rule-based scoring (0.0–1.0)

### Luồng hoạt động CẦN IMPLEMENT
```
[INPUT]  critique_path event
         {student_state, recommendations: [...5 items...]}
              │
              ▼ 5 tiêu chí song song
    ┌────────────────────────────────────────────┐
    │ Tiêu chí 1: skill_coverage (weight 0.40)   │
    │   Gợi ý có cover đúng at_risk_skills?      │
    │   score = len(covered) / len(at_risk)      │
    ├────────────────────────────────────────────┤
    │ Tiêu chí 2: bloom_coherence (weight 0.25)  │
    │   Bloom level phù hợp với mastery hiện tại?│
    │   mastery<0.4 → cần "remember/understand"  │
    │   mastery>0.6 → cần "apply/analyze"        │
    ├────────────────────────────────────────────┤
    │ Tiêu chí 3: difficulty_progression (0.20)  │
    │   Sắp xếp đúng: dễ → khó?                 │
    ├────────────────────────────────────────────┤
    │ Tiêu chí 4: content_diversity (0.10)       │
    │   Có đa dạng loại (slide+assignment+...)?  │
    ├────────────────────────────────────────────┤
    │ Tiêu chí 5: prerequisite_check (0.05)      │
    │   Thứ tự học đúng theo Neo4j KG?           │
    └────────────────┬───────────────────────────┘
                     │ weighted sum
                     ▼
         quality_score = 0.82
         approved = True (>= 0.70)

[OUTPUT]  CritiqueResult
          {quality_score: 0.82, approved: True,
           breakdown: {skill_coverage: 0.95, bloom: 0.80, ...}}
```

### ❌ Cần tạo từ đầu
- [ ] `agents/critic/agent.py` – CriticAgent class
- [ ] `agents/critic/criteria/skill_coverage.py`
- [ ] `agents/critic/criteria/bloom_coherence.py`
- [ ] `agents/critic/criteria/difficulty_checker.py`
- [ ] `agents/critic/criteria/diversity_checker.py`
- [ ] `agents/critic/confidence_scorer.py` – tổng hợp 5 tiêu chí

---

## 6️⃣ ASSESSMENT AGENT ❌

**File:** `agents/assessment/agent.py` (504B – skeleton trống)

### Chức năng
> Đánh giá năng lực sinh viên bằng IRT + Computerized Adaptive Testing (CAT)

### Luồng hoạt động CẦN IMPLEMENT
```
[INPUT EVENT]  quiz_attempt
               {student_id: 1001, item_id: "soa_q_012", response: 1}
                    │
                    ▼ IRT 2-Parameter Model
               item params: a=1.5 (phân biệt), b=0.3 (độ khó)
               student theta (trước): 0.20
                    │
                    ▼ update_theta(theta, response, a, b)
               theta mới = 0.45 (trả lời đúng → tăng)
                    │
                    ▼ CAT: chọn câu tiếp theo
               next_item = argmax Information(theta, items)
               → "soa_q_017" (câu phân biệt tốt nhất ở theta=0.45)
                    │
                    ▼ stop condition?
               standard_error(theta) < 0.30? → DONE
               else → hỏi câu tiếp

[OUTPUT EVENT] AbilityUpdated
               {student_id: 1001, ability_theta: 0.45,
                next_question: "soa_q_017", standard_error: 0.28}
```

### ❌ Cần implement
- [ ] `agents/assessment/irt/irt_model.py` – 2PL IRT
- [ ] `agents/assessment/irt/cat_engine.py` – CAT algorithm
- [ ] `agents/assessment/agent.py` – BDI wrapper
- [ ] Kết nối với StudentModelAgent (gửi AbilityUpdated)

---

## 7️⃣ DIGITAL TWIN AGENT ❌

**File:** `agents/digital_twin/` (chỉ có `__init__.py`)

### Chức năng
> Mô phỏng 2 learning paths khác nhau → dự đoán P(pass) cho từng path

### Luồng hoạt động CẦN IMPLEMENT
```
[INPUT]  simulate_paths request
         {student_id: 1001, paths: [path_A, path_B]}
              │
              ▼ clone StudentState (digital twin)
         twin = deepcopy(student_state_1001)
              │
         ┌────▼────────────────┐  ┌────────────────────┐
         │ Path A simulation   │  │ Path B simulation  │
         │ [Slide→BT→Demo]     │  │ [Demo→Slide→BT]    │
         │ N=100 Monte Carlo   │  │ N=100 Monte Carlo  │
         │                     │  │                    │
         │ p_mastery cập nhật  │  │ p_mastery cập nhật │
         │ theo forgetting +   │  │ theo forgetting +  │
         │ learning model      │  │ learning model     │
         └────────┬────────────┘  └──────────┬─────────┘
                  │                           │
                  ▼                           ▼
         p_pass_A = 0.78              p_pass_B = 0.65

[OUTPUT] SimulationResult
         {path_A: {p_pass: 0.78, expected_weeks: 3},
          path_B: {p_pass: 0.65, expected_weeks: 4},
          recommended: "path_A"}
```

### ❌ Cần tạo từ đầu
- [ ] `agents/digital_twin/agent.py`
- [ ] `agents/digital_twin/twin_model.py` – StudentDigitalTwin dataclass
- [ ] `agents/digital_twin/simulation_engine.py` – Monte Carlo N=100

---

## 8️⃣ MONITORING AGENT ❌

**File:** `agents/monitoring/agent.py` (504B – skeleton trống)

### Chức năng
> Tự động phát hiện sinh viên nguy cơ cao và gửi alert

### Luồng hoạt động CẦN IMPLEMENT
```
[TRIGGER]  Nightly job (2:00 AM) hoặc sau mỗi StudentStateUpdated
              │
              ▼ Query student_dashboard_view
         45 sinh viên × 4 môn = 180 rows
              │
              ▼ Áp dụng alert rules:
    ┌──────────────────────────────────────────────┐
    │ Rule 1: missing_submissions > 2 → ALERT      │
    │ Rule 2: days_inactive >= 7     → ALERT       │
    │ Rule 3: avg_score < 5.0        → DANGER      │
    │ Rule 4: at_risk_count >= 3     → HIGH RISK   │
    │ Rule 5: completion_rate < 0.4  → ALERT       │
    └──────────────────────────────────────────────┘
              │
              ▼ Aggregate alerts per student
         [SV 1001: ["Chưa nộp 3 bài", "Không học 7 ngày"]]
              │
              ▼ Publish alerts
         Redis: "monitoring_alerts" channel
         Dashboard: badge notification

[OUTPUT EVENT] AtRiskAlert
               {student_id, alerts: [...], severity: "HIGH"}
```

### ❌ Cần implement
- [ ] `agents/monitoring/agent.py` – logic thật
- [ ] `agents/monitoring/alerting.py` – alert rules
- [ ] Kết nối Dashboard để hiển thị badge

---

## 9️⃣ MULTIMODAL AGENT 🔵 (Optional)

**File:** `agents/multimodal/` (có folder structure)

> Xử lý video bài giảng bằng Whisper → trích xuất transcript → tạo câu hỏi tự động

> **Quyết định:** Có thể bỏ qua trong deadline 10/6, tập trung 8 agent chính.

---

## 🔍 CHECKLIST KIỂM TRA NHANH

### Mỗi agent phải có đủ:

```
agents/<agent_name>/
  ├── __init__.py              ← export public interface
  ├── agent.py                 ← BDI class (perceive/reason/act) ← BẮT BUỘC
  ├── schemas.py               ← Pydantic Input/Output models   ← BẮT BUỘC
  └── tests/
      └── test_agent_unit.py   ← ít nhất 3 test cases           ← BẮT BUỘC
```

### Tổng hợp thiếu/đủ:

| Agent | agent.py | schemas.py | tests/ | Redis event | DB read | DB write |
|-------|----------|-----------|--------|------------|---------|---------|
| Student Model | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Content | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Recommendation | ⚠️ mock | ❌ | ❌ | ❌ | ❌ | ❌ |
| Orchestrator | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Critic | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Assessment | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Digital Twin | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Monitoring | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

### Ưu tiên implement (theo thứ tự):
```
1. Content Agent   → hoàn thiện Pinecone + search thật   (19-20/5)
2. Rec Agent       → gọi Content Agent thật, rank đúng    (20-21/5)
3. Orchestrator    → LangGraph workflow 4 nodes            (22/5)
4. Critic          → 5 tiêu chí rule-based                (23/5)
5. Assessment      → IRT + CAT (agent mới Phase 3)        (29/5)
6. Digital Twin    → simulate 2 paths (agent mới Phase 3) (30/5)
7. Monitoring      → alert rules + Redis                  (27/5)
```

---

## 🔗 SỰ PHỤ THUỘC GIỮA CÁC AGENT

```
Student Model Agent
  ├── CUNG CẤP CHO: Recommendation Agent (StudentStateUpdated)
  ├── CUNG CẤP CHO: Orchestrator (workflow trigger)
  ├── CUNG CẤP CHO: Monitoring (risk data)
  └── PHỤ THUỘC VÀO: BKT/DKT Model, PostgreSQL, Redis

Content Agent
  ├── CUNG CẤP CHO: Recommendation Agent (ContentFound)
  └── PHỤ THUỘC VÀO: PostgreSQL (course_items), Pinecone, OpenAI Embeddings

Recommendation Agent
  ├── CUNG CẤP CHO: Orchestrator (RecommendationsGenerated)
  ├── CUNG CẤP CHO: Critic (để đánh giá)
  └── PHỤ THUỘC VÀO: Student Model (state), Content Agent (items)

Critic Agent
  ├── CUNG CẤP CHO: Orchestrator (quality_score)
  └── PHỤ THUỘC VÀO: Recommendation output, Neo4j KG (prerequisites)

Orchestrator Agent
  ├── ĐIỀU PHỐI: Student Model → Recommendation → Critic → deliver
  └── PHỤ THUỘC VÀO: TẤT CẢ agents trên

Assessment Agent (NEW)
  ├── CUNG CẤP CHO: Student Model (AbilityUpdated → cập nhật mastery)
  └── PHỤ THUỘC VÀO: PostgreSQL (quiz items), IRT model

Digital Twin Agent (NEW)
  ├── CUNG CẤP CHO: Recommendation (path tốt nhất)
  └── PHỤ THUỘC VÀO: Student Model state, Recommendation output

Monitoring Agent
  ├── CUNG CẤP CHO: Dashboard (alerts), Teacher (notifications)
  └── PHỤ THUỘC VÀO: student_dashboard_view (PostgreSQL view)
```
