"""
FastAPI Backend for LMS
"""

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import sys
import os
import json
import asyncio
import io
from datetime import datetime
from typing import List, Optional
from fastapi.staticfiles import StaticFiles

if hasattr(sys.stdout, "buffer"):
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "buffer"):
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

# Add parent directories to path
sys.path.insert(0, str(os.path.join(os.path.dirname(__file__), "../..")))
sys.path.insert(0, str(os.path.join(os.path.dirname(__file__), "..")))

try:
    from lms_web.database.models import (
        Base, Student, ContentItem, Recommendation, 
        LearningPath, Submission, get_db_url, create_tables
    )
except ImportError:
    from database.models import (
        Base, Student, ContentItem, Recommendation, 
        LearningPath, Submission, get_db_url, create_tables
    )

try:
    from tvu_multiagent_lms.agents.orchestrator.orchestrator_parallel import OrchestratorAgent
    from tvu_multiagent_lms.core.message_bus import MessageBus
except ImportError:
    # Fallback: không dùng Multi-Agent (chỉ dùng LMS basic)
    print("Warning: tvu_multiagent_lms module not found. Running in LMS-only mode.")
    OrchestratorAgent = None
    MessageBus = None

# ─── FastAPI Setup ────────────────────────────────────────

app = FastAPI(
    title="LMS API",
    description="Learning Management System with Multi-Agent Orchestration",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Serve Static Files ────────────────────────────────
frontend_path = os.path.join(os.path.dirname(__file__), "../frontend")
if os.path.exists(frontend_path):
    app.mount("/frontend", StaticFiles(directory=frontend_path), name="frontend")
    print(f"✅ Frontend mounted at /frontend -> {frontend_path}")
else:
    print(f"⚠️  Frontend path not found: {frontend_path}")

# ─── Database Setup ───────────────────────────────────────

DEFAULT_DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "database", "lms.db"))
DATABASE_URL = get_db_url(os.getenv("LMS_DB_PATH", DEFAULT_DB_PATH))
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create tables
create_tables(DATABASE_URL)


def get_db():
    """Dependency for getting DB session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ─── Pydantic Models ──────────────────────────────────────

class StudentCreate(BaseModel):
    student_id: str
    name: str
    email: str
    skill_mastery: dict  # {"calculus": 0.3, ...}
    

class StudentResponse(BaseModel):
    id: int
    student_id: str
    name: str
    email: str
    skill_mastery: dict
    at_risk_skills: list
    risk_level: str
    
    class Config:
        from_attributes = True


class ContentItemCreate(BaseModel):
    item_id: str
    title: str
    description: str
    item_type: str  # video, pdf, exercise, quiz
    difficulty: str
    bloom_level: str
    skill_id: str
    duration_min: int
    url: str


class ContentItemResponse(BaseModel):
    id: int
    item_id: str
    title: str
    description: str
    item_type: str
    difficulty: str
    bloom_level: str
    skill_id: str
    duration_min: int
    url: str
    
    class Config:
        from_attributes = True


class LearningPathResponse(BaseModel):
    id: int
    path_id: str
    student_id: int
    content_items: list
    recommendations: list
    status: str
    created_at: str
    
    class Config:
        from_attributes = True


# ─── Helper Functions ──────────────────────────────────────

def calculate_risk_level(skill_mastery: dict) -> tuple[str, list]:
    """Calculate risk level and at-risk skills"""
    at_risk = [s for s, m in skill_mastery.items() if m < 0.4]
    
    if len(at_risk) >= 3:
        risk = "HIGH"
    elif len(at_risk) >= 1:
        risk = "MEDIUM"
    else:
        risk = "LOW"
    
    return risk, at_risk


# ─── API Endpoints ────────────────────────────────────────

# Students

@app.post("/students", response_model=StudentResponse, tags=["Students"])
def create_student(student: StudentCreate, db: Session = Depends(get_db)):
    """Create a new student"""
    # Check if exists
    existing = db.query(Student).filter(Student.student_id == student.student_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Student already exists")
    
    # Calculate risk level
    risk_level, at_risk_skills = calculate_risk_level(student.skill_mastery)
    
    # Create
    db_student = Student(
        student_id=student.student_id,
        name=student.name,
        email=student.email,
        skill_mastery=student.skill_mastery,
        at_risk_skills=at_risk_skills,
        risk_level=risk_level
    )
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    
    return db_student


@app.get("/students/{student_id}", response_model=StudentResponse, tags=["Students"])
def get_student(student_id: str, db: Session = Depends(get_db)):
    """Get student by ID"""
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@app.get("/students", response_model=List[StudentResponse], tags=["Students"])
def list_students(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all students"""
    students = db.query(Student).offset(skip).limit(limit).all()
    return students


@app.put("/students/{student_id}", response_model=StudentResponse, tags=["Students"])
def update_student(student_id: str, update: StudentCreate, db: Session = Depends(get_db)):
    """Update student skills"""
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Update
    student.skill_mastery = update.skill_mastery
    
    # Recalculate risk
    risk_level, at_risk_skills = calculate_risk_level(update.skill_mastery)
    student.risk_level = risk_level
    student.at_risk_skills = at_risk_skills
    student.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(student)
    
    return student


# Content Items

@app.post("/content", response_model=ContentItemResponse, tags=["Content"])
def create_content(item: ContentItemCreate, db: Session = Depends(get_db)):
    """Create content item"""
    # Check if exists
    existing = db.query(ContentItem).filter(ContentItem.item_id == item.item_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Content item already exists")
    
    # Create
    db_item = ContentItem(
        item_id=item.item_id,
        title=item.title,
        description=item.description,
        item_type=item.item_type,
        difficulty=item.difficulty,
        bloom_level=item.bloom_level,
        skill_id=item.skill_id,
        duration_min=item.duration_min,
        url=item.url
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    
    return db_item


@app.get("/content/{skill_id}", response_model=List[ContentItemResponse], tags=["Content"])
def get_content_by_skill(skill_id: str, difficulty: Optional[str] = None, db: Session = Depends(get_db)):
    """Get content items for a skill"""
    query = db.query(ContentItem).filter(ContentItem.skill_id == skill_id)
    
    if difficulty:
        query = query.filter(ContentItem.difficulty == difficulty)
    
    return query.all()


# Learning Paths & Orchestration

@app.post("/learning-paths/{student_id}", response_model=LearningPathResponse, tags=["Learning Paths"])
async def generate_learning_path(student_id: str, db: Session = Depends(get_db)):
    """Generate personalized learning path for a student"""
    
    # Get student
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Create event for orchestrator
    event = {
        "event_type": "StudentStateUpdated",
        "payload": {
            "student_id": student.id,
            "skill_mastery": student.skill_mastery,
            "risk_level": student.risk_level,
            "at_risk_skills": student.at_risk_skills
        },
        "correlation_id": f"lms-{student.student_id}"
    }
    
    payload = None
    if OrchestratorAgent and MessageBus:
        bus = MessageBus()
        await bus.connect()

        try:
            orch = OrchestratorAgent(
                config={"content_timeout": 5.0, "rec_timeout": 5.0},
                message_bus=bus
            )

            await orch.perceive(event)
            intentions = await orch.reason()
            results = await orch.act(intentions)
            if results:
                payload = results[0]["payload"]
        finally:
            await bus.disconnect()

    if payload is None:
        weak_skills = student.at_risk_skills or list(student.skill_mastery.keys())[:2]
        content_query = db.query(ContentItem)
        if weak_skills:
            content_query = content_query.filter(ContentItem.skill_id.in_(weak_skills))
        content_items = content_query.limit(6).all()

        payload = {
            "content_items": [
                {
                    "item_id": item.item_id,
                    "title": item.title,
                    "description": item.description,
                    "item_type": item.item_type,
                    "difficulty": item.difficulty,
                    "bloom_level": item.bloom_level,
                    "skill_id": item.skill_id,
                    "duration_min": item.duration_min,
                    "url": item.url,
                }
                for item in content_items
            ],
            "recommendations": [
                {
                    "skill_id": skill,
                    "priority": idx + 1,
                    "reason": f"Can uu tien on tap {skill} vi diem thanh thao hien tai thap.",
                    "action": "Hoc tai lieu goi y va lam quiz thich ung sau moi phien hoc.",
                }
                for idx, skill in enumerate(weak_skills)
            ],
        }

    learning_path = LearningPath(
        path_id=f"path-{student.id}-{datetime.utcnow().timestamp()}",
        student_id=student.id,
        content_items=payload.get("content_items", []),
        recommendations=payload.get("recommendations", []),
        status="generated"
    )
    db.add(learning_path)
    db.commit()
    db.refresh(learning_path)

    return learning_path


@app.get("/learning-paths/{student_id}", response_model=List[LearningPathResponse], tags=["Learning Paths"])
def get_learning_paths(student_id: str, db: Session = Depends(get_db)):
    """Get learning paths for a student"""
    
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    paths = db.query(LearningPath).filter(LearningPath.student_id == student.id).all()
    return paths


# Health Check

@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint"""
    return {
        "status": "ok",
        "message": "LMS API is running",
        "timestamp": datetime.utcnow().isoformat()
    }


# Statistics

@app.get("/stats", tags=["Statistics"])
def get_stats(db: Session = Depends(get_db)):
    """Get system statistics"""
    total_students = db.query(Student).count()
    total_content = db.query(ContentItem).count()
    total_paths = db.query(LearningPath).count()
    
    # Risk distribution
    high_risk = db.query(Student).filter(Student.risk_level == "HIGH").count()
    medium_risk = db.query(Student).filter(Student.risk_level == "MEDIUM").count()
    low_risk = db.query(Student).filter(Student.risk_level == "LOW").count()
    
    return {
        "total_students": total_students,
        "total_content_items": total_content,
        "total_learning_paths": total_paths,
        "risk_distribution": {
            "HIGH": high_risk,
            "MEDIUM": medium_risk,
            "LOW": low_risk
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
