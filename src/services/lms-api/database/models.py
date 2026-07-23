"""
Database Models for LMS using SQLAlchemy
"""

from sqlalchemy import create_engine, Column, Integer, String, Float, JSON, DateTime, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()


class Student(Base):
    """Sinh viên"""
    __tablename__ = "students"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String(50), unique=True, index=True)  # Mã số sinh viên
    name = Column(String(255))
    email = Column(String(255), unique=True)
    
    # Skills
    skill_mastery = Column(JSON)  # {"calculus": 0.3, "algebra": 0.5, ...}
    at_risk_skills = Column(JSON)  # ["calculus", "geometry"]
    risk_level = Column(String(20))  # HIGH, MEDIUM, LOW
    
    # Meta
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    learning_paths = relationship("LearningPath", back_populates="student")
    submissions = relationship("Submission", back_populates="student")
    
    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "name": self.name,
            "email": self.email,
            "skill_mastery": self.skill_mastery,
            "at_risk_skills": self.at_risk_skills,
            "risk_level": self.risk_level
        }


class ContentItem(Base):
    """Nội dung học tập"""
    __tablename__ = "content_items"
    
    id = Column(Integer, primary_key=True, index=True)
    item_id = Column(String(100), unique=True, index=True)
    title = Column(String(255))
    description = Column(Text)
    
    # Attributes
    item_type = Column(String(50))  # video, pdf, exercise, quiz
    difficulty = Column(String(20))  # easy, medium, hard
    bloom_level = Column(String(50))  # remember, understand, apply, analyze, evaluate, create
    skill_id = Column(String(100))  # skill targeted
    duration_min = Column(Integer)  # duration in minutes
    url = Column(String(500))  # link to content
    
    # Meta
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            "id": self.id,
            "item_id": self.item_id,
            "title": self.title,
            "description": self.description,
            "item_type": self.item_type,
            "difficulty": self.difficulty,
            "bloom_level": self.bloom_level,
            "skill_id": self.skill_id,
            "duration_min": self.duration_min,
            "url": self.url
        }


class Recommendation(Base):
    """Gợi ý cho sinh viên"""
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    item_id = Column(Integer, ForeignKey("content_items.id"))
    
    reason = Column(Text)  # Tại sao gợi ý
    priority = Column(Integer)  # 1=highest, 5=lowest
    expected_improvement = Column(Float)  # 0.15 = 15% improvement
    
    # Meta
    created_at = Column(DateTime, default=datetime.utcnow)
    viewed_at = Column(DateTime, nullable=True)
    clicked_at = Column(DateTime, nullable=True)
    
    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "item_id": self.item_id,
            "reason": self.reason,
            "priority": self.priority,
            "expected_improvement": self.expected_improvement
        }


class LearningPath(Base):
    """Lộ trình học của sinh viên"""
    __tablename__ = "learning_paths"
    
    id = Column(Integer, primary_key=True, index=True)
    path_id = Column(String(100), unique=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    
    # Content & Recommendations
    content_items = Column(JSON)  # List of item_ids
    recommendations = Column(JSON)  # List of recommendation objects
    
    # Status
    status = Column(String(50))  # generated, in_progress, completed
    
    # Meta
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship
    student = relationship("Student", back_populates="learning_paths")
    
    def to_dict(self):
        return {
            "id": self.id,
            "path_id": self.path_id,
            "student_id": self.student_id,
            "content_items": self.content_items,
            "recommendations": self.recommendations,
            "status": self.status,
            "created_at": self.created_at.isoformat()
        }


class Submission(Base):
    """Bài nộp của sinh viên"""
    __tablename__ = "submissions"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    item_id = Column(Integer, ForeignKey("content_items.id"))
    
    # Score
    score = Column(Float)  # 0-100
    max_score = Column(Float)  # 100
    
    # Status
    status = Column(String(50))  # submitted, graded, passed, failed
    
    # Meta
    submitted_at = Column(DateTime, default=datetime.utcnow)
    graded_at = Column(DateTime, nullable=True)
    
    # Relationship
    student = relationship("Student", back_populates="submissions")
    
    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "item_id": self.item_id,
            "score": self.score,
            "max_score": self.max_score,
            "status": self.status
        }


class User(Base):
    """Người dùng hệ thống: teacher | admin | student-account"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, index=True)
    name = Column(String(255))
    email = Column(String(255), unique=True, nullable=True)
    role = Column(String(50))  # student | teacher | admin
    allowed_course_codes = Column(JSON, nullable=True)  # ["SOA", "WEB"] for teacher-scoped permissions
    allowed_class_codes = Column(JSON, nullable=True)  # 1-3 class sections normally assigned to a teacher

    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "allowed_course_codes": self.allowed_course_codes or [],
            "allowed_class_codes": self.allowed_class_codes or [],
        }


class Course(Base):
    """Thông tin môn học"""
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True)
    name = Column(String(255))
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    skill_id = Column(String(100), nullable=True)
    difficulty = Column(String(50), nullable=True)
    term = Column(String(100), nullable=True)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    weeks = Column(Integer, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "name": self.name,
            "teacher_id": self.teacher_id,
            "skill_id": self.skill_id,
            "difficulty": self.difficulty,
            "term": self.term,
            "start_date": self.start_date.date().isoformat() if self.start_date else None,
            "end_date": self.end_date.date().isoformat() if self.end_date else None,
            "weeks": self.weeks
        }


class CourseDocument(Base):
    """Metadata cho tài liệu upload theo môn"""
    __tablename__ = "course_documents"

    id = Column(Integer, primary_key=True, index=True)
    doc_id = Column(String(100), unique=True, index=True, nullable=True)
    course_code = Column(String(50), index=True)
    skill_id = Column(String(100), nullable=True)
    title = Column(String(255))
    filename = Column(String(500))
    url = Column(String(1000))
    type = Column(String(50))
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "doc_id": self.doc_id or str(self.id),
            "course_code": self.course_code,
            "skill_id": self.skill_id,
            "title": self.title,
            "filename": self.filename,
            "url": self.url,
            "type": self.type,
            "uploaded_by": self.uploaded_by,
            "created_at": self.created_at.isoformat()
        }


class QuizJob(Base):
    """Quiz generation job persisted"""
    __tablename__ = "quiz_jobs"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(64), unique=True, index=True)
    student_id = Column(Integer, nullable=True)
    course_code = Column(String(100), nullable=True)
    payload = Column(JSON)
    status = Column(String(50), default='pending')
    result = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "job_id": self.job_id,
            "student_id": self.student_id,
            "course_code": self.course_code,
            "payload": self.payload,
            "status": self.status,
            "result": self.result,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class StudyTimeLog(Base):
    """Log thời gian học theo từng sinh viên và từng môn học."""
    __tablename__ = "study_time_logs"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String(50), index=True)
    course_code = Column(String(50), index=True)
    activity_type = Column(String(50), index=True)  # page_view | resource | quiz | chat | planning
    page_id = Column(String(100), nullable=True)
    item_id = Column(String(100), nullable=True)
    duration_sec = Column(Integer, default=0)
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, default=datetime.utcnow)
    source = Column(String(50), default="frontend")
    extra = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "course_code": self.course_code,
            "activity_type": self.activity_type,
            "page_id": self.page_id,
            "item_id": self.item_id,
            "duration_sec": self.duration_sec,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "ended_at": self.ended_at.isoformat() if self.ended_at else None,
            "source": self.source,
            "extra": self.extra or {},
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


# Database connection setup
def get_db_url(db_path: str = "lms.db") -> str:
    """Return database URL"""
    return f"sqlite:///{db_path}"


def create_tables(db_url: str):
    """Create all tables"""
    engine = create_engine(db_url)
    Base.metadata.create_all(bind=engine)
    return engine
