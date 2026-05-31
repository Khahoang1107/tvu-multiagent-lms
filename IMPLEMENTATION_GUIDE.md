# 🚀 HƯỚNG DẪN THỰC HIỆN DỰ ÁN TVU MULTI-AGENT LMS
## Từ Zero Đến Deploy - Step by Step

**Cấp độ**: Giáo Sư / Đề tài nghiên cứu  
**Thời gian**: 24–36 tháng (18 Sprints × 2 tuần)  
**Ngôn ngữ**: Python 3.11 + FastAPI + React  
**Repository**: https://github.com/Khahoang1107/tvu-multiagent-lms.git  

---

## 📋 TABLE OF CONTENTS

1. [Overview Dự Án](#overview)
2. [Giai Đoạn 1: Research Foundation (Tháng 1-3)](#giai-doan-1)
3. [Giai Đoạn 2: System Design (Tháng 4-6)](#giai-doan-2)
4. [Giai Đoạn 3: Development - 6 Agents (Tháng 7-12)](#giai-doan-3)
5. [Giai Đoạn 4: Integration & Testing (Tháng 13-24)](#giai-doan-4)
6. [Giai Đoạn 5: Deployment & Publication (Tháng 25-36)](#giai-doan-5)
7. [Quick Reference - Git Commands](#git-commands)

---

## <a name="overview"></a>1. OVERVIEW DỰ ÁN

### 1.1 Mục Đích
Xây dựng hệ thống Multi-Agent AI tích hợp với LMS Đại học Trà Vinh để cá nhân hóa lộ trình học tập của từng sinh viên.

### 1.2 Kiến Trúc Hệ Thống (6 Agents)

```
┌─────────────────────────────────────────┐
│      ORCHESTRATOR AGENT                 │
│   (Điều phối toàn bộ hệ thống)           │
└────┬──────────┬──────────┬──────────┬───┘
     │          │          │          │
┌────▼──┐  ┌───▼───┐  ┌───▼────┐  ┌──▼────┐
│Student│  │Content│  │Assess- │  │Recom- │
│Model  │  │Agent  │  │ment    │  │dation │
│Agent  │  │       │  │Agent   │  │Agent  │
└───┬───┘  └───┬───┘  └───┬────┘  └───┬───┘
    │          │          │          │
    └──────────┼──────────┼──────────┘
               │
        ┌──────▼──────┐
        │Monitoring   │
        │Agent        │
        └─────────────┘
```

**6 Core Agents:**
1. **Orchestrator Agent** - Điều phối, ra quyết định
2. **Student Model Agent** - Xây dựng hồ sơ học tập (Knowledge Tracing)
3. **Content Agent** - Phân tích & indexing nội dung (NLP, RAG)
4. **Assessment Agent** - Đánh giá kiến thức & phát hiện điểm yếu
5. **Recommendation Agent** - Đề xuất lộ trình cá nhân (Collaborative Filtering)
6. **Monitoring Agent** - Theo dõi & cảnh báo sớm

### 1.3 Tech Stack

**Backend:**
- Language: Python 3.11+
- Framework: FastAPI
- Orchestration: LangGraph / AutoGen
- Database: PostgreSQL + Redis
- Vector DB: Chroma / Weaviate
- ML: PyTorch, Transformers (PhoBERT)

**DevOps:**
- Containerization: Docker + Docker Compose
- CI/CD: GitHub Actions
- Monitoring: Prometheus + Grafana

**Frontend:**
- Framework: React 18 + TypeScript
- UI: Tailwind CSS + Shadcn/ui

### 1.4 Repository Structure

```
tvu-multiagent-lms/  (Monorepo)
├── agents/
│   ├── orchestrator/
│   ├── student_model/
│   ├── content/
│   ├── assessment/
│   ├── recommendation/
│   └── monitoring/
├── core/             (Shared kernel)
├── domain/           (Business logic)
├── infrastructure/   (External integrations)
├── api/              (FastAPI REST layer)
├── tests/
├── docker/
├── scripts/
└── docs/
```

---

## <a name="giai-doan-1"></a>2. GIAI ĐOẠN 1: RESEARCH FOUNDATION (Tháng 1-3)

### 2.1 Sprint 1: Literature Review & Environment Setup

#### Task 1.1: Systematic Literature Review
**Thời gian:** 2 tuần  
**Mục tiêu:** Đọc & phân loại 80+ papers

**Cách thực hiện:**
1. Setup Zotero (https://zotero.org)
   - Download & install
   - Tạo account
   - Install Firefox extension

2. Tìm kiếm papers trên:
   - Google Scholar
   - IEEE Xplore
   - ACM Digital Library
   - Scopus

3. Keywords:
   ```
   - "multi-agent adaptive learning"
   - "knowledge tracing deep learning"
   - "personalized recommendation LMS"
   - "intelligent tutoring systems"
   - "Bayesian knowledge tracing"
   ```

4. Phân loại vào Notion table:
   | Paper | Year | Method | Dataset | Metrics | Limitations |
   |-------|------|--------|---------|---------|-------------|

5. **Deliverable:** 
   - Excel/Notion table 80 papers
   - Mind map Obsidian
   - Summary document (5-10 trang)

#### Task 1.2: Setup Dev Environment
**Thời gian:** 1 tuần  
**Mục tiêu:** Local dev environment ready

**Cách thực hiện:**

1. Install Python 3.11
   ```powershell
   winget install Python.Python.3.11
   python --version  # Verify
   ```

2. Install Git
   ```powershell
   winget install Git.Git
   git --version
   ```

3. Install Docker Desktop
   - Download: https://www.docker.com/products/docker-desktop
   - Install & restart

4. Install VS Code + Extensions
   ```powershell
   winget install Microsoft.VisualStudioCode
   code --install-extension ms-python.python
   code --install-extension ms-python.vscode-pylance
   code --install-extension GitHub.copilot
   code --install-extension eamodio.gitlens
   ```

5. Clone repository
   ```powershell
   cd D:\Multi-Agent
   git clone https://github.com/Khahoang1107/tvu-multiagent-lms.git
   cd tvu-multiagent-lms
   ```

6. Create virtual environment
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -e ".[dev]"
   ```

7. **Deliverable:**
   - Environment ready
   - Repo cloned
   - Tests pass: `pytest tests/ -v`

#### Task 1.3: Gap Analysis & Research Questions
**Thời gian:** 1 tuần  
**Mục tiêu:** Xác định research gaps

**Cách thực hiện:**

1. Từ 80 papers, liệt kê limitations
2. Nhóm limitations giống nhau
3. Xác định top 5 gaps không ai giải
4. Viết 5 Research Questions:
   - RQ1: Multi-Agent architecture có cải thiện personalization?
   - RQ2: Deep Learning KT có tốt hơn BKT trong bối cảnh VN?
   - RQ3: KG-enhanced RecSys có giải cold-start?
   - RQ4: System công bằng vs. nhóm sinh viên khác?
   - RQ5: Explainable AI tăng trust?

5. **Deliverable:**
   - Gap Analysis document (5 trang)
   - 5 Research Questions rõ ràng
   - Literature map diagram

### 2.2 Sprint 2: LMS Analysis & Requirements

#### Task 2.1: Phân Tích Moodle TVU
**Thời gian:** 1 tuần  
**Mục tiêu:** Hiểu LMS hiện tại

**Cách thực hiện:**

1. Liên hệ Phòng Đào tạo:
   - Lấy Moodle admin access
   - Lấy database access hoặc dumps
   - Hỏi: Moodle version, installed plugins

2. Khám phá Moodle API:
   ```bash
   # Enable web services
   Admin → Plugins → Web services → Overview
   
   # Create token
   Admin → Web services → Tokens → Create
   
   # Test endpoint
   curl "http://localhost/webservice/rest/server.php?wstoken=TOKEN&wsfunction=core_user_get_users&moodlewsrestformat=json"
   ```

3. Map database schema (5 bảng chính):
   - mdl_user (users)
   - mdl_course (courses)
   - mdl_enrol (enrollments)
   - mdl_quiz_attempts (quiz data)
   - mdl_logstore_standard_log (activity logs)

4. **Deliverable:**
   - LMS Specification document
   - ER Diagram (5 tables)
   - API endpoints list
   - Sample data (anonymized)

#### Task 2.2: Requirements Engineering
**Thời gian:** 1 tuần  
**Mục tiêu:** Xác định yêu cầu hệ thống

**Cách thực hiện:**

1. Functional Requirements (20+):
   - FR1: Hệ thống phải lấy dữ liệu từ Moodle API
   - FR2: Agents giao tiếp qua message queue
   - FR3: Tính toán student knowledge state real-time
   - ...

2. Non-Functional Requirements:
   - Performance: API response < 100ms
   - Scalability: Support 10,000+ students
   - Security: Encrypt sensitive data
   - Availability: 99% uptime

3. User Stories:
   ```
   As a student,
   I want to see personalized learning recommendations
   So that I can focus on weak areas
   
   Acceptance Criteria:
   - Recommendations based on current knowledge
   - Updated weekly
   - Explainable why recommended
   ```

4. **Deliverable:**
   - SRS (System Requirements Specification)
   - Use Case Diagram
   - User Stories (10+)

---

## <a name="giai-doan-2"></a>3. GIAI ĐOẠN 2: SYSTEM DESIGN (Tháng 4-6)

### 3.1 Sprint 3-4: Architecture & Database Design

#### Task 3.1: Design BDI Agent Architecture
**Thời gian:** 2 tuần

**Cách thực hiện:**

1. Define Agent Communication Protocol
   ```
   Message Format:
   {
     "sender": "orchestrator",
     "receiver": "student_model",
     "intent": "GET_STUDENT_MODEL",
     "payload": {"student_id": 123},
     "correlation_id": "abc-123"
   }
   ```

2. Design 3 Communication Patterns:
   - **Sync (API)**: Direct calls, real-time response
   - **Async (Queue)**: RabbitMQ/Redis, background tasks
   - **Event (Pub/Sub)**: Broadcast events

3. Draw Sequence Diagrams (10+ scenarios):
   - Quiz completion → KT update → Recommendation
   - Student login → Dashboard data fetch
   - Batch training → KT model update

4. **Deliverable:**
   - System Architecture Document (SAD)
   - Sequence Diagrams (Mermaid/UML)
   - Protocol Specification

#### Task 3.2: Database Schema Design
**Thời gian:** 1 tuần

**Cách thực hiện:**

1. Design PostgreSQL schema:
   ```sql
   -- Student table
   CREATE TABLE students (
     id SERIAL PRIMARY KEY,
     moodle_user_id INT UNIQUE,
     learning_style VARCHAR(10),
     created_at TIMESTAMP
   );
   
   -- Knowledge state table
   CREATE TABLE knowledge_states (
     id SERIAL PRIMARY KEY,
     student_id INT REFERENCES students,
     concept_id INT,
     mastery_prob FLOAT,
     updated_at TIMESTAMP
   );
   
   -- Learning paths table
   CREATE TABLE learning_paths (
     id SERIAL PRIMARY KEY,
     student_id INT REFERENCES students,
     recommended_path JSONB,
     generated_at TIMESTAMP,
     status VARCHAR(20)
   );
   ```

2. Define Vector DB schema (Chroma):
   ```
   Collection: learning_content
   - document_id
   - content_text
   - embeddings (768-dim)
   - metadata: {difficulty, learning_objectives, prerequisites}
   ```

3. Design Redis cache keys:
   ```
   student:{id}:beliefs
   student:{id}:learning_state
   concept:{id}:embeddings
   ```

4. **Deliverable:**
   - ER Diagram (DbDiagram.io)
   - SQL schema script
   - Vector DB design doc

#### Task 3.3: API Specification
**Thời gian:** 1 tuần

**Cách thực hiện:**

1. Define REST API endpoints (OpenAPI 3.0):
   ```
   GET /api/students/{id}/model
   - Get student knowledge model
   
   POST /api/recommendations
   - Generate personalized recommendations
   
   GET /api/content/search
   - Semantic search learning materials
   
   PUT /api/assessment/{id}/evaluate
   - Evaluate quiz/assessment
   ```

2. Create OpenAPI spec (swagger.yaml):
   ```yaml
   openapi: 3.0.0
   info:
     title: TVU Multi-Agent LMS API
     version: 1.0.0
   paths:
     /api/students/{id}/model:
       get:
         summary: Get student knowledge model
         parameters:
           - name: id
             in: path
             required: true
             schema:
               type: integer
   ```

3. **Deliverable:**
   - OpenAPI 3.0 specification
   - Swagger documentation
   - API endpoints list (50+)

---

## <a name="giai-doan-3"></a>4. GIAI ĐOẠN 3: DEVELOPMENT - 6 AGENTS (Tháng 7-12)

**6 Sprints, 1 sprint = 1 agent + integrate core**

### 4.1 Sprint 5: Orchestrator Agent

#### Task 4.1.1: Setup Core Infrastructure
```powershell
# 1. Checkout feature branch
git checkout feature/orchestrator-agent

# 2. Create base agent class
# File: core/base_agent.py
# - Define BDI cycle
# - Perceive, Reason, Act methods
# - Message handling

# 3. Create message bus
# File: core/message_bus.py
# - API router for sync calls
# - Redis queue for async
# - Event dispatcher

# 4. Create config
# File: core/config.py
# - Load .env
# - Service registry
```

#### Task 4.1.2: Implement Orchestrator Agent
```python
# File: agents/orchestrator/agent.py

class OrchestratorAgent(BaseAgent):
    """Main coordination agent"""
    
    async def perceive(self, event):
        """Receive events from LMS or other agents"""
        pass
    
    async def reason(self):
        """Decide which agents to call"""
        # If student_quiz_completed:
        #   - Call Student Model Agent
        #   - Call Assessment Agent
        #   - Call Recommendation Agent
        pass
    
    async def act(self, intentions):
        """Execute orchestration logic"""
        # Send messages to other agents
        # Coordinate workflows
        pass
```

#### Task 4.1.3: Test & Deploy
```bash
# 1. Unit tests
pytest agents/orchestrator/tests/ -v

# 2. Integration tests
pytest tests/integration/test_orchestrator.py -v

# 3. Commit & push
git add agents/orchestrator/
git commit -m "feat: implement orchestrator agent"
git push origin feature/orchestrator-agent

# 4. Create Pull Request & merge to develop
gh pr create --base develop --title "Add Orchestrator Agent"
# After review & approve:
gh pr merge --squash
```

### 4.2 Sprint 6: Student Model Agent (Knowledge Tracing)

#### Task 4.2.1: Implement Knowledge Tracing Models
```python
# File: agents/student_model/models/bkt.py
# Bayesian Knowledge Tracing

class BayesianKnowledgeTracing:
    """BKT model for knowledge state"""
    
    def __init__(self):
        # p_init: initial knowledge
        # p_transit: prob. of transition from unknown to known
        # p_slip: prob. of error when known
        # p_guess: prob. of correct when unknown
        pass
    
    def update(self, student_id, concept_id, correct):
        """Update knowledge probability after answer"""
        pass

# File: agents/student_model/models/dkt.py
# Deep Knowledge Tracing (Optional, more advanced)
```

#### Task 4.2.2: Training Pipeline
```python
# File: agents/student_model/trainer/train.py

class KTTrainer:
    """Train KT model on historical data"""
    
    def load_data(self, moodle_db):
        """Load quiz attempts from Moodle"""
        pass
    
    def train(self, model, epochs=100):
        """Train model with SGD"""
        pass
    
    def evaluate(self, test_set):
        """Compute accuracy, precision, recall"""
        pass
```

#### Task 4.2.3: API & Integration
```python
# File: agents/student_model/api.py

@app.get("/api/student/{id}/model")
async def get_student_model(id: int):
    """Return student knowledge state"""
    return {"student_id": id, "knowledge_state": {...}}

@app.post("/api/student/{id}/update")
async def update_knowledge(id: int, quiz_data: dict):
    """Update student knowledge after quiz"""
    pass
```

### 4.3 Sprint 7: Content Agent (NLP + RAG)

#### Task 4.3.1: Content Indexing
```python
# File: agents/content/indexing/vector_indexer.py

class VectorIndexer:
    """Index learning materials into vector DB"""
    
    def crawl_moodle(self):
        """Extract all resources from Moodle"""
        # PDF slides, video transcripts, lecture notes
        pass
    
    def embed(self, text):
        """Generate embeddings (768-dim from PhoBERT)"""
        from transformers import AutoModel, AutoTokenizer
        model = AutoModel.from_pretrained("vinai/phobert-base")
        embeddings = model.encode(text)
        return embeddings
    
    def index(self, doc_id, embeddings, metadata):
        """Store in Chroma vector DB"""
        self.collection.add(
            ids=[doc_id],
            embeddings=[embeddings],
            metadatas=[metadata]
        )
```

#### Task 4.3.2: Semantic Search & RAG
```python
# File: agents/content/rag/retriever.py

class RAGRetriever:
    """Retrieve relevant content + generate explanation"""
    
    def retrieve(self, query, top_k=5):
        """Find top-k similar documents"""
        query_embedding = embed(query)
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        return results
    
    def generate_explanation(self, concept, retrieved_docs):
        """Use LLM to generate explanation"""
        # Call GPT-4o or local LLM
        prompt = f"Explain {concept} based on: {retrieved_docs}"
        explanation = llm.generate(prompt)
        return explanation
```

### 4.3.3: Auto Question Generation from Video & Documents (NEW FEATURE)

**Tại sao thêm?**
- Tự động tạo câu hỏi từ video/slides → Learning gain +25-35%
- Spaced repetition → Retention +100%
- Continuous assessment → More accurate Knowledge Tracing

#### Sub-Task 4.3.3.1: Video Question Extraction

```python
# File: agents/content/video/question_extractor.py

from transformers import pipeline
from langchain import ChatOpenAI, PromptTemplate
import whisper
import requests

class VideoQuestionExtractor:
    """Extract questions từ video lectures"""
    
    def __init__(self):
        # Speech-to-text: Whisper (free, local)
        self.whisper_model = whisper.load_model("base")
        
        # Question generation: LLM
        self.llm = ChatOpenAI(model="gpt-4o", temperature=0.7)
        
        # NER: Named Entity Recognition
        self.ner = pipeline("ner", model="xlm-roberta-base")
    
    def download_video(self, video_url):
        """Download video from Moodle"""
        response = requests.get(video_url, stream=True)
        with open("temp_video.mp4", "wb") as f:
            f.write(response.content)
        return "temp_video.mp4"
    
    def transcribe_audio(self, video_path, language="vi"):
        """
        Transcribe video audio to text using Whisper
        
        Whisper models: tiny, base, small, medium, large
        - tiny: Fast, lower accuracy
        - base: Good balance (recommended)
        - large: Slowest, highest accuracy
        """
        result = self.whisper_model.transcribe(
            video_path,
            language=language,
            fp16=False  # Use if no GPU
        )
        
        transcript = result["text"]
        return {
            "full_text": transcript,
            "segments": result["segments"]
        }
    
    def extract_concepts(self, transcript):
        """Extract key concepts using NER + keywords"""
        # Method 1: NER (Named Entities)
        entities = self.ner(transcript[:512])
        
        # Method 2: Keyword extraction (simple)
        keywords = extract_keywords(transcript)
        
        # Method 3: LLM-based extraction
        prompt = """
        Extract 5-10 key concepts/topics from this educational content:
        
        Content: {content}
        
        Return as JSON: {{"concepts": ["concept1", "concept2", ...]}}
        """
        
        result = self.llm.invoke(
            PromptTemplate(template=prompt, input_variables=["content"]).format(
                content=transcript[:1000]
            )
        )
        
        return parse_json(result.content)
    
    def generate_questions(self, concepts, transcript):
        """Generate questions at different difficulty levels"""
        
        questions = []
        
        # For each concept, generate 3-5 questions
        for concept in concepts[:10]:  # Limit to 10 concepts
            
            # Easy: Multiple choice - Recall
            easy_prompt = f"""
            Create 2 easy multiple-choice questions about "{concept}" based on:
            
            Content: {transcript[:2000]}
            
            Format:
            {{
                "questions": [
                    {{
                        "text": "Question text?",
                        "options": ["A", "B", "C", "D"],
                        "answer": "A",
                        "difficulty": "easy",
                        "type": "multiple_choice"
                    }}
                ]
            }}
            """
            
            easy_q = self.llm.invoke(easy_prompt)
            questions.extend(parse_json(easy_q.content)["questions"])
            
            # Medium: Short answer - Understanding
            medium_prompt = f"""
            Create 2 medium-level short answer questions about "{concept}":
            
            Content: {transcript[:2000]}
            
            Format:
            {{
                "questions": [
                    {{
                        "text": "Why/How does ...?",
                        "keywords": ["keyword1", "keyword2"],
                        "difficulty": "medium",
                        "type": "short_answer"
                    }}
                ]
            }}
            """
            
            medium_q = self.llm.invoke(medium_prompt)
            questions.extend(parse_json(medium_q.content)["questions"])
            
            # Hard: Essay - Analysis/Application
            hard_prompt = f"""
            Create 1 hard essay question about "{concept}" for application/analysis:
            
            Content: {transcript[:2000]}
            
            Format:
            {{
                "questions": [
                    {{
                        "text": "How would you apply ... to solve ...?",
                        "difficulty": "hard",
                        "type": "essay"
                    }}
                ]
            }}
            """
            
            hard_q = self.llm.invoke(hard_prompt)
            questions.extend(parse_json(hard_q.content)["questions"])
        
        return questions
    
    def process_video(self, video_url, output_format="json"):
        """
        Complete pipeline:
        1. Download → 2. Transcribe → 3. Extract concepts → 4. Generate questions
        """
        
        print(f"[1/4] Downloading video...")
        video_file = self.download_video(video_url)
        
        print(f"[2/4] Transcribing audio (this may take a few minutes)...")
        transcript_data = self.transcribe_audio(video_file)
        
        print(f"[3/4] Extracting key concepts...")
        concepts = self.extract_concepts(transcript_data["full_text"])
        
        print(f"[4/4] Generating questions...")
        questions = self.generate_questions(
            concepts["concepts"],
            transcript_data["full_text"]
        )
        
        result = {
            "video_id": video_url,
            "transcript": transcript_data["full_text"],
            "concepts": concepts["concepts"],
            "questions": questions,
            "num_questions": len(questions),
            "question_types": {
                "easy": len([q for q in questions if q.get("difficulty") == "easy"]),
                "medium": len([q for q in questions if q.get("difficulty") == "medium"]),
                "hard": len([q for q in questions if q.get("difficulty") == "hard"])
            }
        }
        
        return result
    
    def store_questions(self, questions, vector_db):
        """Store questions in database + vector DB for semantic search"""
        
        for q in questions:
            # Store in PostgreSQL
            question_id = db.insert("questions", {
                "text": q["text"],
                "difficulty": q.get("difficulty", "medium"),
                "type": q.get("type", "multiple_choice"),
                "source": "auto_generated",
                "created_at": datetime.now()
            })
            
            # Embed question for semantic search
            embedding = embed_text(q["text"])
            
            # Store in Chroma (vector DB)
            vector_db.add(
                ids=[f"q_{question_id}"],
                embeddings=[embedding],
                metadatas=[{
                    "question_id": question_id,
                    "difficulty": q.get("difficulty"),
                    "type": q.get("type")
                }]
            )

# Usage example:
# extractor = VideoQuestionExtractor()
# result = extractor.process_video("https://moodle.tvu.edu.vn/video/123")
# print(f"Generated {result['num_questions']} questions")
# print(f"Distribution: Easy={result['question_types']['easy']}, Medium={result['question_types']['medium']}, Hard={result['question_types']['hard']}")
```

#### Sub-Task 4.3.3.2: PDF/Document Question Extraction

```python
# File: agents/content/document/pdf_question_extractor.py

import PyPDF2
from langchain import ChatOpenAI, PromptTemplate

class PDFQuestionExtractor:
    """Extract questions from PDF slides/documents"""
    
    def __init__(self):
        self.llm = ChatOpenAI(model="gpt-4o", temperature=0.7)
    
    def extract_text_from_pdf(self, pdf_path):
        """Extract text and preserve structure from PDF"""
        reader = PyPDF2.PdfReader(pdf_path)
        
        pages = []
        for page_num, page in enumerate(reader.pages):
            text = page.extract_text()
            pages.append({
                "page_num": page_num + 1,
                "text": text
            })
        
        return pages
    
    def parse_structure(self, pages):
        """Parse PDF structure: Headings, sections, bullets"""
        
        structured_content = []
        current_section = None
        
        for page in pages:
            lines = page["text"].split("\n")
            
            for line in lines:
                # Detect headers (heuristic: short lines in caps or with specific patterns)
                if len(line) < 100 and line.isupper():
                    current_section = {
                        "title": line,
                        "content": [],
                        "page": page["page_num"]
                    }
                    structured_content.append(current_section)
                elif current_section and line.strip():
                    current_section["content"].append(line)
        
        return structured_content
    
    def generate_section_questions(self, section_title, section_text):
        """Generate questions for a specific section"""
        
        prompt = f"""
        Generate 5 questions about the following topic at different difficulty levels:
        
        Topic: {section_title}
        Content: {section_text[:1500]}
        
        Include:
        - 2 Easy (recall/definition)
        - 2 Medium (understanding/explain)
        - 1 Hard (analysis/application)
        
        Return as JSON:
        {{
            "questions": [
                {{
                    "text": "...",
                    "difficulty": "easy|medium|hard",
                    "type": "multiple_choice|short_answer|essay"
                }}
            ]
        }}
        """
        
        result = self.llm.invoke(prompt)
        return parse_json(result.content)
    
    def process_pdf(self, pdf_path):
        """Complete pipeline for PDF"""
        
        print(f"[1/3] Extracting text from PDF...")
        pages = self.extract_text_from_pdf(pdf_path)
        
        print(f"[2/3] Parsing document structure...")
        sections = self.parse_structure(pages)
        
        print(f"[3/3] Generating questions for each section...")
        
        all_questions = []
        
        for section in sections[:20]:  # Limit to 20 sections
            if section["content"]:
                section_text = " ".join(section["content"])
                questions_dict = self.generate_section_questions(
                    section["title"],
                    section_text
                )
                
                for q in questions_dict.get("questions", []):
                    q["section"] = section["title"]
                    q["page"] = section["page"]
                
                all_questions.extend(questions_dict.get("questions", []))
        
        return {
            "pdf_path": pdf_path,
            "num_sections": len(sections),
            "num_questions": len(all_questions),
            "questions": all_questions
        }
```

#### Sub-Task 4.3.3.3: Assessment Agent Integration

```python
# File: agents/assessment/adaptive_quiz_generator.py
# (Enhanced to use auto-generated questions)

class AdaptiveQuizGenerator:
    """Generate adaptive quizzes using auto-generated questions"""
    
    async def generate_adaptive_quiz(self, student_id, concept_id):
        """
        1. Get student's current mastery (from BKT model)
        2. Select appropriate difficulty questions
        3. Create personalized quiz
        """
        
        # Step 1: Get student knowledge state
        student_model = await call_agent("student_model", {
            "intent": "GET_KNOWLEDGE_STATE",
            "student_id": student_id,
            "concept_id": concept_id
        })
        
        mastery_prob = student_model["mastery_prob"]
        
        # Step 2: Determine difficulty and count
        if mastery_prob < 0.3:
            difficulty = "easy"
            num_questions = 3
        elif mastery_prob < 0.7:
            difficulty = "medium"
            num_questions = 5
        else:
            difficulty = "hard"
            num_questions = 7
        
        # Step 3: Fetch auto-generated questions from database
        questions = db.query("""
            SELECT * FROM questions
            WHERE concept_id = %s
            AND difficulty = %s
            AND source = 'auto_generated'
            ORDER BY RANDOM()
            LIMIT %s
        """, (concept_id, difficulty, num_questions))
        
        # Step 4: Create quiz
        quiz_id = db.insert("quizzes", {
            "student_id": student_id,
            "concept_id": concept_id,
            "difficulty": difficulty,
            "num_questions": len(questions),
            "created_at": datetime.now()
        })
        
        return {
            "quiz_id": quiz_id,
            "questions": questions,
            "difficulty": difficulty
        }
    
    async def evaluate_and_schedule_next(self, quiz_id, answers):
        """
        Evaluate quiz + schedule spaced repetition questions
        """
        
        # Calculate score
        score = evaluate_answers(quiz_id, answers)
        correct_count = score["correct"]
        total_count = score["total"]
        
        # Update student knowledge state
        await call_agent("student_model", {
            "intent": "UPDATE_KNOWLEDGE_BKT",
            "quiz_id": quiz_id,
            "correct": correct_count,
            "total": total_count
        })
        
        # Schedule spaced repetition (Ebbinghaus curve)
        # First review: 1 day later
        # Second review: 3 days later
        # Third review: 7 days later
        # Fourth review: 14 days later
        
        today = datetime.now()
        
        for days_delay, repetition_num in [(1, 1), (3, 2), (7, 3), (14, 4)]:
            scheduled_date = today + timedelta(days=days_delay)
            
            db.insert("spaced_repetition_schedule", {
                "student_id": quiz_id,
                "concept_id": quiz_id,
                "scheduled_for": scheduled_date,
                "repetition_num": repetition_num,
                "status": "pending"
            })
        
        return {
            "score": score,
            "next_review_date": today + timedelta(days=1)
        }
```

---

### 4.4 Sprint 8: Assessment Agent

```python
# File: agents/assessment/agent.py

class AssessmentAgent(BaseAgent):
    """Auto-generate adaptive quizzes"""
    
    async def perceive(self, event):
        """Receive quiz answers from student"""
        pass
    
    async def reason(self):
        """Analyze performance & generate next questions"""
        # Use Item Response Theory (IRT)
        # Select questions by difficulty
        pass
    
    async def act(self, intentions):
        """Send next quiz question or summary"""
        pass
```

### 4.5 Sprint 9: Recommendation Agent

```python
# File: agents/recommendation/algorithms/collaborative_filtering.py

class CollaborativeFiltering:
    """CF-based recommendation engine"""
    
    def fit(self, interaction_matrix):
        """Train on student-content interactions"""
        # Matrix factorization (SVD, NMF)
        pass
    
    def recommend(self, student_id, n=10):
        """Recommend top-10 learning materials"""
        pass

# File: agents/recommendation/rankers/diversity_ranker.py
# Ensure diverse recommendations (theory + practice + examples)
```

### 4.6 Sprint 10: Monitoring Agent

```python
# File: agents/monitoring/agent.py

class MonitoringAgent(BaseAgent):
    """Track progress & early warning"""
    
    async def perceive(self, event):
        """Monitor student activity"""
        pass
    
    async def reason(self):
        """Detect at-risk students"""
        # If completion_rate < 50% for 2 weeks:
        #   - Flag as at-risk
        #   - Notify teacher
        pass
```

---

## <a name="giai-doan-4"></a>5. GIAI ĐOẠN 4: INTEGRATION & TESTING (Tháng 13-24)

### 5.1 Integration Testing

```bash
# 1. Merge all feature branches to develop
git checkout develop
git merge feature/orchestrator-agent
git merge feature/student-model-agent
git merge feature/content-agent
git merge feature/assessment-agent
git merge feature/recommendation-agent
git merge feature/monitoring-agent

# 2. Run integration tests
pytest tests/integration/ -v

# 3. Run end-to-end tests
pytest tests/e2e/ -v
```

### 5.2 LMS Integration

```python
# File: infrastructure/lms/moodle_adapter.py

class MoodleAdapter:
    """Connect to Moodle API"""
    
    def __init__(self, moodle_url, token):
        self.url = moodle_url
        self.token = token
    
    def get_students(self, course_id):
        """Fetch enrolled students"""
        pass
    
    def get_quiz_attempts(self, student_id):
        """Get all quiz attempts for student"""
        pass
    
    def post_grade(self, student_id, activity_id, grade):
        """Write grade back to Moodle"""
        pass

# File: infrastructure/database/models.py
# SQLAlchemy models for PostgreSQL
```

### 5.3 Docker & Deployment

```yaml
# File: docker/docker-compose.yml

version: '3.9'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: mas_db
      POSTGRES_USER: mas_user
      POSTGRES_PASSWORD: mas_password

  redis:
    image: redis:7-alpine

  orchestrator:
    build:
      context: .
      args:
        AGENT: orchestrator
    ports:
      - "8000:8000"
    depends_on:
      - postgres
      - redis

  # ... 5 more agents ...

  dashboard:
    build:
      context: ./dashboard
    ports:
      - "3000:3000"
```

---

## <a name="giai-doan-5"></a>6. GIAI ĐOẠN 5: DEPLOYMENT & PUBLICATION (Tháng 25-36)

### 6.1 Testing in Production

```bash
# A/B Testing
- Group A: With AI recommendations
- Group B: Without (control)
- Measure: Learning gain, engagement, completion

# Metrics:
- Learning Gain = Post-test - Pre-test
- Engagement = Time spent + Interactions
- Completion Rate = Courses finished / Started
```

### 6.2 Publication

```
# Papers to publish:
1. "Multi-Agent Architecture for Adaptive Learning in Higher Education"
   - Venue: IEEE Transactions on Learning Technologies

2. "Personalized Learning Paths using Knowledge Graphs and Recommender Systems"
   - Venue: ACM Transactions on Educational Technology

3. "Vietnamese Natural Language Processing for Adaptive Learning"
   - Venue: Vietnamese IT Journal
```

### 6.3 Deployment to Production

```bash
# 1. Setup cloud infrastructure (AWS/Azure)
terraform plan
terraform apply

# 2. Configure CI/CD pipeline
# GitHub Actions auto-deploy on main branch

# 3. Setup monitoring
# Prometheus + Grafana

# 4. Rollout strategy
# Canary deployment: 10% → 50% → 100%
```

---

## <a name="git-commands"></a>7. QUICK REFERENCE - GIT COMMANDS

### Basic Commands

```powershell
# Clone repo
git clone https://github.com/Khahoang1107/tvu-multiagent-lms.git
cd tvu-multiagent-lms

# See all branches
git branch -a

# Switch to feature branch
git checkout feature/student-model-agent

# Create & switch new branch
git checkout -b feature/new-feature

# Check status
git status

# Stage files
git add agents/student_model/

# Commit
git commit -m "feat: implement student model agent"

# Push to remote
git push origin feature/student-model-agent

# Pull latest
git pull origin develop
```

### Branch Workflow

```powershell
# 1. Create feature branch from develop
git checkout develop
git pull origin develop
git checkout -b feature/orchestrator-agent

# 2. Work on code
# Edit files...

# 3. Commit & push
git add .
git commit -m "feat: orchestrator logic"
git push origin feature/orchestrator-agent

# 4. Create Pull Request (on GitHub)
# Review → Approve → Merge

# 5. Merge to develop
gh pr merge --squash

# 6. Delete branch locally
git checkout develop
git branch -d feature/orchestrator-agent

# 7. Delete remote branch
git push origin --delete feature/orchestrator-agent
```

### Merge to Main (Final Release)

```powershell
# When all agents done & tested:

# 1. Create release branch
git checkout -b release/v0.1.0

# 2. Final testing & fixes
# pytest tests/ -v
# docker-compose up

# 3. Merge to main
git checkout main
git merge --no-ff release/v0.1.0
git tag -a v0.1.0 -m "Release version 0.1.0"
git push origin main --tags

# 4. Merge back to develop
git checkout develop
git merge release/v0.1.0
git push origin develop

# 5. Delete release branch
git branch -d release/v0.1.0
```

---

## 📊 TIMELINE OVERVIEW (Updated with Auto Question Generation)

| Phase | Months | Sprints | Key Output |
|-------|--------|---------|-----------|
| **Research** | 1-3 | 1-2 | Gap analysis, Requirements |
| **Design** | 4-6 | 3-4 | Architecture, DB schema |
| **Development** | 7-13 | 5-11 | 6 agents + auto Q-gen + integration |
| **Testing** | 14-20 | 12-14 | 100+ tests, Docker ready |
| **Deployment** | 21-28 | 15-16 | Production setup |
| **Publication** | 29-36 | 17-18 | Papers + conferences |

**Sprint Details:**
- Sprint 5: Orchestrator Agent
- Sprint 6: Student Model Agent (Knowledge Tracing)
- Sprint 7: Content Agent + Semantic Search
- **Sprint 7.5: Auto Question Generation (NEW)** ← Video + Document QA
- Sprint 8: Assessment Agent (Enhanced with auto-questions)
- Sprint 9: Recommendation Agent
- Sprint 10: Monitoring Agent
- Sprint 11: Full Integration & Spaced Repetition

---

## 🎯 SUCCESS CRITERIA (Updated)

### Functionality
- ✅ All 6 agents functional
- ✅ Auto Question Generation from videos & documents
- ✅ Spaced repetition scheduling working
- ✅ Integrate with Moodle API
- ✅ Personalized recommendations work
- ✅ Knowledge tracing accurate (BKT)

### Performance
- ✅ API response < 100ms
- ✅ Question generation < 5 minutes per video
- ✅ Support 10,000+ students
- ✅ 99% uptime

### Educational Outcomes (Key Metrics)
- ✅ Learning gain improvement: +25-35% (with auto Q-gen vs. without)
- ✅ Knowledge retention: +100% (with spaced repetition)
- ✅ Concept mastery: 0.65 → 0.78 (+20%)
- ✅ Student engagement: 60% → 85% (+42%)
- ✅ Quiz performance: 65% → 78% (+20%)
- ✅ Student satisfaction: > 4/5

### Research & Publication
- ✅ 3+ published papers
- ✅ 1 paper on "Automatic Question Generation for Adaptive Learning"
- ✅ 1 paper on "Spaced Repetition in AI-Driven LMS"
- ✅ 1 paper on "Multi-Agent System for Personalized Learning"
- ✅ Presented at 2+ international conferences

---

## 📞 SUPPORT & RESOURCES

**Documentation:**
- Implementation plan: implementation_plan.md
- Project structure: PROJECT_STRUCTURE.md
- Scrum backlog: SCRUM_BACKLOG.md

**Tools:**
- GitHub: https://github.com/Khahoang1107/tvu-multiagent-lms
- Moodle Docs: https://docs.moodle.org/dev
- LangGraph: https://langchain-ai.github.io/langgraph
- FastAPI: https://fastapi.tiangolo.com

**Contact:**
- GitHub Issues for bugs
- Discussions for questions
- Pull Requests for contributions

---

## ✅ CHECKLIST - TRƯỚC KHI BẮTĐẦU

- [ ] Read implementation_plan.md fully
- [ ] Setup Python 3.11 + Git + Docker
- [ ] Clone repository
- [ ] Create virtual environment
- [ ] Run `pytest tests/ -v` (verify setup)
- [ ] Read Git workflow section
- [ ] Understand 6 agents architecture
- [ ] Choose first agent to implement
- [ ] Start coding! 🚀

---

**Good luck with the project!**  
Made with ❤️ for TVU Multi-Agent LMS Team
