"""
End-to-End Test Script for LMS + Orchestrator Integration
"""

import sys
import os
import json
import requests
import time
from pathlib import Path

# Add paths
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

# ─── Configuration ────────────────────────────────────────

API_BASE = "http://localhost:8000"
NUM_TEST_STUDENTS = 10

# ─── Helper Functions ────────────────────────────────────

def test_health():
    """Test API health"""
    print("\n1️⃣  Testing API Health...")
    try:
        response = requests.get(f"{API_BASE}/health")
        assert response.status_code == 200
        print("   ✅ API is healthy")
        return True
    except Exception as e:
        print(f"   ❌ API health check failed: {e}")
        return False


def test_get_stats():
    """Get system statistics"""
    print("\n2️⃣  Getting System Statistics...")
    try:
        response = requests.get(f"{API_BASE}/stats")
        assert response.status_code == 200
        data = response.json()
        
        print(f"   📊 Total Students: {data['total_students']}")
        print(f"   📚 Total Content Items: {data['total_content_items']}")
        print(f"   📍 Total Learning Paths: {data['total_learning_paths']}")
        print(f"   🔴 HIGH Risk: {data['risk_distribution']['HIGH']}")
        print(f"   🟡 MEDIUM Risk: {data['risk_distribution']['MEDIUM']}")
        print(f"   🟢 LOW Risk: {data['risk_distribution']['LOW']}")
        
        return data
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None


def test_list_students():
    """List students"""
    print("\n3️⃣  Listing First 5 Students...")
    try:
        response = requests.get(f"{API_BASE}/students?limit=5")
        assert response.status_code == 200
        students = response.json()
        
        for student in students:
            print(f"   • {student['name']} ({student['student_id']}) - Risk: {student['risk_level']}")
        
        return students
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None


def test_create_student(student_id, name, email, skills):
    """Create a new student"""
    try:
        response = requests.post(
            f"{API_BASE}/students",
            json={
                "student_id": student_id,
                "name": name,
                "email": email,
                "skill_mastery": skills
            }
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"   ⚠️  Error creating student: {response.json()}")
            return None
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None


def test_generate_learning_path(student_id):
    """Generate learning path for a student"""
    try:
        print(f"\n   Generating path for {student_id}...")
        
        start_time = time.time()
        response = requests.post(f"{API_BASE}/learning-paths/{student_id}")
        elapsed = time.time() - start_time
        
        if response.status_code == 200:
            path = response.json()
            print(f"   ✅ Path generated in {elapsed:.2f}s")
            print(f"      📚 Content items: {len(path['content_items'])}")
            print(f"      🎯 Recommendations: {len(path['recommendations'])}")
            return path, elapsed
        else:
            print(f"   ❌ Error: {response.json()}")
            return None, elapsed
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None, 0


def test_get_learning_paths(student_id):
    """Get learning paths for a student"""
    try:
        response = requests.get(f"{API_BASE}/learning-paths/{student_id}")
        if response.status_code == 200:
            return response.json()
        else:
            return None
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None


# ─── Main Test Suite ────────────────────────────────────

def main():
    print("\n" + "="*70)
    print("🧪 LMS + ORCHESTRATOR END-TO-END TEST")
    print("="*70)
    
    # 1. Health check
    if not test_health():
        print("\n❌ API is not running. Start it with:")
        print("   python backend/main.py")
        return
    
    # 2. Get stats
    stats = test_get_stats()
    
    # 3. List students
    students = test_list_students()
    
    # 4. Test creating new students and generating paths
    print("\n4️⃣  Testing Learning Path Generation...")
    print("   " + "─"*50)
    
    if students:
        # Test with first existing student
        test_student = students[0]
        print(f"\n   Testing with existing student: {test_student['student_id']}")
        path, elapsed = test_generate_learning_path(test_student['student_id'])
        
        if path:
            print(f"   ✅ Successfully generated learning path")
    
    # Test with new students
    print(f"\n   Creating {NUM_TEST_STUDENTS} new students and generating paths...")
    
    skills_options = [
        {"calculus": 0.2, "algebra": 0.6, "geometry": 0.3},
        {"calculus": 0.5, "algebra": 0.4, "statistics": 0.1},
        {"geometry": 0.2, "trigonometry": 0.4, "statistics": 0.3},
    ]
    
    results = {
        "total_paths": 0,
        "successful_paths": 0,
        "total_time": 0,
        "times": [],
        "paths": []
    }
    
    for i in range(NUM_TEST_STUDENTS):
        student_id = f"TEST{1000+i:04d}"
        name = f"Test_Student_{i+1}"
        email = f"test.student.{i+1}@university.edu"
        skills = skills_options[i % len(skills_options)]
        
        # Create student
        student = test_create_student(student_id, name, email, skills)
        
        if student:
            # Generate path
            path, elapsed = test_generate_learning_path(student_id)
            
            results["total_paths"] += 1
            if path:
                results["successful_paths"] += 1
                results["total_time"] += elapsed
                results["times"].append(elapsed)
                results["paths"].append({
                    "student_id": student_id,
                    "time": elapsed,
                    "content_items": len(path['content_items']),
                    "recommendations": len(path['recommendations'])
                })
                print(f"   ✅ {i+1}/{NUM_TEST_STUDENTS}")
            else:
                print(f"   ❌ {i+1}/{NUM_TEST_STUDENTS} - Failed to generate path")
    
    # 5. Results Summary
    print("\n5️⃣  Results Summary")
    print("   " + "─"*50)
    
    if results["times"]:
        avg_time = results["total_time"] / results["successful_paths"]
        min_time = min(results["times"])
        max_time = max(results["times"])
        
        print(f"   📊 Paths Generated: {results['successful_paths']}/{results['total_paths']}")
        print(f"   ⏱️  Average Time/Path: {avg_time:.2f}s")
        print(f"   ⏱️  Min Time: {min_time:.2f}s")
        print(f"   ⏱️  Max Time: {max_time:.2f}s")
        print(f"   ⏱️  Total Time: {results['total_time']:.2f}s")
        
        # Content & Recommendations
        total_content = sum(p['content_items'] for p in results['paths'])
        total_recs = sum(p['recommendations'] for p in results['paths'])
        
        print(f"   📚 Total Content Items: {total_content}")
        print(f"   🎯 Total Recommendations: {total_recs}")
        
        # Success rate
        success_rate = (results['successful_paths'] / results['total_paths']) * 100
        print(f"   ✅ Success Rate: {success_rate:.1f}%")
    
    # 6. Updated statistics
    print("\n6️⃣  Updated System Statistics")
    print("   " + "─"*50)
    new_stats = test_get_stats()
    
    print("\n" + "="*70)
    print("✨ END-TO-END TEST COMPLETED!")
    print("="*70 + "\n")


if __name__ == "__main__":
    main()
