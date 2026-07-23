"""
Seed Database with Sample Data
"""

import sys
import os
from pathlib import Path
from sqlalchemy.orm import sessionmaker

# Add to path
sys.path.insert(0, str(os.path.join(os.path.dirname(__file__), "../..")))
sys.path.insert(0, str(os.path.join(os.path.dirname(__file__), "..")))

try:
    from lms_web.database.models import (
        Student, ContentItem, get_db_url, create_tables
    )
except ImportError:
    from database.models import (
        Student, ContentItem, get_db_url, create_tables
    )
from sqlalchemy import create_engine
import random
from sqlalchemy.exc import IntegrityError

# Database setup
DEFAULT_DB_PATH = str((Path(__file__).resolve().parent / "lms.db"))
DATABASE_URL = get_db_url(os.getenv("LMS_DB_PATH", DEFAULT_DB_PATH))
engine = create_tables(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def seed_students(num_students: int = 50):
    """Seed student data"""
    print(f"📚 Seeding {num_students} students...")
    
    db = SessionLocal()
    
    skills = ["calculus", "algebra", "geometry", "statistics", "trigonometry"]
    
    for i in range(1, num_students + 1):
        student_id = f"STU{1000+i:05d}"
        name = f"Student_{i:03d}"
        email = f"student{i}@university.edu"
        
        # Random skill mastery
        skill_mastery = {skill: round(random.uniform(0.1, 0.9), 2) for skill in skills}
        
        # Calculate at-risk
        at_risk = [s for s, m in skill_mastery.items() if m < 0.4]
        if len(at_risk) >= 3:
            risk_level = "HIGH"
        elif len(at_risk) >= 1:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
        
        # Skip if already seeded
        existing = db.query(Student).filter(Student.student_id == student_id).first()
        if existing:
            continue

        student = Student(
            student_id=student_id,
            name=name,
            email=email,
            skill_mastery=skill_mastery,
            at_risk_skills=at_risk,
            risk_level=risk_level
        )
        db.add(student)
    
    db.commit()
    db.close()
    print("✅ Students seeded successfully")


def seed_content_items():
    """Seed content items"""
    print("📖 Seeding content items...")
    
    db = SessionLocal()
    
    items_config = [
        # Calculus
        ("calc_vid_1", "Introduction to Calculus", "Learn calculus basics", "video", "easy", "remember", "calculus", 20, "https://example.com/calc1"),
        ("calc_vid_2", "Limits and Derivatives", "Understanding limits", "video", "medium", "understand", "calculus", 25, "https://example.com/calc2"),
        ("calc_ex_1", "Calculus Practice Problems", "Solve calculus problems", "exercise", "medium", "apply", "calculus", 30, "https://example.com/calc-ex1"),
        ("calc_quiz_1", "Calculus Quiz", "Test your understanding", "quiz", "medium", "evaluate", "calculus", 15, "https://example.com/calc-quiz1"),
        
        # Algebra
        ("alg_vid_1", "Algebra Fundamentals", "Learn algebra basics", "video", "easy", "remember", "algebra", 20, "https://example.com/alg1"),
        ("alg_ex_1", "Algebra Exercises", "Practice algebra", "exercise", "medium", "apply", "algebra", 30, "https://example.com/alg-ex1"),
        
        # Geometry
        ("geo_vid_1", "Geometry Introduction", "Learn geometry basics", "video", "easy", "remember", "geometry", 18, "https://example.com/geo1"),
        ("geo_ex_1", "Geometry Problems", "Solve geometry problems", "exercise", "medium", "apply", "geometry", 25, "https://example.com/geo-ex1"),
        
        # Statistics
        ("stat_vid_1", "Statistics Basics", "Learn statistics", "video", "easy", "remember", "statistics", 22, "https://example.com/stat1"),
        ("stat_ex_1", "Statistics Analysis", "Analyze statistics", "exercise", "hard", "apply", "statistics", 40, "https://example.com/stat-ex1"),
        
        # Trigonometry
        ("trig_vid_1", "Trigonometry Intro", "Learn trigonometry", "video", "easy", "remember", "trigonometry", 20, "https://example.com/trig1"),
        ("trig_ex_1", "Trigonometry Practice", "Practice trigonometry", "exercise", "medium", "apply", "trigonometry", 30, "https://example.com/trig-ex1"),
    ]
    
    for item_id, title, desc, item_type, difficulty, bloom, skill, duration, url in items_config:
        # Check if exists
        existing = db.query(ContentItem).filter(ContentItem.item_id == item_id).first()
        if existing:
            continue
        
        content = ContentItem(
            item_id=item_id,
            title=title,
            description=desc,
            item_type=item_type,
            difficulty=difficulty,
            bloom_level=bloom,
            skill_id=skill,
            duration_min=duration,
            url=url
        )
        db.add(content)
    
    db.commit()
    db.close()
    print("✅ Content items seeded successfully")


def seed_users_and_courses():
    """Seed basic users (teachers, admin) and courses with teacher_id mapping"""
    print("👥 Seeding users and courses...")
    db = SessionLocal()
    # Import models here to ensure they're available at runtime
    try:
        from lms_web.database.models import User, Course
    except Exception:
        from database.models import User, Course

    # Users: teachers and admin
    users = [
        {"username": "gv001", "name": "TS. Lê Văn X", "email": "gv001@tvu.edu.vn", "role": "teacher", "courses": ["QLDA_CNTT"], "classes": ["DA22TTA", "DA22TTB", "DA22TTC"]},
        {"username": "gv002", "name": "TS. Nguyễn Thị Y", "email": "gv002@tvu.edu.vn", "role": "teacher", "courses": ["DBS"], "classes": ["DBS22A", "DBS22B"]},
        {"username": "gv003", "name": "ThS. Trần Minh K", "email": "gv003@tvu.edu.vn", "role": "teacher", "courses": ["SOA"], "classes": ["SOA22A", "SOA22B"]},
        {"username": "gv004", "name": "ThS. Phạm Thu H", "email": "gv004@tvu.edu.vn", "role": "teacher", "courses": ["WEB"], "classes": ["WEB22A", "WEB22B"]},
        {"username": "gv005", "name": "ThS. Võ Thị M", "email": "gv005@tvu.edu.vn", "role": "teacher", "courses": ["QLDA_CNTT"], "classes": ["DA22TTD"]},
        {"username": "gv006", "name": "ThS. Nguyễn Văn G", "email": "gv006@tvu.edu.vn", "role": "teacher", "courses": ["220245"], "classes": ["12526"]},
        {"username": "admin", "name": "Quản trị viên", "email": "admin@tvu.edu.vn", "role": "admin"},
    ]

    created = {}
    for u in users:
        # check exists
        existing = db.query(User).filter(User.username == u["username"]).first()
        if existing:
            existing.name = u["name"]
            existing.email = u["email"]
            existing.role = u["role"]
            existing.allowed_course_codes = u.get("courses")
            existing.allowed_class_codes = u.get("classes")
            db.commit()
            created[u["username"]] = existing.id
            continue
        user = User(username=u["username"], name=u["name"], email=u["email"], role=u["role"], allowed_course_codes=u.get("courses"), allowed_class_codes=u.get("classes"))
        db.add(user)
        try:
            db.commit()
            db.refresh(user)
            created[u["username"]] = user.id
        except IntegrityError:
            db.rollback()

    # Courses (map teacher by username)
    courses = [
        {"code": "SOA", "name": "Service Oriented Architecture", "teacher_username": "gv003", "skill_id": "soa" , "difficulty": "Intermediate"},
        {"code": "QLDA_CNTT", "name": "Quản trị dự án CNTT", "teacher_username": "gv001", "skill_id": "qlda", "difficulty": "Intermediate"},
        {"code": "DBS", "name": "Database Systems", "teacher_username": "gv002", "skill_id": "dbs", "difficulty": "Advanced"},
        {"code": "WEB", "name": "Web Development", "teacher_username": "gv004", "skill_id": "web", "difficulty": "Beginner"},
    ]

    for c in courses:
        existing = db.query(Course).filter(Course.code == c["code"]).first()
        teacher_id = created.get(c["teacher_username"]) if c.get("teacher_username") else None
        if existing:
            existing.name = c["name"]
            existing.teacher_id = teacher_id
            existing.skill_id = c["skill_id"]
            existing.difficulty = c.get("difficulty")
            db.commit()
            continue
        course = Course(code=c["code"], name=c["name"], teacher_id=teacher_id, skill_id=c["skill_id"], difficulty=c.get("difficulty"))
        db.add(course)

    db.commit()
    db.close()
    print("✅ Users and courses seeded")


def main():
    """Main seed function"""
    print("\n" + "="*60)
    print("🌱 SEEDING LMS DATABASE")
    print("="*60 + "\n")
    
    # Seed data
    seed_students(50)
    seed_content_items()
    # New: users & courses
    try:
        from lms_web.database.models import User, Course, CourseDocument
    except Exception:
        from database.models import User, Course, CourseDocument
    seed_users_and_courses()
    
    print("\n✅ Database seeding completed!")
    print(f"📊 Database: {DATABASE_URL}\n")


if __name__ == "__main__":
    main()
