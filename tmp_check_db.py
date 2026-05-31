import os, sqlite3
p = r'd:/Multi-Agent/services/lms-api/database/lms.db'
print('exists', os.path.exists(p))
if os.path.exists(p):
    conn = sqlite3.connect(p)
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table';")
    rows = cur.fetchall()
    print('tables:', rows)
    conn.close()
else:
    print('DB not found')
