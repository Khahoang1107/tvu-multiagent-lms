import sqlite3
db='d:/Multi-Agent/services/lms-api/database/lms.db'
conn=sqlite3.connect(db)
c=conn.cursor()
try:
    c.execute("INSERT INTO course_documents (course_code,title,filename,url,type,uploaded_by) VALUES (?,?,?,?,?,?)",('SOA','manual','file.txt','/static/uploads/SOA/file.txt','reference',1))
    conn.commit()
    print('inserted')
    rows=list(c.execute('SELECT id,course_code,title,filename,uploaded_by,created_at FROM course_documents'))
    print('rows:', rows)
except Exception as e:
    print('err', e)
finally:
    conn.close()
