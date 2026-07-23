import sqlite3
import random
import pymongo
from datetime import datetime

# 1. Connect MongoDB
mongo_client = pymongo.MongoClient("mongodb://localhost:27017")
db = mongo_client["mas_lms_learning"]

# 2. Get students
course_id = "QLDA_CNTT"
enrollments = list(db.enrollments.find({"CourseID": course_id}))
print(f"Found {len(enrollments)} students enrolled in {course_id}")

if not enrollments:
    print("No enrollments found. Exiting.")
    exit(1)

# 3. Get CLOs
course_doc = db.courses.find_one({"CourseID": course_id})
clos = []
if course_doc and "clos" in course_doc:
    clos = course_doc["clos"]
else:
    # default CLOs
    clos = [
        {"id": "qlda_LO1", "name": "Hiểu vòng đời dự án"},
        {"id": "qlda_LO2", "name": "Lập kế hoạch"},
        {"id": "qlda_LO3", "name": "Quản lý rủi ro"},
        {"id": "qlda_LO4", "name": "Quản lý chi phí"},
        {"id": "qlda_LO5", "name": "Đảm bảo chất lượng"},
        {"id": "qlda_LO6", "name": "Làm việc nhóm"},
        {"id": "qlda_LO7", "name": "Sử dụng công cụ phần mềm"}
    ]

# 4. Connect SQLite
sqlite_db = sqlite3.connect(r'd:\Multi-Agent\services\multiagent\data\lms.db')

print("Clearing old mock data for QLDA_CNTT...")
db.test_system.delete_many({"CourseID": course_id})
# SQLite does not store CourseID in student_mastery, but we can delete for these specific students
student_ids_str = [str(e.get("StudenID")) for e in enrollments]
student_ids_int = [int(e.get("StudenID")) for e in enrollments if str(e.get("StudenID")).isdigit()]

placeholders = ",".join("?" for _ in student_ids_int)
if student_ids_int:
    sqlite_db.execute(f"DELETE FROM student_mastery WHERE student_id IN ({placeholders})", student_ids_int)

print("Generating mock data...")

test_system_docs = []
for e in enrollments:
    student_id = e.get("StudenID")
    student_id_int = int(student_id) if str(student_id).isdigit() else 0
    
    for clo in clos:
        clo_id = clo.get("id") or clo.get("clo_id") or str(clo)
        clo_name = clo.get("name") or clo_id
        
        # Random mastery between 20% and 95%
        p_mastery = random.uniform(0.2, 0.95)
        
        # Add multiple rows per CLO to simulate test history for class averages
        for i in range(5):
             date_str = f"2025-10-{random.randint(10, 28):02d}T10:00:00Z"
             test_system_docs.append({
                "AttemptID": f"mock_{student_id}_{clo_id}_{i}",
                "StudenID": str(student_id),
                "CourseID": course_id,
                "TestID": f"test_{i}",
                "QuestID": f"q_{clo_id}_{random.randint(1, 10000)}",
                "CLOID": clo_id,
                "CLOName": clo_name,
                "Result": 1 if random.random() < p_mastery else 0,
                "Date": date_str,
                "Timestamp": datetime.now().isoformat()
            })
        
        if student_id_int:
            # Add to SQLite
            sqlite_db.execute("""
                INSERT INTO student_mastery (student_id, skill_id, skill_name, p_mastery, bloom_level, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (student_id_int, clo_id, clo_name, p_mastery, "understand", datetime.now().isoformat()))

if test_system_docs:
    db.test_system.insert_many(test_system_docs)

sqlite_db.commit()
sqlite_db.close()

print("Successfully generated mock data for QLDA_CNTT.")
