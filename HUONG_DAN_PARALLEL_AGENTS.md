# 🚀 HƯỚNG DẪN: Content Agent + Recommendation Agent (Song Song)

**Ngày**: 19/5/2026 | **Sprint**: 4

---

## 📋 Tóm Tắt

Bạn sẽ học cách chạy **2 agents cùng lúc** bằng async/concurrent:

```
┌─────────────────────────────────────────────┐
│   Student Profile (Synthesis từ DB)         │
│   - student_id, skill_mastery, at_risk      │
└────────────┬────────────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
    ▼                 ▼
┌──────────────┐  ┌──────────────────┐
│ Content Age. │  │  Recommendation  │  <-- Chạy cùng lúc (PARALLEL)
│ (Tìm tài liệu)   │  Agent (Gợi ý)   │
└──────┬───────┘  └────────┬─────────┘
       │                   │
       └───────┬───────────┘
               │
               ▼
        ┌─────────────────┐
        │ Kết quả gộp     │
        │ → Lộ trình học  │
        └─────────────────┘
```

---

## 🎯 CÁC BƯỚC THỰC HIỆN

### **Bước 1: Kiểm tra môi trường Python**

```bash
# Mở Terminal (Powershell)
cd d:\Multi-Agent

# Activate venv
.\venv\Scripts\Activate.ps1

# Kiểm tra package cần thiết
pip list | findstr "asyncio redis psycopg2"

# Nếu thiếu, cài:
pip install redis psycopg2-binary aioredis
```

---

### **Bước 2: Hiểu Flow Hiện Tại**

**File quan trọng:**
- `core/message_bus.py` - Giao tiếp giữa agents (Redis Pub/Sub)
- `core/base_agent.py` - Class parent của tất cả agents
- `agents/content/agent.py` - Content Agent
- `agents/recommendation/agent.py` - Recommendation Agent
- `agents/student_model/agent.py` - Student Model Agent

**Flow hiện tại:**
```
1. Student Model Agent → phát event "StudentStateUpdated"
   (skill_mastery, risk_level, at_risk_skills)
2. Content Agent → lắng nghe event này
3. Recommendation Agent → lắng nghe event này
4. 2 cái này TỪ TỪ nhận xử lý → KHÔNG SONG SONG
```

---

### **Bước 3: Tạo File Orchestrator Mới**

Tạo file: `agents/orchestrator/orchestrator_parallel.py`

```python
"""
Orchestrator Agent - Chạy Content + Recommendation SONG SONG

Flow:
  1. Nhận StudentStateUpdated event
  2. Fire cả 2 agents cùng lúc (asyncio.gather)
  3. Gộp kết quả → Trả về lộ trình học
"""

import asyncio
import logging
from typing import Dict, List, Any
from datetime import datetime, timezone

import sys
sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent.parent))

from core.base_agent import BaseAgent, AgentMessage
from core.message_bus import MessageBus

log = logging.getLogger(__name__)

class OrchestratorAgent(BaseAgent):
    """
    Orchestrator: Điều phối Content + Recommendation agents chạy SONG SONG
    """

    AGENT_ID = "orchestrator-agent"

    def __init__(self, config: dict = None, message_bus: MessageBus = None):
        super().__init__(self.AGENT_ID, config or {})
        self._bus = message_bus
        self._pending = []

    async def perceive(self, event: dict) -> None:
        """Nhận StudentStateUpdated event."""
        event_type = event.get("event_type", "")
        payload = event.get("payload", {})
        cid = event.get("correlation_id", "")

        if event_type == "StudentStateUpdated":
            log.info(f"[{self.AGENT_ID}] ✅ Received StudentStateUpdated | cid={cid[:8] if cid else '?'}")
            
            # Lưu pending
            self._pending.append({
                "event": event_type,
                "payload": payload,
                "correlation_id": cid,
                "received_at": datetime.now(timezone.utc).isoformat()
            })

    async def reason(self) -> List[str]:
        """Quyết định: Fire song song hay gì?"""
        intentions = []
        
        if self._pending:
            log.info(f"[{self.AGENT_ID}] 🧠 Reasoning: {len(self._pending)} pending events")
            intentions.append("TRIGGER_PARALLEL_AGENTS")
        
        return intentions

    async def act(self, intentions: List[str]) -> List[dict]:
        """Thực thi: Fire Content + Recommendation cùng lúc."""
        results = []
        
        for intention in intentions:
            if intention == "TRIGGER_PARALLEL_AGENTS":
                results.extend(await self._trigger_parallel())
        
        self._pending.clear()
        return results

    async def _trigger_parallel(self) -> List[dict]:
        """
        🚀 Chính yếu: Gọi Content + Recommendation song song
        """
        if not self._pending:
            return []
        
        event = self._pending[0]
        payload = event["payload"]
        cid = event["correlation_id"]
        
        student_id = payload.get("student_id", 0)
        at_risk_skills = payload.get("at_risk_skills", [])
        
        log.info(f"[{self.AGENT_ID}] 🔥 Triggering PARALLEL agents for student {student_id}")
        
        # 🎯 PARALLEL: gọi 2 agents cùng lúc
        task1 = self._call_content_agent(student_id, at_risk_skills, cid)
        task2 = self._call_recommendation_agent(student_id, payload, cid)
        
        # Chờ cả 2 kết thúc
        content_result, rec_result = await asyncio.gather(
            task1,
            task2,
            return_exceptions=True
        )
        
        # Gộp kết quả
        combined = {
            "event_type": "PersonalizedLearningPath",
            "payload": {
                "student_id": student_id,
                "content_items": content_result.get("items", []) if isinstance(content_result, dict) else [],
                "recommendations": rec_result.get("recommendations", []) if isinstance(rec_result, dict) else [],
                "generated_at": datetime.now(timezone.utc).isoformat()
            },
            "correlation_id": cid
        }
        
        log.info(f"[{self.AGENT_ID}] ✨ Combined results: {len(combined['payload']['content_items'])} items + {len(combined['payload']['recommendations'])} recommendations")
        
        # Publish event trả về
        if self._bus:
            await self._bus.publish(
                "PersonalizedLearningPath",
                combined["payload"],
                receiver="api"  # API endpoint lấy kết quả
            )
        
        return [combined]

    async def _call_content_agent(self, student_id: int, at_risk_skills: List[str], cid: str) -> dict:
        """Gọi Content Agent (bất đồng bộ)."""
        try:
            # Tạo event gửi đến Content Agent
            event = {
                "event_type": "find_content_for_skill",
                "payload": {
                    "student_id": student_id,
                    "skills": at_risk_skills,  # Skills cần support
                    "bloom_level": "understand",  # Mặc định
                    "reply_to": self.AGENT_ID
                },
                "correlation_id": cid
            }
            
            log.info(f"[{self.AGENT_ID}] 📚 → Content Agent: find {len(at_risk_skills)} skills")
            
            # Publish event (Content Agent sẽ nhận)
            if self._bus:
                await self._bus.publish("find_content_for_skill", event["payload"], receiver="content-agent")
            
            # ⏳ Chờ kết quả (timeout 10s)
            result = await asyncio.wait_for(
                self._wait_for_reply(event_type="ContentFound", cid=cid),
                timeout=10.0
            )
            
            return result
        except asyncio.TimeoutError:
            log.warning(f"[{self.AGENT_ID}] ⚠️ Content Agent timeout (cid={cid[:8]})")
            return {"items": []}
        except Exception as e:
            log.error(f"[{self.AGENT_ID}] ❌ Content Agent error: {e}")
            return {"items": []}

    async def _call_recommendation_agent(self, student_id: int, payload: dict, cid: str) -> dict:
        """Gọi Recommendation Agent (bất đồng bộ)."""
        try:
            # Tạo event gửi đến Rec Agent
            event = {
                "event_type": "generate_recommendations",
                "payload": {
                    "student_id": student_id,
                    "skill_mastery": payload.get("skill_mastery", {}),
                    "risk_level": payload.get("risk_level"),
                    "at_risk_skills": payload.get("at_risk_skills", []),
                    "reply_to": self.AGENT_ID
                },
                "correlation_id": cid
            }
            
            log.info(f"[{self.AGENT_ID}] 🎯 → Rec Agent: generate recommendations")
            
            # Publish event
            if self._bus:
                await self._bus.publish("generate_recommendations", event["payload"], receiver="recommendation-agent")
            
            # ⏳ Chờ kết quả (timeout 10s)
            result = await asyncio.wait_for(
                self._wait_for_reply(event_type="RecommendationsGenerated", cid=cid),
                timeout=10.0
            )
            
            return result
        except asyncio.TimeoutError:
            log.warning(f"[{self.AGENT_ID}] ⏳ Rec Agent timeout (cid={cid[:8]})")
            return {"recommendations": []}
        except Exception as e:
            log.error(f"[{self.AGENT_ID}] ❌ Rec Agent error: {e}")
            return {"recommendations": []}

    async def _wait_for_reply(self, event_type: str, cid: str, timeout: float = 5.0) -> dict:
        """Chờ reply từ agent (có thể optimize bằng Redis stream sau)."""
        # TODO: Implement proper request-reply pattern bằng Redis Stream
        # Tạm thời mock data
        await asyncio.sleep(0.1)
        return {}


# ─── RUN TEST ───────────────────────────────────────────

async def test_parallel_agents():
    """Test chạy orchestrator với 2 agents."""
    
    # 1. Khởi tạo message bus
    bus = MessageBus()
    await bus.connect()
    
    # 2. Khởi tạo orchestrator
    orch = OrchestratorAgent(message_bus=bus)
    
    # 3. Simulate StudentStateUpdated event
    test_event = {
        "event_type": "StudentStateUpdated",
        "payload": {
            "student_id": 123,
            "skill_mastery": {"s1": 0.3, "s2": 0.5, "s3": 0.2},
            "risk_level": "HIGH",
            "at_risk_skills": ["s1", "s3"]
        },
        "correlation_id": "test-cid-001"
    }
    
    # 4. Chạy BDI cycle
    await orch.perceive(test_event)
    intentions = await orch.reason()
    results = await orch.act(intentions)
    
    print("\n✨ Results:")
    for r in results:
        print(f"  Event: {r['event_type']}")
        print(f"  Items: {len(r['payload']['content_items'])}")
        print(f"  Recommendations: {len(r['payload']['recommendations'])}")
    
    await bus.disconnect()


if __name__ == "__main__":
    asyncio.run(test_parallel_agents())
```

---

### **Bước 4: Chỉnh sửa Content Agent để phát event**

File: `agents/content/agent.py`

Thêm vào phần `act()`:

```python
async def act(self, intentions: List[str]) -> List[dict]:
    """
    Thực thi intentions.
    Phát ContentFound event để orchestrator nhận.
    """
    results = []
    
    for intention in intentions:
        if intention == "FIND_CONTENT":
            # Tìm tài liệu
            items = self._find_content(...)
            
            # ✅ Phát event
            event = {
                "event_type": "ContentFound",
                "payload": {
                    "items": items,
                    "student_id": student_id,
                    "skill_id": skill_id
                }
            }
            
            if self._bus:
                await self._bus.publish("ContentFound", event["payload"])
            
            results.append(event)
    
    return results
```

---

### **Bước 5: Chỉnh sửa Recommendation Agent tương tự**

File: `agents/recommendation/agent.py`

Thêm vào phần `act()`:

```python
async def act(self, intentions: List[str]) -> List[dict]:
    """
    Phát RecommendationsGenerated event.
    """
    results = []
    
    for intention in intentions:
        if intention == "GENERATE_RECOMMENDATIONS":
            recs = self._generate_recommendations(...)
            
            # ✅ Phát event
            event = {
                "event_type": "RecommendationsGenerated",
                "payload": {
                    "recommendations": recs,
                    "student_id": student_id
                }
            }
            
            if self._bus:
                await self._bus.publish("RecommendationsGenerated", event["payload"])
            
            results.append(event)
    
    return results
```

---

### **Bước 6: Tạo Test Script**

File: `test_parallel_orchestrator.py` (gốc workspace)

```python
import asyncio
import sys
sys.path.insert(0, "tvu-multiagent-lms")

from agents.orchestrator.orchestrator_parallel import OrchestratorAgent
from core.message_bus import MessageBus

async def main():
    print("🚀 Testing Content + Recommendation Agents in PARALLEL\n")
    
    # 1. Init message bus
    bus = MessageBus()
    await bus.connect()
    
    # 2. Init orchestrator
    orch = OrchestratorAgent(message_bus=bus)
    
    # 3. Simulate event
    event = {
        "event_type": "StudentStateUpdated",
        "payload": {
            "student_id": 42,
            "skill_mastery": {"s1": 0.2, "s2": 0.6},
            "risk_level": "HIGH",
            "at_risk_skills": ["s1"]
        },
        "correlation_id": "test-001"
    }
    
    # 4. BDI cycle
    print("📥 Perceive event...")
    await orch.perceive(event)
    
    print("🧠 Reason...")
    intentions = await orch.reason()
    print(f"   Intentions: {intentions}")
    
    print("🎯 Act (trigger parallel agents)...")
    results = await orch.act(intentions)
    print(f"   ✅ Got {len(results)} results")
    
    await bus.disconnect()
    print("\n✨ Done!")

if __name__ == "__main__":
    asyncio.run(main())
```

---

## 🧪 KIỂM TRA HOẠT ĐỘNG

```bash
# 1. Mở Terminal
cd d:\Multi-Agent
.\venv\Scripts\Activate.ps1

# 2. Chạy Redis (nếu cần)
# docker run -d -p 6379:6379 redis:latest

# 3. Chạy test
python test_parallel_orchestrator.py

# Output mong muốn:
# 🚀 Testing Content + Recommendation Agents in PARALLEL
# 📥 Perceive event...
# 🧠 Reason...
#    Intentions: ['TRIGGER_PARALLEL_AGENTS']
# 🎯 Act (trigger parallel agents)...
#    ✅ Got 1 results
# ✨ Done!
```

---

## 📊 KIẾN TRÚC SONG SONG

```python
# Trước (tuần tự - KHÔNG TOT):
await content_agent.perceive(event)
await content_agent.reason()
await content_agent.act()
# Chờ xong...

await recommendation_agent.perceive(event)
await recommendation_agent.reason()
await recommendation_agent.act()

# Sau (song song - TOT):
await asyncio.gather(
    content_agent.run(),
    recommendation_agent.run()
)
```

---

## 🐛 TROUBLESHOOTING

| Vấn đề | Giải pháp |
|--------|-----------|
| Redis timeout | Cài Redis, hoặc để in-memory queue |
| Message không được nhận | Kiểm tra `message_bus.publish()` receiver name |
| Timeout 10s | Tăng timeout hoặc kiểm tra agent logic |
| Import error | Đảm bảo `sys.path.insert(0, ...)` đúng |

---

## 📝 TODO CHECKLIST

- [ ] Bước 1: Kiểm tra môi trường
- [ ] Bước 2: Đọc hiểu flow hiện tại
- [ ] Bước 3: Tạo `orchestrator_parallel.py`
- [ ] Bước 4: Sửa Content Agent (phát event)
- [ ] Bước 5: Sửa Recommendation Agent (phát event)
- [ ] Bước 6: Chạy test script
- [ ] Bước 7: Xem log → Debug nếu cần

---

**Bạn cần giúp ở bước nào?** 👉 Hãy hỏi, tôi sẽ chỉ cụ thể!
