"""Insert new course: Tương tác người - máy (220245) into MongoDB."""
import sys
sys.path.insert(0, r'd:\Multi-Agent\services\multiagent')

from infrastructure.database.mongo_store import MongoLearningStore
from datetime import datetime, timezone

store = MongoLearningStore()
store.ping()

new_course = {
    "CourseID": "TTM_220245",
    "CourseCode": "220245",
    "InternalCode": "12526",
    "CourseName": "Tương tác người - máy",
    "AcademicYear": "2025-2026",
    "Semester": "HK1",
    "Credits": 3,
    "Department": "Cong nghe thong tin",
    "PLOs": [
        {"PLOID": "PLO1", "PLOName": "Hiểu các nguyên tắc thiết kế giao diện người-máy"},
        {"PLOID": "PLO2", "PLOName": "Phân tích và đánh giá tính dễ dùng của hệ thống"},
        {"PLOID": "PLO3", "PLOName": "Thiết kế giao diện người dùng hiệu quả"},
        {"PLOID": "PLO4", "PLOName": "Áp dụng các kỹ thuật kiểm thử UX"},
        {"PLOID": "PLO5", "PLOName": "Xây dựng nguyên mẫu và đánh giá trải nghiệm người dùng"},
    ],
    "created_at": datetime.now(timezone.utc).isoformat(),
    "updated_at": datetime.now(timezone.utc).isoformat(),
}

# Upsert by CourseID
result = store.db.courses.update_one(
    {"CourseID": "TTM_220245"},
    {"$set": new_course},
    upsert=True
)

if result.upserted_id:
    print(f"SUCCESS: Inserted new course with _id: {result.upserted_id}")
else:
    print(f"SUCCESS: Updated existing course. Matched: {result.matched_count}")

# Verify
courses = list(store.db.courses.find({}, {"_id": 0, "CourseID": 1, "CourseName": 1, "Semester": 1, "AcademicYear": 1}))
print(f"\nAll courses in DB ({len(courses)}):")
for c in courses:
    print(f"  - {c['CourseID']}: {c.get('CourseName')} | {c.get('Semester')} {c.get('AcademicYear')}")
