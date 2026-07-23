import sqlite3
import hashlib

def _password_hash(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

db = sqlite3.connect(r'd:\Multi-Agent\services\multiagent\data\lms.db')
cursor = db.cursor()

# 1. Delete all mock accounts
cursor.execute("DELETE FROM app_users")

# 2. Add real students
students = [
    ("110122001", "110122001", "Lê Minh Khang", "110122001@tvu.edu.vn", "student"),
    ("110122002", "110122002", "Nguyễn Hoàng Anh", "110122002@tvu.edu.vn", "student"),
    ("110122003", "110122003", "Trần Gia Bảo", "110122003@tvu.edu.vn", "student"),
    ("110122004", "110122004", "Phạm Thành Đạt", "110122004@tvu.edu.vn", "student"),
    ("110122005", "110122005", "Võ Ngọc Hân", "110122005@tvu.edu.vn", "student"),
    ("110122006", "110122006", "Đặng Thị Mai", "110122006@tvu.edu.vn", "student"),
    ("110122007", "110122007", "Bùi Quốc Việt", "110122007@tvu.edu.vn", "student"),
    ("110122008", "110122008", "Phạm Hoàng Kha", "110122008@tvu.edu.vn", "student"),
]

# 3. Add real teachers
teachers = [
    ("GV001", "GV001", "Nguyễn Bảo ÂN", "gv001@tvu.edu.vn", "teacher"),
    ("GV005", "GV005", "Vo Thi M", "gv005@tvu.edu.vn", "teacher"),
]

users_to_insert = []
pw_hash = _password_hash("12345")
for u in students + teachers:
    users_to_insert.append((u[0].lower(), u[1], pw_hash, u[2], u[3], u[4]))

cursor.executemany(
    "INSERT INTO app_users(username, user_id, password_hash, name, email, role) VALUES (?,?,?,?,?,?)",
    users_to_insert
)

# 4. Assign teachers to QLDA_CNTT (DA22TTA, DA22TTB)
cursor.execute("DELETE FROM teacher_class_assignments")
cursor.executemany(
    "INSERT INTO teacher_class_assignments(username, class_id) VALUES (?,?)",
    [("gv001", "DA22TTA"), ("gv001", "DA22TTB"), ("gv005", "DA22TTC")]
)

db.commit()
db.close()
print("Successfully created 10 real accounts and assigned classes.")
