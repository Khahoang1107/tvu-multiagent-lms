#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Insert Tuong tac nguoi may course into SQLite lms.db."""
import sqlite3
import sys
import json
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')

db = sqlite3.connect(r'd:\Multi-Agent\services\lms-api\database\lms.db')

# Check existing courses
courses_before = db.execute("SELECT id, code, name, term FROM courses").fetchall()
print(f"Courses before: {len(courses_before)}")

# Insert new course
course_name = "Tương tác người - máy"
course_code = "TTM"
try:
    db.execute("""
        INSERT INTO courses (code, name, teacher_id, skill_id, difficulty, term, start_date, end_date, weeks, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        course_code,
        course_name,
        1,
        "ttm",
        "Intermediate",
        "HK1 2025-2026",
        "2025-09-01",
        "2025-12-31",
        15,
        datetime.now().isoformat()
    ))
    db.commit()
    print(f"SUCCESS: Inserted {course_code} - {course_name}")
except sqlite3.IntegrityError as e:
    print(f"IntegrityError: {e} -> Updating instead")
    db.execute("""
        UPDATE courses SET name=?, term=?, skill_id=? WHERE code=?
    """, (course_name, "HK1 2025-2026", "ttm", course_code))
    db.commit()
    print(f"Updated {course_code}")

# Update teacher allowed courses
teachers = db.execute("SELECT id, username, allowed_course_codes FROM users WHERE role='teacher'").fetchall()
for t in teachers:
    tid, username, allowed_raw = t
    allowed = json.loads(allowed_raw or '[]')
    if course_code not in allowed:
        allowed.append(course_code)
        db.execute("UPDATE users SET allowed_course_codes=? WHERE id=?", (json.dumps(allowed), tid))
        db.commit()
        print(f"Added {course_code} to teacher {username} allowed_course_codes: {allowed}")

# Also update admin
admins = db.execute("SELECT id, username, allowed_course_codes FROM users WHERE role='admin'").fetchall()
for a in admins:
    tid, username, allowed_raw = a
    allowed = json.loads(allowed_raw or '[]')
    if course_code not in allowed:
        allowed.append(course_code)
        db.execute("UPDATE users SET allowed_course_codes=? WHERE id=?", (json.dumps(allowed), tid))
        db.commit()
        print(f"Added {course_code} to admin {username}")

# Verify
courses_after = db.execute("SELECT id, code, term FROM courses").fetchall()
print(f"\nCourses after: {len(courses_after)}")
for c in courses_after:
    print(f"  id={c[0]} code={c[1]} term={c[2]}")

db.close()
