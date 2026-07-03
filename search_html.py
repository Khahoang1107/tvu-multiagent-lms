#!/usr/bin/env python3
"""Search context around teacherDocCourseSelect in app.html."""
import sys

with open(r'd:\Multi-Agent\web\frontend\frontend\app.html', 'rb') as f:
    content_bytes = f.read()

content_str = content_bytes.decode('utf-8')
idx = content_str.find('teacherDocCourseSelect')
print(f'teacherDocCourseSelect at index: {idx}')
if idx > 0:
    chunk = content_str[max(0, idx-100):idx+500]
    # Replace Vietnamese chars with ? for safe printing
    safe = chunk.encode('ascii', errors='replace').decode('ascii')
    print(safe)

# Also find where course options are populated
idx2 = content_str.find('loadTeacherContentManagement')
print(f'\nloadTeacherContentManagement at: {idx2}')
if idx2 > 0:
    chunk2 = content_str[idx2:idx2+800]
    safe2 = chunk2.encode('ascii', errors='replace').decode('ascii')
    print(safe2)

# Check if courses come from MongoDB or quiz API
idx3 = content_str.find("QUIZ_API}/courses")
print(f'\nQUIZ_API courses at: {idx3}')
if idx3 > 0:
    chunk3 = content_str[max(0,idx3-50):idx3+200]
    safe3 = chunk3.encode('ascii', errors='replace').decode('ascii')
    print(safe3)
