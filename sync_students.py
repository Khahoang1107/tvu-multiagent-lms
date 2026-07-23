import sqlite3
import pymongo

# 1. Connect MongoDB
mongo_client = pymongo.MongoClient("mongodb://localhost:27017")
db = mongo_client["mas_lms_learning"]

# 2. Get students
course_id = "QLDA_CNTT"
enrollments = list(db.enrollments.find({"CourseID": course_id}))
print(f"Found {len(enrollments)} students enrolled in {course_id}")

# 3. Connect SQLite
sqlite_db = sqlite3.connect(r'd:\Multi-Agent\services\multiagent\data\lms.db')

for e in enrollments:
    student_id_str = str(e.get("StudenID"))
    student_name = e.get("StudentName") or "Unknown"
    if student_id_str.isdigit():
        student_id_int = int(student_id_str)
        try:
            sqlite_db.execute("""
                INSERT INTO students (student_id, name, email, course_id)
                VALUES (?, ?, ?, ?)
            """, (student_id_int, student_name, f"{student_id_str}@tvu.edu.vn", course_id))
        except sqlite3.IntegrityError:
            sqlite_db.execute("""
                UPDATE students SET name=?, email=?, course_id=? WHERE student_id=?
            """, (student_name, f"{student_id_str}@tvu.edu.vn", course_id, student_id_int))

# Remove mock students if user requested (1001 to 1010 are mock)
sqlite_db.execute("DELETE FROM students WHERE student_id < 10000")
sqlite_db.execute("DELETE FROM student_mastery WHERE student_id < 10000")

sqlite_db.commit()
sqlite_db.close()

print("Successfully synced students to SQLite.")
