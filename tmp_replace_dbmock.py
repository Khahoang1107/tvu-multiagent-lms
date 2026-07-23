# coding=utf-8
import re

with open('web/frontend/frontend/app.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Remove dbMock definition block completely
start_idx = content.find('const dbMock = {')
if start_idx != -1:
    brace_count = 0
    in_string = False
    escape = False
    quote_char = None
    end_idx = -1
    for i in range(start_idx, len(content)):
        c = content[i]
        if escape:
            escape = False; continue
        if c == '\\':
            escape = True; continue
        if in_string:
            if c == quote_char: in_string = False
        else:
            if c in ['"', "'"]:
                in_string = True; quote_char = c
            elif c == '{': brace_count += 1
            elif c == '}':
                brace_count -= 1
                if brace_count == 0:
                    end_idx = i
                    break
    if end_idx != -1:
        if content[end_idx+1] == ';': end_idx += 1
        content = content[:start_idx] + content[end_idx+1:]

# 2. Replace dbMock usages
replacements = [
    (r'const student = dbMock\.students\[sid\] \|\| dbMock\.students\[1001\];', r'const student = currentUser;'),
    (r'const grades = dbMock\.grades\[sid\] \|\| \[\];', r'const grades = [];'),
    (r'const plans = dbMock\.plans\[sid\] \|\| \[\];', r'const plans = [];'),
    (r'const interventions = dbMock\.interventions\.filter\(i => i\.student_id === sid\) \|\| \[\];', r'const interventions = [];'),
    
    (r'if\(uname === \'sv001\' && pass === \'123456\'\) matchedUser = dbMock\.students\[1001\];', r'if(uname === \'sv001\' && pass === \'123456\') matchedUser = { student_id: 1001, name: "Nguyễn Văn Minh", email: "minh.nguyen@tvu.edu.vn", role: "student" };'),
    (r'else if\(uname === \'sv002\' && pass === \'123456\'\) matchedUser = dbMock\.students\[1002\];', r'else if(uname === \'sv002\' && pass === \'123456\') matchedUser = { student_id: 1002, name: "Trần Thị B", email: "b.tran@tvu.edu.vn", role: "student" };'),
    
    (r'const refreshed = dbMock\.students\[user\.student_id\] \|\| dbMock\.students\[1001\];', r'const refreshed = currentUser;'),
    
    (r'let sObj = dbMock\.students\[sid\];', r'let sObj = currentUser;'),
    (r'const sObj = dbMock\.students\[legacySid\] \|\| dbMock\.students\[1001\];', r'const sObj = currentUser;'),
    
    (r'dbMock\.grades\[currentUser\.student_id\]\.unshift\(\{', r'// dbMock.grades[currentUser.student_id].unshift({'),
    (r'let steps = dbMock\.plans\[sid\] \|\| \[\];', r'let steps = [];'),
    
    (r'if\(courseId === \'SOA\'\) return dbMock\.recommendations\[currentUser\?\.student_id \|\| 1001\] \|\| \[\];', r'if(courseId === \'SOA\') return [];'),
    
    (r'const course = Object\.values\(dbMock\.courses\)\.find\(c => c\.code === String\(courseId\)\.toUpperCase\(\)\);', r'const course = null;'),
    (r'const courses = Object\.values\(dbMock\.courses\)\.filter\(c => currentRole === \'admin\' \|\| \!allowedCourses\.size \|\| allowedCourses\.has\(c\.code\)\);', r'const courses = [];'),
    (r'Object\.values\(dbMock\.courses\)\.forEach\(c => \{', r'[].forEach(c => {'),
    (r'const course = Object\.values\(dbMock\.courses\)\.find\(item => item\.code === String\(courseSel\.value \|\| \'\'\)\.toUpperCase\(\)\);', r'const course = null;'),
    (r'const course = Object\.values\(dbMock\.courses\)\.find\(item => item\.code === String\(courseCode\)\.toUpperCase\(\)\);', r'const course = null;'),
    
    (r'docs = dbMock\.docs\.filter\(doc => \!doc\.course_code \|\| String\(doc\.course_code\)\.toUpperCase\(\) === normalizedCourse\);', r'docs = [];'),
    (r'dbMock\.urls\.forEach\(url => \{', r'[].forEach(url => {'),
    (r'dbMock\.docs\.unshift\(uploadedDoc\);', r'// dbMock.docs.unshift(uploadedDoc);'),
    (r'dbMock\.urls\.push\(\{', r'// dbMock.urls.push({'),
    (r'const u = dbMock\.urls\.find\(u => u\.src_id === srcId\);', r'const u = null;'),
    (r'dbMock\.docs = dbMock\.docs\.filter\(d => d\.doc_id \!\=\= id\);', r'// dbMock.docs filter'),
    (r'dbMock\.urls = dbMock\.urls\.filter\(u => u\.src_id \!\=\= id\);', r'// dbMock.urls filter'),
    
    (r'let list = Object\.values\(dbMock\.students\);', r'let list = [];'),
    (r'const m = dbMock\.students\[hrs\.student_id\];', r'const m = null;'),
    
    (r'dbMock\.interventions\.forEach\(\(int, i\) => \{', r'[].forEach((int, i) => {'),
    (r'const int = dbMock\.interventions\[idx\];', r'const int = null;'),
    (r'dbMock\.students\[int\.student_id\]\.risk_level = \'LOW\'; // Intervention active reduces risk', r'// dbMock.students risk_level'),
    (r'dbMock\.interventions\.splice\(idx, 1\);', r'// dbMock.interventions splice'),
    (r'const steps = prompt\("Chỉnh sửa các bước can thiệp \(phân cách bằng dấu phẩy\):", dbMock\.interventions\[idx\]\.specific_steps\.join\(\', \'\)\);', r'const steps = null;'),
    (r'dbMock\.interventions\[idx\]\.specific_steps = steps\.split\(\',\'\)\.map\(s => s\.trim\(\)\);', r'// specific steps update'),
    
    (r'const recs = dbMock\.recommendations\[1001\] \|\| \[\];', r'const recs = [];'),
    (r'dbMock\.recommendations\[1001\]\.splice\(idx, 1\);', r'// recommendations splice'),
    (r'const reason = prompt\("Chỉnh sửa lý do đề xuất sư phạm:", dbMock\.recommendations\[1001\]\[idx\]\.reason\);', r'const reason = null;'),
    (r'dbMock\.recommendations\[1001\]\[idx\]\.reason = reason;', r'// recommendations update'),
    
    (r'const teacherNames = new Set\(Object\.values\(dbMock\.courses\)\.map\(c => c\.teacher\)\.filter\(Boolean\)\);', r'const teacherNames = new Set();'),
    (r'const studentsCount = Object\.keys\(dbMock\.students\)\.length;', r'const studentsCount = 0;'),
    (r'const coursesCount = Object\.values\(dbMock\.courses\)\.length;', r'const coursesCount = 0;'),
    
    (r'Object\.values\(dbMock\.students\)\.forEach\(s => \{', r'[].forEach(s => {'),
    (r'const newId = 1000 \+ Object\.keys\(dbMock\.students\)\.length \+ 1;', r'const newId = Date.now();'),
    (r'dbMock\.students\[newId\] = \{', r'// dbMock.students[newId] = {'),
    (r'delete dbMock\.students\[id\];', r'// delete dbMock.students[id];'),
    (r'dbMock\.students\[mockId\] = \{', r'// dbMock.students[mockId] = {'),
    (r'document\.getElementById\(\'stat-students\'\)\.textContent = Object\.keys\(dbMock\.students\)\.length;', r'document.getElementById(\'stat-students\').textContent = 0;')
]

for pattern, repl in replacements:
    content, count = re.subn(pattern, repl, content)

with open('web/frontend/frontend/app.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("Done refactoring!")
