import sqlite3
import random
from datetime import datetime, timedelta, timezone

db = sqlite3.connect(r'd:\Multi-Agent\services\multiagent\data\lms.db')
rows = db.execute("SELECT student_id, course_id FROM students").fetchall()

submissions = []
now = datetime.now(timezone.utc)

for row in rows:
    student_id = row[0]
    course_id = row[1]
    
    # 2 to 6 submissions per student
    num_subs = random.randint(2, 6)
    
    for i in range(num_subs):
        # generate random score between 4 and 10
        score = round(random.uniform(4.0, 10.0), 1)
        # random date within the last 14 days
        days_ago = random.randint(0, 14)
        sub_date = (now - timedelta(days=days_ago)).isoformat()
        
        submissions.append((
            student_id,
            f"assignment_{i+1}",
            score,
            sub_date
        ))

db.execute("DELETE FROM submissions WHERE student_id < 10000")
db.executemany("""
    INSERT INTO submissions (student_id, item_id, score, max_score, submitted_at)
    VALUES (?, ?, ?, 10.0, ?)
""", submissions)

db.commit()
db.close()
print(f"Generated {len(submissions)} submissions.")
