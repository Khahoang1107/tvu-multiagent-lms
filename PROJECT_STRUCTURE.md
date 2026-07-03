# 📁 Tổ Chức Mã Nguồn – Multi-Agent LMS System
# Đại Học Trà Vinh | Architecture Guide v2.0

> **Nguyên tắc thiết kế**: Clean Architecture + Domain-Driven Design (DDD)
> **Phong cách**: Mỗi Agent là một bounded context độc lập, giao tiếp qua message passing
> **Convention**: PEP 8 + Google Python Style Guide

---

## 1. TỔNG QUAN CẤU TRÚC MONOREPO

```
mas-lms/                                    ← Root monorepo
│
├── 📁 agents/                              ← Tất cả BDI Agents
│   ├── orchestrator/
│   ├── student_model/
│   ├── content/
│   ├── assessment/
│   ├── recommendation/
│   ├── monitoring/
│   ├── critic/                             ← 🆕 Critic Agent (Meta-Cognition)
│   ├── digital_twin/                       ← 🆕 Digital Twin Agent
│   └── multimodal/                         ← 🆕 Multimodal Agent
│
├── 📁 core/                                ← Module dùng chung (shared kernel)
│   ├── base_agent.py                       ← Abstract BDI Agent class
│   ├── message_bus.py                      ← Inter-agent communication
│   ├── event_store.py                      ← Ghi lịch sử mọi events
│   └── config.py                           ← Global settings
│
├── 📁 domain/                              ← Business entities & logic
│   ├── models/                             ← Pydantic data models
│   ├── repositories/                       ← Database access interfaces
│   └── services/                           ← Domain service logic
│
├── 📁 infrastructure/                      ← Kết nối bên ngoài
│   ├── database/                           ← PostgreSQL, Neo4j, Redis
│   ├── lms/                                ← Moodle API adapter
│   ├── llm/                                ← LLM clients (OpenAI, local)
│   └── vector_store/                       ← Chroma / Weaviate
│
├── 📁 api/                                 ← FastAPI REST layer
│   ├── routers/
│   ├── middleware/
│   └── schemas/
│
├── 📁 dashboard/                           ← React TypeScript frontend
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── sdk/                            ← Behavior Tracker SDK
│   │   └── hooks/
│   └── package.json
│
├── 📁 federated/                           ← 🆕 Federated Learning (Flower)
│   ├── fl_server.py
│   ├── fl_client.py
│   └── dp_utils.py
│
├── 📁 xai/                                 ← 🆕 Explainability Layer
│   ├── shap_explainer.py
│   ├── conversational_xai.py
│   └── fairness_audit.py
│
├── 📁 knowledge_graph/                     ← Neo4j KG services
│   ├── ontology.py
│   ├── kg_client.py
│   └── kg_embeddings.py
│
├── 📁 knowledge_tracing/                   ← KT models
│   ├── models/
│   └── trainer.py
│
├── 📁 tests/                               ← Test suite
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── 📁 notebooks/                           ← Jupyter notebooks nghiên cứu
│
├── 📁 data/                                ← Uploads và benchmark assets
│   └── benchmarks/
│
├── 📁 scripts/                             ← Utility scripts
│   ├── seed_project_management_portal_mongo.py
│   ├── seed_project_management_test_system_simulated.py
│   └── run_experiment.py
│
├── 📁 docker/                              ← Docker configs
│   └── docker-compose.yml
│
├── pyproject.toml                          ← Poetry / PEP 517
├── .env.example
└── README.md
```

---

## 2. QUY TẮC PHÁT TRIỂN MỖI AGENT

### 2.1 Cấu Trúc Bắt Buộc Của Mỗi Agent

Mỗi agent **phải có đủ** các thành phần sau (BDI Architecture):

```
agents/<agent_name>/
│
├── __init__.py                 ← Export public interface
│
├── agent.py                    ← [BẮT BUỘC] Core agent class (kế thừa BaseAgent)
│                               ← Chứa: Beliefs, Desires, Intentions
│
├── beliefs.py                  ← [BẮT BUỘC] State management (dữ liệu agent biết)
│
├── intentions.py               ← [BẮT BUỘC] Action handlers (agent làm gì)
│
├── schemas.py                  ← [BẮT BUỘC] Input/Output Pydantic models
│
├── tools.py                    ← [TÙY CHỌN] LangChain tools agent có thể dùng
│
├── prompts/                    ← [TÙY CHỌN] LLM prompt templates
│   ├── system.txt
│   └── reflection.txt
│
└── tests/
    ├── test_agent.py
    └── test_intentions.py
```

### 2.2 BaseAgent – Lớp Trừu Tượng Bắt Buộc

```python
# core/base_agent.py
from abc import ABC, abstractmethod
from typing import Any
from pydantic import BaseModel
import logging

logger = logging.getLogger(__name__)

class AgentMessage(BaseModel):
    """Tin nhắn chuẩn giữa các agents"""
    sender: str          # agent name
    receiver: str        # agent name hoặc "broadcast"
    intent: str          # ý định: "REQUEST", "INFORM", "QUERY", "CONFIRM"
    content: dict        # nội dung tin nhắn
    correlation_id: str  # để track conversation
    timestamp: str

class BaseAgent(ABC):
    """
    Abstract BDI Agent – tất cả agents PHẢI kế thừa class này.

    BDI = Beliefs + Desires + Intentions
    Beliefs  = agent biết gì (dữ liệu/state)
    Desires  = agent muốn gì (mục tiêu)
    Intentions = agent đang làm gì (action plan)
    """

    # ============================================================
    # PHẦN 1: Constructor bắt buộc override
    # ============================================================
    def __init__(self, agent_id: str, config: dict):
        self.agent_id = agent_id
        self.config = config
        self._beliefs = {}          # internal state
        self._message_bus = None    # injected by orchestrator
        logger.info(f"Agent [{self.agent_id}] initialized")

    # ============================================================
    # PHẦN 2: Methods BẮT BUỘC override trong subclass
    # ============================================================
    @abstractmethod
    async def perceive(self, event: dict) -> None:
        """
        Nhận sự kiện từ môi trường (LMS events, messages).
        Đây là điểm vào DUY NHẤT cho dữ liệu bên ngoài.

        Args:
            event: Raw event dict từ message bus hoặc LMS webhook
        """
        ...

    @abstractmethod
    async def reason(self) -> list[str]:
        """
        Suy luận dựa trên Beliefs hiện tại → quyết định Intentions.
        Trả về danh sách intentions cần thực thi.

        Returns:
            List of intention names to execute
        """
        ...

    @abstractmethod
    async def act(self, intentions: list[str]) -> list[AgentMessage]:
        """
        Thực thi intentions → sinh ra AgentMessages gửi đến agents khác.

        Args:
            intentions: List of intention names from reason()
        Returns:
            List of messages to send via message bus
        """
        ...

    # ============================================================
    # PHẦN 3: Methods CÓ THỂ override (có default implementation)
    # ============================================================
    async def run_cycle(self, event: dict) -> None:
        """
        Vòng lặp BDI chính: Perceive → Reason → Act.
        KHÔNG cần override trừ khi có lý do đặc biệt.
        """
        await self.perceive(event)
        intentions = await self.reason()
        if intentions:
            messages = await self.act(intentions)
            for msg in messages:
                await self._message_bus.publish(msg)

    async def handle_message(self, message: AgentMessage) -> None:
        """Nhận message từ agent khác → convert thành event → perceive"""
        await self.perceive({"source": "agent_message", "data": message.dict()})

    def update_belief(self, key: str, value: Any) -> None:
        """Thread-safe belief update"""
        self._beliefs[key] = value

    def get_belief(self, key: str, default: Any = None) -> Any:
        return self._beliefs.get(key, default)
```

---

## 3. CHI TIẾT TỪNG AGENT MODULE

### 3.1 Orchestrator Agent

```
agents/orchestrator/
│
├── agent.py                    ← OrchestratorAgent(BaseAgent)
│   # Responsibilities:
│   # - Nhận LMS events → route đến đúng agent
│   # - Quản lý workflow (LangGraph state machine)
│   # - Conflict resolution khi agents bất đồng
│   # - Human-in-the-loop: forward low-confidence cases
│
├── workflow.py                 ← [BẮT BUỘC] LangGraph workflow definition
│   # Định nghĩa graph: Node (agent) + Edge (điều kiện chuyển)
│   # Ví dụ:
│   #   START → student_model → recommendation → critic → END
│   #                                          ↓ (confidence < 0.7)
│   #                                     recommendation (retry)
│
├── router.py                   ← [BẮT BUỘC] Event routing logic
│   # Map event_type → list of agents cần notify
│   # EVENT_ROUTES = {
│   #   "quiz_attempt": ["student_model", "assessment", "critic"],
│   #   "video_watched": ["student_model", "multimodal"],
│   #   "login": ["monitoring", "student_model"],
│   # }
│
├── conflict_resolver.py        ← [BẮT BUỘC] Giải quyết mâu thuẫn
│   # Khi Rec Agent và Teacher Override xung đột
│   # Priority: Teacher > Critic-approved AI > Raw AI
│
└── hitl_gateway.py             ← [BẮT BUỘC] Human-in-the-Loop interface
    # Forward: low confidence cases → teacher review queue
    # Receive: teacher override → apply + log preference pair
```

**Workflow LangGraph (bắt buộc cài đặt):**
```python
# agents/orchestrator/workflow.py
from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated
import operator

class LMSState(TypedDict):
    """State được truyền qua toàn bộ workflow"""
    user_id: str
    event: dict
    student_profile: dict           # từ StudentModelAgent
    recommended_path: list          # từ RecommendationAgent
    critic_report: dict             # từ CriticAgent
    final_path: list                # output cuối cùng
    confidence: float
    needs_teacher_review: bool
    reflection_rounds: int

def build_workflow() -> StateGraph:
    graph = StateGraph(LMSState)

    # Định nghĩa các nodes (mỗi node = 1 agent function)
    graph.add_node("update_student_model", student_model_node)
    graph.add_node("generate_recommendation", recommendation_node)
    graph.add_node("critique_path", critic_node)
    graph.add_node("refine_recommendation", refinement_node)
    graph.add_node("teacher_review", hitl_node)
    graph.add_node("deliver_path", delivery_node)

    # Định nghĩa edges (điều kiện chuyển state)
    graph.set_entry_point("update_student_model")
    graph.add_edge("update_student_model", "generate_recommendation")
    graph.add_edge("generate_recommendation", "critique_path")
    graph.add_conditional_edges(
        "critique_path",
        route_after_critique,               # function quyết định đi đâu
        {
            "refine": "refine_recommendation",   # confidence < 0.7
            "teacher": "teacher_review",          # low AND important case
            "deliver": "deliver_path",            # confidence >= 0.7
        }
    )
    graph.add_edge("refine_recommendation", "critique_path")  # loop
    graph.add_edge("teacher_review", "deliver_path")
    graph.add_edge("deliver_path", END)

    return graph.compile()

def route_after_critique(state: LMSState) -> str:
    confidence = state["confidence"]
    rounds = state["reflection_rounds"]
    if confidence >= 0.70 or rounds >= 3:       # converged hoặc max rounds
        return "deliver"
    elif state.get("high_stakes_student"):       # SV có nguy cơ dropout
        return "teacher"
    else:
        return "refine"
```

---

### 3.2 Student Model Agent

```
agents/student_model/
│
├── agent.py                    ← StudentModelAgent(BaseAgent)
│
├── beliefs.py                  ← StudentProfile dataclass + in-memory cache
│   # Beliefs:
│   # - concept_mastery: Dict[concept_id, float]   ← từ KT model
│   # - learning_style: str                         ← VARK
│   # - dropout_risk: float
│   # - weak_concepts: List[str]
│   # - engagement_trend: float
│
├── intentions.py               ← Action handlers
│   # update_knowledge_state(event)   ← gọi KT model inference
│   # predict_dropout_risk()          ← gọi dropout model
│   # detect_learning_style()         ← từ behavior signals (multimodal)
│   # initialize_cold_start(user_id)  ← KG-based init cho user mới
│
├── kt_integration.py           ← [BẮT BUỘC] Kết nối với KT models
│   # Wrapper gọi AKT/SAINT+ model
│   # Cache kết quả inference trong Redis
│
├── dropout_detector.py         ← [BẮT BUỘC] Dropout prediction
│   # Load WeeklyDropoutPredictor model
│   # Predict + alert nếu risk > 0.6
│
└── schemas.py
    # class StudentProfileSchema(BaseModel): ...
    # class KTUpdateEvent(BaseModel): ...
    # class DropoutAlert(BaseModel): ...
```

---

### 3.3 Content Agent (Multimodal)

```
agents/content/
│
├── agent.py                    ← ContentAgent(BaseAgent)
│
├── beliefs.py                  ← ContentKnowledgeBase
│   # Beliefs:
│   # - indexed_activities: Dict[activity_id, ActivityMetadata]
│   # - kg_mapping: Dict[activity_id, List[concept_id]]
│   # - bloom_tags: Dict[activity_id, str]
│
├── intentions.py
│   # index_new_activity(activity)     ← khi GV upload tài nguyên
│   # process_video(video_path)        ← gọi VideoKnowledgeExtractor
│   # process_slide(pdf_path)          ← gọi SlideKnowledgeExtractor
│   # search_relevant_content(query)   ← semantic search trong VectorDB
│
├── processors/                 ← [BẮT BUỘC nếu dùng Multimodal EPIC]
│   ├── video_processor.py      ← Whisper + semantic chunking
│   ├── slide_processor.py      ← CLIP + PyMuPDF + OCR
│   └── text_processor.py       ← PhoBERT NLP pipeline
│
├── behavior_sdk/               ← [BẮT BUỘC] JS SDK wrapper
│   └── event_receiver.py       ← FastAPI endpoint nhận dwell/scroll events
│
└── bloom_tagger.py             ← Auto-tag Bloom's Taxonomy level
```

---

### 3.4 Assessment Agent

```
agents/assessment/
│
├── agent.py                    ← AssessmentAgent(BaseAgent)
│
├── beliefs.py
│   # Beliefs:
│   # - item_bank: Dict[item_id, ItemMetadata]  ← câu hỏi + IRT params
│   # - student_abilities: Dict[user_id, float] ← theta từ IRT
│   # - misconceptions: Dict[user_id, List[str]]
│
├── intentions.py
│   # run_adaptive_test(user_id)   ← CAT với IRT
│   # detect_misconception(response_pattern)
│   # generate_quiz(concept_id, bloom_level)  ← auto-generate
│   # update_item_params(responses)           ← IRT calibration
│
├── irt/                        ← [BẮT BUỘC]
│   ├── irt_model.py            ← 2PL/3PL IRT
│   └── cat_engine.py           ← Computerized Adaptive Testing
│
├── misconception_detector.py   ← [BẮT BUỘC]
│
└── quiz_generator.py           ← [TÙY CHỌN] LLM-based question generation
```

---

### 3.5 Recommendation Agent

```
agents/recommendation/
│
├── agent.py                    ← RecommendationAgent(BaseAgent)
│
├── beliefs.py
│   # Beliefs:
│   # - user_item_matrix: sparse matrix (CF)
│   # - item_embeddings: Dict[item_id, np.array] (CBF)
│   # - kg_paths: cache of KG-based paths
│   # - rl_policy: trained DQN policy
│
├── intentions.py
│   # generate_path(student_profile, feedback=None)
│   # ← feedback: CriticReport (từ Critic Agent nếu refine)
│   # recommend_next_item(user_id)
│   # explain_recommendation(user_id, item_id)  ← gọi XAI module
│
├── models/                     ← [BẮT BUỘC]
│   ├── collaborative_filter.py ← ALS Matrix Factorization (Surprise/LightFM)
│   ├── content_based.py        ← Cosine similarity trên embeddings
│   ├── kg_recommender.py       ← KG path-based recommendation (KGAT)
│   ├── sequential_model.py     ← GRU4Rec / SASRec
│   └── rl_optimizer.py         ← DQN learning path optimizer
│
├── hybrid_engine.py            ← [BẮT BUỘC] Combine tất cả models
│   # Weighted ensemble: CF * w1 + CBF * w2 + KG * w3 + RL * w4
│   # Weights học từ teacher feedback (RLHF)
│
└── dpo_trainer.py              ← [BẮT BUỘC] RLHF-lite với DPO
    # Input: preference pairs từ teacher overrides
    # Output: updated hybrid weights
```

---

### 3.6 Critic Agent (EPIC 10 – BẮT BUỘC NẾU DỰ ÁN TARGET Q1)

```
agents/critic/
│
├── agent.py                    ← CriticAgent(BaseAgent)
│
├── beliefs.py
│   # CONSTITUTION: Dict[str, Any]  ← nguyên tắc sư phạm cố định
│   # reflection_history: List[str]  ← verbal reflections đã sinh
│
├── intentions.py
│   # critique_path(path, student_profile) → CriticReport
│   # generate_verbal_reflection(issues)  → str (LLM)
│   # suggest_refinements(report)         → List[str]
│
├── criteria/                   ← [BẮT BUỘC] Mỗi file = 1 tiêu chí
│   ├── overload_checker.py     ← Kiểm tra quá tải thời gian
│   ├── redundancy_checker.py   ← Cosine similarity giữa activities
│   ├── bloom_coherence.py      ← Bloom's Taxonomy progression
│   ├── prerequisite_validator.py ← Query KG kiểm tra prerequisite
│   └── diversity_checker.py    ← Đảm bảo đa dạng loại tài nguyên
│
└── confidence_scorer.py        ← [BẮT BUỘC] Tổng hợp Confidence Score
    # confidence = weighted_sum(5 criteria scores)
    # weights có thể học từ teacher feedback
```

---

### 3.7 Digital Twin Agent (EPIC 10)

```
agents/digital_twin/
│
├── agent.py                    ← DigitalTwinAgent(BaseAgent)
│
├── beliefs.py
│   # twins: Dict[user_id, StudentDigitalTwin]  ← in-memory twins
│
├── intentions.py
│   # update_twin(user_id, event)       ← cập nhật real-time
│   # simulate_path(user_id, path)      ← Monte Carlo simulation
│   # counterfactual(user_id, A, B)     ← so sánh 2 lộ trình
│   # predict_dropout_weekly(user_id)   ← LSTM weekly prediction
│   # apply_forgetting(user_id, days)   ← Ebbinghaus curve
│
├── twin_model.py               ← [BẮT BUỘC] StudentDigitalTwin dataclass
│
├── simulation_engine.py        ← [BẮT BUỘC] Monte Carlo (multithreaded)
│   # N_SIMULATIONS = 1000
│   # Concurrent: ThreadPoolExecutor(max_workers=8)
│
├── dropout_predictor.py        ← [BẮT BUỘC] LSTM + Attention
│
└── persistence.py              ← Serialize/deserialize twin state
    # Lưu twin vào Redis (TTL 24h) + PostgreSQL (permanent)
```

---

### 3.8 Multimodal Agent (EPIC 11)

```
agents/multimodal/
│
├── agent.py                    ← MultimodalAgent(BaseAgent)
│
├── beliefs.py
│   # processed_videos: Dict[video_id, List[KnowledgeAtom]]
│   # processed_slides: Dict[slide_id, List[SlideAtom]]
│   # behavior_sessions: Dict[session_id, BehaviorSession]
│
├── intentions.py
│   # ingest_video(video_path, course_id)
│   # ingest_slides(pdf_path, course_id)
│   # classify_learning_style(user_id) → VARK
│   # compute_difficulty_heatmap(video_id) → Dict[minute, score]
│
├── video/
│   ├── extractor.py            ← [BẮT BUỘC] Whisper pipeline
│   └── chunker.py              ← [BẮT BUỘC] Semantic chunking
│
├── slides/
│   ├── extractor.py            ← [BẮT BUỘC] CLIP + PyMuPDF
│   └── relevance_searcher.py   ← Tìm slide theo câu hỏi SV
│
├── behavior/
│   ├── event_receiver.py       ← [BẮT BUỘC] FastAPI endpoint
│   ├── vark_classifier.py      ← [BẮT BUỘC] GradientBoosting VARK
│   └── heatmap_generator.py    ← Difficulty heatmap
│
└── kg_importer.py              ← [BẮT BUỘC] Import atoms vào Neo4j
```

---

### 3.9 Monitoring Agent

```
agents/monitoring/
│
├── agent.py                    ← MonitoringAgent(BaseAgent)
│
├── beliefs.py
│   # at_risk_students: Set[user_id]
│   # system_health: Dict[metric, float]
│
├── intentions.py
│   # check_engagement_drop(user_id)
│   # send_dropout_alert(user_id, risk_score)
│   # monitor_system_performance()
│
├── alerting.py                 ← [BẮT BUỘC] Alert rules + channels
│   # Email / Moodle notification / Dashboard badge
│
└── anomaly_detector.py         ← Isolation Forest cho unusual patterns
```

---

## 4. CORE MODULES (BẮT BUỘC CHO MỌI AGENT)

### 4.1 Message Bus – Giao Tiếp Giữa Agents

```python
# core/message_bus.py
# Dùng Redis Pub/Sub hoặc RabbitMQ (production)
# Dùng asyncio Queue (development/testing)

import asyncio
from typing import Callable, Dict, List

class MessageBus:
    """
    Inter-agent communication layer.
    Observer pattern: agents subscribe vào topic, publisher gửi message.

    Topics (bắt buộc đăng ký):
      "lms.events"           ← Raw events từ Moodle webhooks
      "agent.student_model"  ← Messages gửi đến StudentModelAgent
      "agent.recommendation" ← Messages gửi đến RecommendationAgent
      "agent.critic"         ← Messages gửi đến CriticAgent
      "agent.digital_twin"   ← Messages gửi đến DigitalTwinAgent
      "agent.monitoring"     ← Messages gửi đến MonitoringAgent
      "teacher.review"       ← Cases cần giảng viên review
      "broadcast"            ← Gửi đến tất cả agents
    """

    def __init__(self):
        self._subscribers: Dict[str, List[Callable]] = {}
        self._queue: asyncio.Queue = asyncio.Queue()

    def subscribe(self, topic: str, handler: Callable) -> None:
        """Agent đăng ký lắng nghe một topic"""
        if topic not in self._subscribers:
            self._subscribers[topic] = []
        self._subscribers[topic].append(handler)

    async def publish(self, message: "AgentMessage") -> None:
        """Gửi message đến tất cả subscribers của topic"""
        topic = message.receiver if message.receiver != "broadcast" else None
        handlers = (
            self._subscribers.get(topic, []) if topic
            else [h for handlers in self._subscribers.values() for h in handlers]
        )
        await asyncio.gather(*[handler(message) for handler in handlers])

    async def emit_lms_event(self, event: dict) -> None:
        """Nhận raw event từ Moodle → route đến orchestrator"""
        await self.publish(AgentMessage(
            sender="lms_adapter",
            receiver="orchestrator",
            intent="INFORM",
            content=event,
            correlation_id=event.get("event_id", ""),
            timestamp=datetime.utcnow().isoformat()
        ))
```

### 4.2 Event Store – Ghi Lịch Sử

```python
# core/event_store.py
# Ghi lại TẤT CẢ events để:
# (1) Debug và audit
# (2) Research: replay events để phân tích
# (3) Training data cho RLHF

from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

class EventStore:
    """
    Append-only log của mọi events trong hệ thống.
    Không bao giờ UPDATE hoặc DELETE – chỉ INSERT.

    Schema:
    CREATE TABLE events (
        id          SERIAL PRIMARY KEY,
        event_type  VARCHAR(100) NOT NULL,
        source      VARCHAR(50),       -- "lms" | "agent" | "teacher"
        user_id     INTEGER,
        payload     JSONB NOT NULL,
        created_at  TIMESTAMPTZ DEFAULT NOW()
    );
    """

    def __init__(self, db_session: AsyncSession):
        self.db = db_session

    async def append(
        self,
        event_type: str,
        payload: dict,
        source: str = "system",
        user_id: int = None
    ) -> int:
        """Ghi event mới. Trả về event_id."""
        event = Event(
            event_type=event_type,
            source=source,
            user_id=user_id,
            payload=payload,
            created_at=datetime.utcnow()
        )
        self.db.add(event)
        await self.db.commit()
        return event.id

    async def replay(
        self,
        from_timestamp: datetime,
        event_types: list = None
    ) -> list:
        """Replay events từ một thời điểm (dùng cho analysis)"""
        query = select(Event).where(Event.created_at >= from_timestamp)
        if event_types:
            query = query.where(Event.event_type.in_(event_types))
        result = await self.db.execute(query)
        return result.scalars().all()
```

### 4.3 Config – Cấu Hình Tập Trung

```python
# core/config.py
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    """
    Tất cả cấu hình được load từ .env file.
    KHÔNG bao giờ hardcode credentials trong code.
    """

    # === App ===
    APP_NAME: str = "MAS-LMS Trà Vinh"
    DEBUG: bool = False
    LOG_LEVEL: str = "INFO"

    # === Database ===
    DATABASE_URL: str                    # postgresql+asyncpg://...
    REDIS_URL: str = "redis://localhost:6379"

    # === Neo4j (Knowledge Graph) ===
    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str

    # === LLM ===
    OPENAI_API_KEY: str
    OPENAI_MODEL: str = "gpt-4o"
    LLM_TEMPERATURE: float = 0.0        # 0.0 cho critic, 0.7 cho NLG

    # === Moodle ===
    MOODLE_BASE_URL: str
    MOODLE_TOKEN: str

    # === Critic Agent ===
    REFLECTION_THRESHOLD: float = 0.70  # confidence < 70% → refine
    MAX_REFLECTION_ROUNDS: int = 3

    # === Digital Twin ===
    N_SIMULATIONS: int = 1000
    PASSING_GRADE: float = 5.0

    # === Federated Learning ===
    FL_SERVER_ADDRESS: str = "0.0.0.0:8080"
    DP_NOISE_MULTIPLIER: float = 1.1
    DP_CLIP_NORM: float = 1.0
    DP_EPSILON_BUDGET: float = 1.0

    # === Behavior Tracking ===
    BEHAVIOR_FLUSH_INTERVAL_SEC: int = 30

    class Config:
        env_file = ".env"

@lru_cache
def get_settings() -> Settings:
    return Settings()
```

---

## 5. DOMAIN MODELS – CÁC ENTITY TRUNG TÂM

```
domain/models/
│
├── student.py          ← Student, StudentProfile, StudentDigitalTwin
├── activity.py         ← Activity, KnowledgeAtom, VideoChunk, SlideAtom
├── concept.py          ← Concept, Prerequisite relation
├── course.py           ← Course, LearningObjective
├── interaction.py      ← Interaction (user_id, concept_id, is_correct, timestamp)
├── learning_path.py    ← LearningPath, PathItem
├── recommendation.py   ← Recommendation, CriticReport, ConfidenceScore
├── preference.py       ← PreferencePair (cho RLHF/DPO)
└── event.py            ← LMSEvent, BehaviorEvent, AgentMessage
```

**Nguyên tắc domain models:**
```python
# domain/models/learning_path.py
from pydantic import BaseModel, field_validator
from typing import List
from datetime import datetime

class PathItem(BaseModel):
    activity_id: str
    activity_type: str              # "video_chunk" | "slide" | "quiz" | "reading"
    duration_min: int
    bloom_level: str                # "remember" | ... | "create"
    target_concept: str
    date: str                       # ISO date string
    order: int

class LearningPath(BaseModel):
    path_id: str
    user_id: str
    items: List[PathItem]
    generated_at: datetime
    confidence_score: float = 0.0   # từ CriticAgent
    reflection_rounds: int = 0
    override_by_teacher: bool = False

    @field_validator('items')
    def validate_path_not_empty(cls, v):
        if len(v) == 0:
            raise ValueError("Learning path cannot be empty")
        return v

    @property
    def total_duration_hours(self) -> float:
        return sum(item.duration_min for item in self.items) / 60

    @property
    def bloom_levels_sequence(self) -> List[str]:
        return [item.bloom_level for item in self.items]
```

---

## 6. INFRASTRUCTURE LAYER

### 6.1 LMS Adapter (Moodle)

```
infrastructure/lms/
│
├── moodle_client.py    ← [BẮT BUỘC] REST API wrapper
│   # Tất cả calls đến Moodle REST API
│   # Rate limiting + retry logic
│   # Cache responses trong Redis (TTL 5 phút)
│
├── webhook_handler.py  ← [BẮT BUỘC] Nhận events từ Moodle
│   # FastAPI route: POST /webhooks/moodle
│   # Xác thực signature → parse event → emit to message bus
│
└── event_mapper.py     ← [BẮT BUỘC] Map Moodle events → domain events
    # Moodle: "mod_quiz\event\attempt_submitted" → domain: "quiz_attempt"
```

### 6.2 Database Repositories Pattern

```python
# domain/repositories/student_repository.py
# Repository Pattern: tách biệt business logic khỏi database queries

from abc import ABC, abstractmethod

class StudentRepository(ABC):
    """Interface – không biết PostgreSQL hay gì"""

    @abstractmethod
    async def get_by_id(self, user_id: str) -> "StudentProfile": ...

    @abstractmethod
    async def save_profile(self, profile: "StudentProfile") -> None: ...

    @abstractmethod
    async def get_interaction_history(
        self, user_id: str, limit: int = 100
    ) -> list: ...


# infrastructure/database/postgres_student_repository.py
class PostgresStudentRepository(StudentRepository):
    """Concrete implementation dùng PostgreSQL"""
    # ... SQLAlchemy async queries
```

---

## 7. API LAYER – FASTAPI

```
api/
│
├── main.py                 ← FastAPI app entry point
│
├── routers/
│   ├── students.py         ← GET /students/{id}/profile, /path, /recommendations
│   ├── teachers.py         ← GET/POST /teachers/reviews, /overrides
│   ├── recommendations.py  ← POST /recommendations/generate
│   ├── digital_twin.py     ← POST /twin/simulate, /twin/counterfactual
│   ├── xai.py              ← POST /explain, GET /explain/{rec_id}
│   ├── privacy.py          ← GET/PUT/DELETE /privacy/my-data
│   ├── behavior.py         ← POST /behavior-events (từ JS SDK)
│   └── webhooks.py         ← POST /webhooks/moodle
│
├── middleware/
│   ├── auth.py             ← JWT / OAuth2 verification
│   ├── rate_limiter.py     ← Per-user rate limiting
│   ├── logging.py          ← Request/response logging
│   └── privacy_guard.py    ← Kiểm tra consent trước khi process data
│
└── schemas/
    ├── request_schemas.py  ← Input validation (Pydantic)
    └── response_schemas.py ← Output serialization
```

**Entry point ví dụ:**
```python
# api/main.py
from fastapi import FastAPI
from contextlib import asynccontextmanager
from api.routers import students, teachers, recommendations, digital_twin, xai, privacy, behavior, webhooks

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: khởi tạo tất cả agents
    orchestrator = await bootstrap_agents()
    app.state.orchestrator = orchestrator
    yield
    # Shutdown: cleanup
    await orchestrator.shutdown()

app = FastAPI(
    title="MAS-LMS API – Đại học Trà Vinh",
    version="2.0.0",
    lifespan=lifespan
)

# Mount routers
app.include_router(students.router,        prefix="/api/v1/students")
app.include_router(teachers.router,        prefix="/api/v1/teachers")
app.include_router(recommendations.router, prefix="/api/v1/recommendations")
app.include_router(digital_twin.router,    prefix="/api/v1/twin")
app.include_router(xai.router,             prefix="/api/v1/explain")
app.include_router(privacy.router,         prefix="/api/v1/privacy")
app.include_router(behavior.router,        prefix="/api/v1/behavior")
app.include_router(webhooks.router,        prefix="/webhooks")
```

---

## 8. TESTING STRATEGY

```
tests/
│
├── unit/                       ← Test từng class riêng lẻ
│   ├── agents/
│   │   ├── test_critic_agent.py        ← Test 5 criteria riêng biệt
│   │   ├── test_digital_twin.py        ← Test Monte Carlo results
│   │   └── test_recommendation.py
│   ├── domain/
│   │   └── test_learning_path.py
│   └── infrastructure/
│       └── test_moodle_client.py
│
├── integration/                ← Test nhiều components cùng nhau
│   ├── test_full_cycle.py      ← LMS event → recommendation → critic → output
│   ├── test_rlhf_pipeline.py   ← Override → preference pair → DPO training
│   └── test_fl_round.py        ← FL server + 2 clients, 1 round
│
└── e2e/                        ← Test toàn bộ hệ thống (staging environment)
    ├── test_student_journey.py ← SV login → nhận path → làm quiz → path cập nhật
    └── test_teacher_override.py
```

**Quy tắc testing bắt buộc:**
```python
# Mỗi Intention trong agents phải có test
# Mỗi Criterion trong CriticAgent phải có test riêng
# Coverage target: >= 80% cho agents/, >= 70% cho infrastructure/

# Ví dụ test CriticAgent:
# tests/unit/agents/test_critic_agent.py

import pytest
from agents.critic.criteria.overload_checker import OverloadChecker

@pytest.mark.asyncio
async def test_overload_detected_when_too_many_hours():
    """Test: phát hiện quá tải khi tổng thời gian > ngưỡng"""
    checker = OverloadChecker(max_daily_hours=3.0)
    path = [
        {"duration_min": 120, "date": "2026-05-01"},  # 2h
        {"duration_min": 120, "date": "2026-05-01"},  # 2h
    ]  # Tổng 4h trong 1 ngày → quá tải
    overloaded, msg = await checker.check(path, student_profile={"engagement": 0.5})
    assert overloaded is True
    assert "4.0h" in msg

@pytest.mark.asyncio
async def test_no_overload_when_within_limit():
    checker = OverloadChecker(max_daily_hours=3.0)
    path = [{"duration_min": 60, "date": "2026-05-01"}]  # 1h
    overloaded, _ = await checker.check(path, student_profile={"engagement": 0.5})
    assert overloaded is False
```

---

## 9. DEPENDENCY INJECTION PATTERN

```python
# Dùng FastAPI's Depends() để inject tất cả dependencies
# KHÔNG bao giờ tạo instances trong agents trực tiếp

# api/dependencies.py
from functools import lru_cache
from infrastructure.database import get_async_session
from infrastructure.lms.moodle_client import MoodleClient
from core.message_bus import MessageBus

@lru_cache
def get_message_bus() -> MessageBus:
    return MessageBus()

async def get_db():
    async with get_async_session() as session:
        yield session

async def get_moodle_client() -> MoodleClient:
    settings = get_settings()
    return MoodleClient(settings.MOODLE_BASE_URL, settings.MOODLE_TOKEN)

# Trong agent constructor:
class RecommendationAgent(BaseAgent):
    def __init__(
        self,
        agent_id: str,
        config: dict,
        # Dependencies được inject
        student_repo: StudentRepository,
        kg_client: KGClient,
        hybrid_engine: HybridRecommendationEngine,
        event_store: EventStore,
    ):
        super().__init__(agent_id, config)
        self.student_repo = student_repo
        self.kg_client = kg_client
        self.engine = hybrid_engine
        self.event_store = event_store
```

---

## 10. DEPLOYMENT – DOCKER COMPOSE

```yaml
# docker/docker-compose.yml

version: "3.9"

services:

  # === AI Platform ===
  api:
    build: .
    ports: ["8000:8000"]
    environment:
      - DATABASE_URL=postgresql+asyncpg://user:pass@postgres/masdb
      - REDIS_URL=redis://redis:6379
      - NEO4J_URI=bolt://neo4j:7687
    depends_on: [postgres, redis, neo4j]
    command: uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload

  # === Databases ===
  postgres:
    image: postgres:16
    volumes: ["pgdata:/var/lib/postgresql/data"]
    environment: {POSTGRES_DB: masdb, POSTGRES_PASSWORD: pass}

  redis:
    image: redis:7-alpine

  neo4j:
    image: neo4j:5
    ports: ["7474:7474", "7687:7687"]
    environment: {NEO4J_AUTH: "neo4j/password"}

  # === Vector DB ===
  chroma:
    image: chromadb/chroma
    ports: ["8001:8000"]

  # === Message Queue ===
  rabbitmq:
    image: rabbitmq:3-management
    ports: ["5672:5672", "15672:15672"]

  # === Monitoring ===
  prometheus:
    image: prom/prometheus

  grafana:
    image: grafana/grafana
    ports: ["3001:3000"]

  # === FL Server (Flower) ===
  fl_server:
    build: .
    command: python -m federated.fl_server
    ports: ["8080:8080"]

  # === Dashboard ===
  dashboard:
    build: ./dashboard
    ports: ["3000:3000"]

volumes:
  pgdata:
```

---

## 11. CHECKLIST MODULE BẮT BUỘC

Trước khi bắt đầu Sprint bất kỳ, đảm bảo các module sau **đã sẵn sàng**:

### Phase 1: Bootstrapping (Sprint 1–3)
- [x] `core/base_agent.py` – Abstract BDI class
- [x] `core/message_bus.py` – Inter-agent communication
- [x] `core/event_store.py` – Event sourcing
- [x] `core/config.py` – Centralized settings
- [x] `infrastructure/lms/moodle_client.py` – Moodle REST wrapper
- [x] `infrastructure/lms/webhook_handler.py` – Event ingestion
- [x] `domain/models/*.py` – All Pydantic entities
- [x] `docker/docker-compose.yml` – Dev environment

### Phase 2: Core Agents (Sprint 4–13)
- [x] `agents/orchestrator/workflow.py` – LangGraph state machine
- [x] `agents/student_model/kt_integration.py` – KT model bridge
- [x] `agents/recommendation/hybrid_engine.py` – Ensemble recommender
- [x] `knowledge_graph/kg_client.py` – Neo4j query layer
- [x] `knowledge_tracing/models/` – BKT → DKT → AKT → SAINT+

### Phase 3: V2 Features (Sprint 19–24)
- [x] `agents/critic/criteria/*.py` – 5 pedagogical criteria
- [x] `agents/critic/confidence_scorer.py` – Confidence aggregation
- [x] `agents/digital_twin/simulation_engine.py` – Monte Carlo
- [x] `agents/multimodal/video/extractor.py` – Whisper pipeline
- [x] `agents/multimodal/slides/extractor.py` – CLIP + OCR
- [x] `agents/multimodal/behavior/vark_classifier.py` – VARK detection
- [x] `agents/recommendation/dpo_trainer.py` – RLHF-lite
- [x] `federated/fl_server.py` + `federated/fl_client.py` – Flower FL
- [x] `xai/conversational_xai.py` – SHAP + LLM explanations
- [x] `xai/fairness_audit.py` – fairlearn audit

---

*PROJECT_STRUCTURE.md v2.0 | 26/04/2026 | Đại Học Trà Vinh – Multi-Agent LMS*
