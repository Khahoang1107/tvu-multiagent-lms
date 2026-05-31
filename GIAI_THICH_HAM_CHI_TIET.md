# 📖 GIẢI THÍCH CHI TIẾT CÁC HÀM TRONG ORCHESTRATOR AGENT

**File**: `tvu-multiagent-lms/agents/orchestrator/orchestrator_parallel.py`

---

## 🏗️ CẤU TRÚC TỔNG QUAN

```
OrchestratorAgent (lớp chính)
│
├─ BDI Cycle:
│  ├─ perceive()              ← 📥 Nhận event
│  ├─ reason()                ← 🧠 Suy luận
│  └─ act()                   ← 🎯 Hành động
│
├─ Điều phối song song:
│  └─ _trigger_parallel_agents()  ← 🔥 Chính yếu
│
├─ Request agents:
│  ├─ _request_content_agent()     ← 📚 Gọi Content Agent
│  └─ _request_recommendation_agent() ← 🎯 Gọi Rec Agent
│
├─ Kết hợp kết quả:
│  ├─ _aggregate_results()     ← ✨ Gộp kết quả
│  └─ _prioritize_content()    ← 📊 Sắp xếp
│
└─ Giả lập (mock):
   ├─ _simulate_content_response()    ← Fake response
   └─ _simulate_rec_response()        ← Fake response
```

---

## 🔍 GIẢI THÍCH TỪNG HÀM

### **1️⃣ `__init__(config, message_bus)`**

**Chức năng**: Khởi tạo Orchestrator Agent

**Làm gì**:
```python
def __init__(self, config: dict = None, message_bus: MessageBus = None):
    super().__init__(self.AGENT_ID, config or {})  # Kế thừa từ BaseAgent
    
    self._bus = message_bus                         # Lưu message bus (giao tiếp giữa agents)
    self._pending: List[dict] = []                 # Danh sách events chờ xử lý
    self._beliefs: Dict[str, dict] = {}            # Cache kết quả (BDI: Beliefs)
    self._in_flight: Dict[str, dict] = {}          # Tracking requests đang chạy
    
    # Timeout settings
    self._content_agent_timeout = 10.0             # Chờ Content Agent tối đa 10s
    self._rec_agent_timeout = 10.0                 # Chờ Rec Agent tối đa 10s
```

**Input**:
- `config`: cấu hình (timeout, etc.)
- `message_bus`: Redis/in-memory bus để giao tiếp với các agents khác

**Output**: Object OrchestratorAgent sẵn sàng

**Ví dụ**:
```python
orch = OrchestratorAgent(
    config={"content_timeout": 5.0, "rec_timeout": 5.0},
    message_bus=bus
)
```

---

### **2️⃣ `perceive(event)`** 

**Chức năng**: Nhận và lưu lại events từ message bus

**Làm gì**:
```python
async def perceive(self, event: dict) -> None:
    event_type = event.get("event_type", "")      # Loại event
    payload = event.get("payload", {})            # Dữ liệu kèm theo
    cid = event.get("correlation_id", "")        # ID để tracking
    
    log.info(f"📥 Perceive: {event_type}")        # Log
    
    # Nếu là StudentStateUpdated event:
    if event_type == "StudentStateUpdated":
        self._pending.append({                    # Lưu vào danh sách chờ xử lý
            "type": "TRIGGER_PARALLEL",
            "payload": payload,
            "correlation_id": cid,
            "received_at": datetime.now(...)
        })
```

**Input**: `event` dict với cấu trúc
```json
{
  "event_type": "StudentStateUpdated",
  "payload": {
    "student_id": 42,
    "skill_mastery": {"s1": 0.2, "s2": 0.5},
    "risk_level": "HIGH",
    "at_risk_skills": ["s1"]
  },
  "correlation_id": "cid-001"
}
```

**Output**: Lưu event vào `self._pending` (không return)

**Ví dụ**:
```python
await orch.perceive({
    "event_type": "StudentStateUpdated",
    "payload": {
        "student_id": 101,
        "skill_mastery": {"math": 0.3},
        "risk_level": "HIGH",
        "at_risk_skills": ["math"]
    },
    "correlation_id": "test-001"
})
# ✅ Event được lưu vào _pending
```

---

### **3️⃣ `reason()`**

**Chức năng**: Suy luận xem nên làm gì (BDI - Reasoning)

**Làm gì**:
```python
async def reason(self) -> List[str]:
    intentions = []
    
    if self._pending:                              # Nếu có events chờ xử lý
        log.info(f"🧠 Reason: {len(self._pending)} pending events")
        intentions.append("TRIGGER_PARALLEL_AGENTS")  # Quyết định: fire 2 agents
    
    return intentions
```

**Input**: Không (dùng `self._pending`)

**Output**: List intentions (hành động cần thực hiện)
```python
["TRIGGER_PARALLEL_AGENTS"]  # Hay []
```

**Ví dụ**:
```python
intentions = await orch.reason()
# ✅ ["TRIGGER_PARALLEL_AGENTS"]  (vì có events pending)

# Nếu không có events:
# ✅ []
```

---

### **4️⃣ `act(intentions)`**

**Chức năng**: Thực thi intentions (BDI - Action)

**Làm gì**:
```python
async def act(self, intentions: List[str]) -> List[dict]:
    results = []
    
    for intention in intentions:
        if intention == "TRIGGER_PARALLEL_AGENTS":
            parallel_results = await self._trigger_parallel_agents()  # ⭐ Chính yếu
            results.extend(parallel_results)
    
    self._pending.clear()  # Xóa danh sách pending
    return results
```

**Input**: 
```python
["TRIGGER_PARALLEL_AGENTS"]
```

**Output**: List kết quả từ orchestration
```python
[
  {
    "event_type": "PersonalizedLearningPath",
    "payload": {...},
    "correlation_id": "test-001"
  }
]
```

**Ví dụ**:
```python
results = await orch.act(["TRIGGER_PARALLEL_AGENTS"])
print(results[0]["payload"]["content_items"])  # 4 items
print(results[0]["payload"]["recommendations"]) # 2 recommendations
```

---

### **5️⃣ `_trigger_parallel_agents()` ⭐⭐⭐ CHÍNH YẾU**

**Chức năng**: **Gọi Content Agent + Recommendation Agent SONG SONG**

**Làm gì**:
```python
async def _trigger_parallel_agents(self) -> List[dict]:
    # 1️⃣ Lấy data từ pending event
    event = self._pending[0]
    payload = event["payload"]
    student_id = payload.get("student_id")
    at_risk_skills = payload.get("at_risk_skills")
    
    log.info(f"🔥 PARALLEL: Triggering agents for student {student_id}")
    
    # 2️⃣ Tạo 2 async tasks (NON-BLOCKING)
    task_content = asyncio.create_task(
        self._request_content_agent(student_id, at_risk_skills, cid)
    )
    task_rec = asyncio.create_task(
        self._request_recommendation_agent(student_id, skill_mastery, payload, cid)
    )
    
    # 3️⃣ SONG SONG: Chờ cả 2 xong (asyncio.gather = chạy cùng lúc)
    content_result, rec_result = await asyncio.gather(
        task_content,
        task_rec,
        return_exceptions=True
    )
    
    # 4️⃣ Gộp kết quả
    combined = await self._aggregate_results(
        student_id, content_result, rec_result, cid
    )
    
    return [combined]
```

**Vì sao SONG SONG?**

```
Tuần tự (LẦU):
  await content_task  → 1.5s
  await rec_task      → 2.0s
  ───────────────────────
  Tổng: 3.5s ❌

SONG SONG (TOT):
  content_task + rec_task (cùng lúc)
  ───────────────────────
  Tổng: 2.0s ✅ (tiết kiệm 1.5s!)
```

**Input**: Không (dùng `self._pending`)

**Output**: List với 1 combined result
```python
[{
  "event_type": "PersonalizedLearningPath",
  "payload": {
    "student_id": 42,
    "content_items": [...],
    "recommendations": [...],
    "prioritized_path": [...],
    "generated_at": "2026-05-19T..."
  },
  "correlation_id": "test-001"
}]
```

---

### **6️⃣ `_request_content_agent(student_id, at_risk_skills, cid)`**

**Chức năng**: Gọi Content Agent để tìm tài liệu

**Làm gì**:
```python
async def _request_content_agent(self, student_id, at_risk_skills, cid):
    # 1️⃣ Tạo event yêu cầu
    request_event = {
        "event_type": "find_content_for_skill",
        "payload": {
            "student_id": student_id,
            "skills": at_risk_skills,        # ["s_calculus", "s_geometry"]
            "bloom_level": "understand",     # Mức Bloom
            "reply_to": self.AGENT_ID
        },
        "correlation_id": cid
    }
    
    # 2️⃣ Gửi qua message bus
    log.info(f"📚 → Content Agent: find {len(at_risk_skills)} skills")
    await self._bus.publish(
        "find_content_for_skill",
        request_event["payload"],
        receiver="content-agent"
    )
    
    # 3️⃣ Chờ reply (timeout 10s)
    result = await asyncio.wait_for(
        self._simulate_content_response(...),  # Fake response (tạm thời)
        timeout=10.0
    )
    
    # 4️⃣ Log kết quả
    log.info(f"✅ Content Agent replied: {len(result['items'])} items")
    return result
```

**Input**:
- `student_id`: 42
- `at_risk_skills`: ["s_calculus", "s_geometry"]
- `cid`: "test-001"

**Output**:
```python
{
  "items": [
    {"item_id": "s_calculus_vid_1", "title": "Video: CALCULUS", "type": "video"},
    {"item_id": "s_calculus_ex_1", "title": "Exercise: CALCULUS", "type": "exercise"},
    ...
  ]
}
```

---

### **7️⃣ `_request_recommendation_agent(student_id, skill_mastery, payload, cid)`**

**Chức năng**: Gọi Recommendation Agent để gợi ý

**Làm gì**:
```python
async def _request_recommendation_agent(self, student_id, skill_mastery, payload, cid):
    # 1️⃣ Tạo event yêu cầu
    request_event = {
        "event_type": "generate_recommendations",
        "payload": {
            "student_id": student_id,
            "skill_mastery": skill_mastery,  # {"s_calculus": 0.2, "s_algebra": 0.5}
            "risk_level": payload.get("risk_level"),  # "HIGH"
            "at_risk_skills": payload.get("at_risk_skills"),
            "reply_to": self.AGENT_ID
        },
        "correlation_id": cid
    }
    
    # 2️⃣ Gửi qua message bus
    log.info(f"🎯 → Rec Agent: generate recommendations")
    await self._bus.publish(
        "generate_recommendations",
        request_event["payload"],
        receiver="recommendation-agent"
    )
    
    # 3️⃣ Chờ reply (timeout 10s)
    result = await asyncio.wait_for(
        self._simulate_rec_response(...),  # Fake response
        timeout=10.0
    )
    
    # 4️⃣ Log kết quả
    log.info(f"✅ Rec Agent replied: {len(result['recommendations'])} recommendations")
    return result
```

**Input**:
- `student_id`: 42
- `skill_mastery`: {"s_calculus": 0.25, "s_algebra": 0.55}
- `payload`: full data
- `cid`: "test-001"

**Output**:
```python
{
  "recommendations": [
    {
      "item_id": "s_calculus_vid_1",
      "reason": "Your s_calculus mastery is low (25%). This video will help.",
      "priority": 1,
      "expected_improvement": 0.15
    },
    ...
  ]
}
```

---

### **8️⃣ `_aggregate_results(student_id, content_result, rec_result, cid)`**

**Chức năng**: Gộp kết quả từ 2 agents + sắp xếp

**Làm gì**:
```python
async def _aggregate_results(self, student_id, content_result, rec_result, cid):
    # 1️⃣ Tạo learning path
    learning_path = {
        "student_id": student_id,
        "content_items": content_result.get("items", []),
        "recommendations": rec_result.get("recommendations", []),
        "generated_at": datetime.now(...).isoformat(),
        "path_id": "abc123"
    }
    
    # 2️⃣ Sắp xếp nội dung theo priority (từ recommendations)
    prioritized_path = self._prioritize_content(
        learning_path["content_items"],
        learning_path["recommendations"]
    )
    
    # 3️⃣ Tạo combined event
    combined_event = {
        "event_type": "PersonalizedLearningPath",
        "payload": {
            "student_id": student_id,
            "content_items": content_result.get("items", []),
            "recommendations": rec_result.get("recommendations", []),
            "prioritized_path": prioritized_path,  # ✨ Sắp xếp xong
            "generated_at": learning_path["generated_at"]
        },
        "correlation_id": cid
    }
    
    # 4️⃣ Gửi event để API nhận
    await self._bus.publish(
        "PersonalizedLearningPath",
        combined_event["payload"],
        receiver="api"  # API endpoint
    )
    
    return combined_event
```

**Input**:
- `content_result`: {"items": [...]}
- `rec_result`: {"recommendations": [...]}

**Output**:
```python
{
  "event_type": "PersonalizedLearningPath",
  "payload": {
    "student_id": 42,
    "content_items": [4 items],
    "recommendations": [2 recs],
    "prioritized_path": [4 items sắp xếp theo priority],
    "generated_at": "2026-05-19T10:17:04.755Z"
  },
  "correlation_id": "test-001"
}
```

---

### **9️⃣ `_prioritize_content(items, recommendations)`**

**Chức năng**: Sắp xếp nội dung theo độ ưu tiên (priority)

**Làm gì**:
```python
def _prioritize_content(self, items, recommendations):
    # 1️⃣ Tạo bản đồ item_id -> priority
    priority_map = {
        r.get("item_id"): r.get("priority", 999)  # 1 = cao nhất, 999 = thấp nhất
        for r in recommendations
    }
    # priority_map = {
    #   "s_calculus_vid_1": 1,
    #   "s_geometry_vid_1": 1
    # }
    
    # 2️⃣ Sort theo priority (thấp trước)
    prioritized = sorted(
        items,
        key=lambda x: priority_map.get(x.get("item_id"), 999)
    )
    
    return prioritized
```

**Input**:
```python
items = [
  {"item_id": "s_calculus_vid_1", "title": "Video: CALCULUS"},
  {"item_id": "s_calculus_ex_1", "title": "Exercise: CALCULUS"},
  {"item_id": "s_geometry_vid_1", "title": "Video: GEOMETRY"},
  {"item_id": "s_geometry_ex_1", "title": "Exercise: GEOMETRY"}
]

recommendations = [
  {"item_id": "s_calculus_vid_1", "priority": 1},  # ⭐⭐⭐
  {"item_id": "s_geometry_vid_1", "priority": 1}   # ⭐⭐⭐
]
```

**Output**: Items sắp xếp theo priority
```python
[
  {"item_id": "s_calculus_vid_1", ...},      # priority 1
  {"item_id": "s_geometry_vid_1", ...},      # priority 1
  {"item_id": "s_calculus_ex_1", ...},       # priority 999
  {"item_id": "s_geometry_ex_1", ...}        # priority 999
]
```

---

### **🔟 `_simulate_content_response(student_id, skills)`**

**Chức năng**: Fake response từ Content Agent (để test mà không cần thật sự chạy)

**Làm gì**:
```python
async def _simulate_content_response(self, student_id, skills):
    # Giả lập xử lý (1.5 giây)
    await asyncio.sleep(1.5)
    
    items = []
    for skill in skills[:2]:  # Max 2 kỹ năng
        items.extend([
            {
                "item_id": f"{skill}_vid_1",
                "title": f"Video: {skill.upper()} - Understand Level",
                "type": "video",
                "difficulty": "easy",
                "duration_min": 15
            },
            {
                "item_id": f"{skill}_ex_1",
                "title": f"Exercise: {skill.upper()} - Practice",
                "type": "exercise",
                "difficulty": "medium",
                "estimated_time": 30
            }
        ])
    
    return {"items": items}
```

**Input**:
- `student_id`: 42
- `skills`: ["s_calculus", "s_geometry"]

**Output**:
```python
{
  "items": [
    {"item_id": "s_calculus_vid_1", "title": "Video: S_CALCULUS - Understand Level", ...},
    {"item_id": "s_calculus_ex_1", "title": "Exercise: S_CALCULUS - Practice", ...},
    {"item_id": "s_geometry_vid_1", "title": "Video: S_GEOMETRY - Understand Level", ...},
    {"item_id": "s_geometry_ex_1", "title": "Exercise: S_GEOMETRY - Practice", ...}
  ]
}
```

---

### **1️⃣1️⃣ `_simulate_rec_response(student_id, skill_mastery)`**

**Chức năng**: Fake response từ Recommendation Agent

**Làm gì**:
```python
async def _simulate_rec_response(self, student_id, skill_mastery):
    # Giả lập xử lý (2.0 giây)
    await asyncio.sleep(2.0)
    
    # Tìm 2 skills yếu nhất (mastery thấp nhất)
    weak_skills = sorted(
        skill_mastery.items(),
        key=lambda x: x[1]
    )[:2]
    # weak_skills = [("s_geometry", 0.15), ("s_calculus", 0.25)]
    
    recommendations = []
    for skill, mastery in weak_skills:
        rec = {
            "item_id": f"{skill}_vid_1",
            "reason": f"Your {skill} mastery is low ({mastery:.0%}). This video will help.",
            "priority": 1 if mastery < 0.3 else 2,
            "expected_improvement": 0.15
        }
        recommendations.append(rec)
    
    return {"recommendations": recommendations}
```

**Input**:
```python
skill_mastery = {
  "s_calculus": 0.25,
  "s_algebra": 0.55,
  "s_geometry": 0.15
}
```

**Output**:
```python
{
  "recommendations": [
    {
      "item_id": "s_geometry_vid_1",
      "reason": "Your s_geometry mastery is low (15%). This video will help.",
      "priority": 1,
      "expected_improvement": 0.15
    },
    {
      "item_id": "s_calculus_vid_1",
      "reason": "Your s_calculus mastery is low (25%). This video will help.",
      "priority": 1,
      "expected_improvement": 0.15
    }
  ]
}
```

---

## 📊 FLOW ĐẦY ĐỦ

```
┌─────────────────────────────────────────────────────────────┐
│ INPUT: StudentStateUpdated event                            │
│ {student_id: 42, skill_mastery: {...}, at_risk: [s1, s2]} │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │ perceive(event)      │  ← 📥 Nhận & lưu vào _pending
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │ reason()             │  ← 🧠 Suy luận
        │ "TRIGGER_PARALLEL"   │
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │ act(intentions)      │  ← 🎯 Hành động
        └──────────┬───────────┘
                   │
         ┌─────────┴──────────┐
         │                    │
         ▼                    ▼
    ┌─────────────┐    ┌──────────────┐
    │ Content     │    │ Recommendation│  ← 🔥 SONG SONG
    │ Agent       │    │ Agent         │
    │ (1.5s)      │    │ (2.0s)        │
    └────┬────────┘    └───────┬───────┘
         │                    │
         └────────┬───────────┘
                  │
                  ▼
         ┌───────────────────┐
         │ _aggregate()      │  ← ✨ Gộp kết quả
         │ _prioritize()     │
         └────────┬──────────┘
                  │
                  ▼
     ┌─────────────────────────────┐
     │ OUTPUT: PersonalizedPath    │
     │ {content_items, recs, path} │
     │ Total time: 2.0s ✅         │
     └─────────────────────────────┘
```

---

## 🧪 EXAMPLE CHẠY TỪNG BƯỚC

```python
import asyncio

# 1️⃣ Khởi tạo
orch = OrchestratorAgent(message_bus=bus)

# 2️⃣ Perceive
event = {
    "event_type": "StudentStateUpdated",
    "payload": {
        "student_id": 42,
        "skill_mastery": {"math": 0.2, "science": 0.5},
        "at_risk_skills": ["math"]
    },
    "correlation_id": "test-001"
}
await orch.perceive(event)
print(orch._pending)  # [{"type": "TRIGGER_PARALLEL", "payload": {...}}]

# 3️⃣ Reason
intentions = await orch.reason()
print(intentions)  # ["TRIGGER_PARALLEL_AGENTS"]

# 4️⃣ Act
results = await orch.act(intentions)
print(results[0]["payload"]["content_items"])    # 2 items
print(results[0]["payload"]["recommendations"])  # 1 recommendation
```

---

## 🎯 TÓM TẮT

| Hàm | Chức năng | Input | Output |
|---|---|---|---|
| `__init__` | Khởi tạo agent | config, bus | - |
| `perceive()` | Nhận event | event dict | Lưu vào _pending |
| `reason()` | Suy luận | - | ["TRIGGER_PARALLEL_AGENTS"] |
| `act()` | Thực thi | intentions | [combined_result] |
| `_trigger_parallel_agents()` | **SONG SONG** 2 agents | - | [result] |
| `_request_content_agent()` | Gọi Content Agent | student_id, skills | {items} |
| `_request_recommendation_agent()` | Gọi Rec Agent | student_id, mastery | {recommendations} |
| `_aggregate_results()` | Gộp kết quả | 2 results | combined_event |
| `_prioritize_content()` | Sắp xếp theo priority | items, recs | sorted_items |
| `_simulate_content_response()` | Fake Content | skills | {items} |
| `_simulate_rec_response()` | Fake Rec | mastery | {recs} |

**Hỏi thêm nếu cần chi tiết!** 👉
