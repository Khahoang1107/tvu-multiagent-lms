import sqlite3
db='d:/Multi-Agent/services/lms-api/database/lms.db'
conn=sqlite3.connect(db)
c=conn.cursor()
try:
    rows=list(c.execute('SELECT id,course_code,title,filename,uploaded_by,created_at FROM course_documents'))
    print('rows:', rows)
except Exception as e:
    print('err', e)
conn.close()
