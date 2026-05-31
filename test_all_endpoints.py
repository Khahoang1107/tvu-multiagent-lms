#!/usr/bin/env python3
"""Comprehensive test of all API endpoints"""

import requests
import json

print("=" * 70)
print("🧪 TESTING ALL ENDPOINTS")
print("=" * 70)

# Test 1: Login endpoint
print("\n📝 TEST 1: Login Endpoint (sv001)")
try:
    r = requests.get('http://localhost:8001/api/auth/login?username=sv001&password=123456')
    data = r.json()
    print(f"  ✅ Status: {r.status_code}")
    print(f"  ✅ User: {data.get('name')}")
    print(f"  ✅ Courses: {data.get('courses')}")
    print(f"  ✅ Role: {data.get('role')}")
except Exception as e:
    print(f"  ❌ Error: {e}")

# Test 2: Courses endpoint
print("\n📚 TEST 2: Courses Endpoint")
try:
    r = requests.get('http://localhost:8001/api/courses')
    data = r.json()
    print(f"  ✅ Status: {r.status_code}")
    print(f"  ✅ Total Courses: {len(data.get('courses', []))}")
    for course in data.get('courses', []):
        print(f"     - {course.get('code')}: {course.get('name')} ({course.get('teacher')})")
except Exception as e:
    print(f"  ❌ Error: {e}")

# Test 3: Teacher login
print("\n📝 TEST 3: Login Endpoint (gv001 - Teacher)")
try:
    r = requests.get('http://localhost:8001/api/auth/login?username=gv001&password=123456')
    data = r.json()
    print(f"  ✅ Status: {r.status_code}")
    print(f"  ✅ User: {data.get('name')}")
    print(f"  ✅ Role: {data.get('role')}")
except Exception as e:
    print(f"  ❌ Error: {e}")

# Test 4: Admin login
print("\n📝 TEST 4: Login Endpoint (admin)")
try:
    r = requests.get('http://localhost:8001/api/auth/login?username=admin&password=123456')
    data = r.json()
    print(f"  ✅ Status: {r.status_code}")
    print(f"  ✅ User: {data.get('name')}")
    print(f"  ✅ Role: {data.get('role')}")
except Exception as e:
    print(f"  ❌ Error: {e}")

# Test 5: Students endpoint
print("\n👥 TEST 5: Students List Endpoint")
try:
    r = requests.get('http://localhost:8001/api/students?limit=3')
    data = r.json()
    print(f"  ✅ Status: {r.status_code}")
    print(f"  ✅ Sample Students:")
    for student in data[:3]:
        print(f"     - {student.get('name')} (ID: {student.get('student_id')})")
except Exception as e:
    print(f"  ❌ Error: {e}")

print("\n" + "=" * 70)
