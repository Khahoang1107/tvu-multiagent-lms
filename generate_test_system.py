import pymongo
import random
from datetime import datetime, timezone

mongo_client = pymongo.MongoClient("mongodb://mongodb:27017")
db = mongo_client["mas_lms_learning"]

course_id = "QLDA_CNTT"
enrollments = list(db.enrollments.find({"CourseID": course_id}))
print(f"Found {len(enrollments)} students.")

# Course CLOs
clos = [
    {"CLOID": "CLO1", "CLOName": "Kien thuc nen tang ve du an CNTT"},
    {"CLOID": "CLO2", "CLOName": "Ky nang giao tiep va truyen thong du an"},
    {"CLOID": "CLO3", "CLOName": "Ky thuat uoc luong du an"},
    {"CLOID": "CLO4", "CLOName": "Lap lich bieu va tien do du an"},
    {"CLOID": "CLO5", "CLOName": "Giam sat va kiem soat du an"},
    {"CLOID": "CLO6", "CLOName": "Quan ly pham vi, tich hop va chat luong du an"},
    {"CLOID": "CLO7", "CLOName": "Quan ly nguon luc, rui ro va cong cu MS Project"}
]

test_records = []
for e in enrollments:
    student_id = e["StudenID"]
    student_name = e.get("StudentName", "")
    
    # generate random results for each CLO
    for clo in clos:
        num_questions = random.randint(3, 8)
        # determine general mastery level for this student/clo
        mastery_prob = random.uniform(0.3, 0.95)
        
        for i in range(num_questions):
            is_correct = random.random() < mastery_prob
            test_records.append({
                "StudenID": student_id,
                "StudentName": student_name,
                "CourseID": course_id,
                "CLOID": clo["CLOID"],
                "CLOName": clo["CLOName"],
                "Result": "T" if is_correct else "F",
                "Timestamp": datetime.now(timezone.utc).isoformat(),
                "TestID": f"test_{clo['CLOID']}",
                "QuestID": f"q_{clo['CLOID']}_{i}",
                "Date": datetime.now(timezone.utc).strftime("%Y-%m-%d")
            })

db.test_system.delete_many({"CourseID": course_id})
db.test_system.insert_many(test_records)
print(f"Inserted {len(test_records)} test_system records for course {course_id}.")
