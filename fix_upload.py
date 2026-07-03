#!/usr/bin/env python3
"""Fix resource_type bug in app.html upload form."""

path = r'd:\Multi-Agent\web\frontend\frontend\app.html'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

old = (
    "  const form = new FormData();\r\n"
    "  form.append('file', file.files[0]);\r\n"
    "  form.append('title', title);\r\n"
    "  form.append('course_id', courseCode);\r\n"
    "  form.append('item_id', `DOC_${courseCode}_${Date.now()}`);\r\n"
    "  if(lmsLink) form.append('lms_link', lmsLink);"
)

new = (
    "  const resourceType = document.getElementById('teacherDocTypeSelect')?.value || '';\r\n"
    "  const form = new FormData();\r\n"
    "  form.append('file', file.files[0]);\r\n"
    "  form.append('title', title);\r\n"
    "  form.append('course_id', courseCode);\r\n"
    "  form.append('item_id', `DOC_${courseCode}_${Date.now()}`);\r\n"
    "  if(lmsLink) form.append('lms_link', lmsLink);\r\n"
    "  if(resourceType) form.append('resource_type', resourceType);"
)

count = content.count(old)
print(f"Found target snippet: {count} times")

if count == 1:
    content = content.replace(old, new)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESS: Fixed resource_type bug in app.html")
else:
    # Try with \n instead of \r\n
    old2 = old.replace('\r\n', '\n')
    count2 = content.count(old2)
    print(f"Found with \\n only: {count2} times")
    if count2 == 1:
        new2 = new.replace('\r\n', '\n')
        content = content.replace(old2, new2)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print("SUCCESS (\\n version)")
    else:
        # Search manually
        idx = content.find("form.append('file', file.files[0])")
        print(f"Index of form.append: {idx}")
        if idx > 0:
            print("Context:")
            print(repr(content[max(0,idx-200):idx+400]))
