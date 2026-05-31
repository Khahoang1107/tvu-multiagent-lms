import os
import time
import requests

API_BASE = os.environ.get('API_BASE', 'http://localhost:8001/api')


def test_upload_and_generate_quiz():
    # create a simple test file in memory
    files = {'file': ('test_doc.txt', 'This is a test document for quiz generation.')}
    course_code = os.environ.get('TEST_COURSE', 'SOA')
    upload_url = f"{API_BASE}/courses/{course_code}/documents"

    # upload as teacher (no auth in local dev) - include required form fields
    data = {'title': 'E2E test doc', 'doc_type': 'reference', 'uploaded_by': '2001'}
    r = requests.post(upload_url, files=files, data=data)
    assert r.status_code in (200, 201), f"Upload failed: {r.status_code} {r.text}"
    data = r.json()
    # expect a document id or similar
    doc_id = data.get('doc_id') or data.get('id') or (data.get('file') if isinstance(data.get('file'), str) else None)

    # trigger quiz generation
    quiz_url = f"{API_BASE}/quiz/generate"
    payload = {
        "student_id": 1001,
        "course_code": course_code,
        "doc_ids": [doc_id] if doc_id else [],
        "num_questions": 5
    }
    r = requests.post(quiz_url, json=payload)
    assert r.status_code == 200, f"Quiz generate failed: {r.status_code} {r.text}"
    job = r.json()
    job_id = job.get('job_id')
    assert job_id, "No job_id returned"

    # poll for completion
    status_url = f"{API_BASE}/quiz/{job_id}"
    deadline = time.time() + 20
    final = None
    while time.time() < deadline:
        r = requests.get(status_url)
        if r.status_code == 200:
            j = r.json()
            if j.get('status') in ('completed', 'done', 'finished') or (j.get('result')):
                final = j
                break
        time.sleep(1)

    assert final is not None, 'Quiz job did not complete in time'
    assert 'result' in final and final['result'] is not None, 'No result in finished job'
    # basic shape check
    assert final['result'].get('questions') is not None
