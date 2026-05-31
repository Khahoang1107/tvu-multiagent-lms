"""
🧪 TEST SCRIPT: 100 STUDENTS - Content + Recommendation Agents PARALLEL

Chạy bằng: python test_100_students.py
"""

import asyncio
import sys
import logging
import json
import csv
import random
from pathlib import Path
from datetime import datetime, timezone
from typing import List, Dict

# Setup logging
logging.basicConfig(
    level=logging.WARNING,  # Giảm verbose, tập trung vào kết quả
    format="%(levelname)s | %(message)s"
)

# Add project to path
project_root = Path(__file__).parent / "tvu-multiagent-lms"
sys.path.insert(0, str(project_root))

# Import
from agents.orchestrator.orchestrator_parallel import OrchestratorAgent
from core.message_bus import MessageBus


# ─── GENERATE SYNTHETIC DATA ───────────────────────────────────

def generate_student_data(num_students: int = 100) -> List[dict]:
    """
    Generate synthetic data cho 100 sinh viên
    """
    skills = ["calculus", "algebra", "geometry", "statistics", "trigonometry"]
    students = []
    
    for i in range(1, num_students + 1):
        # Random mastery (0-1)
        skill_mastery = {skill: round(random.uniform(0.1, 0.9), 2) for skill in skills}
        
        # Tìm at-risk skills (mastery < 0.4)
        at_risk_skills = [s for s, m in skill_mastery.items() if m < 0.4]
        
        # Xác định risk level
        if len(at_risk_skills) >= 3:
            risk_level = "HIGH"
        elif len(at_risk_skills) >= 1:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
        
        student = {
            "student_id": 1000 + i,
            "name": f"Student_{i:03d}",
            "skill_mastery": skill_mastery,
            "at_risk_skills": at_risk_skills,
            "risk_level": risk_level
        }
        students.append(student)
    
    return students


# ─── PROCESS ALL STUDENTS ──────────────────────────────────────

async def process_all_students(students: List[dict]) -> Dict:
    """
    Process tất cả sinh viên qua orchestrator
    """
    print("\n" + "╔" + "=" * 78 + "╗")
    print("║" + " " * 78 + "║")
    print("║" + f"  🚀 TESTING ORCHESTRATOR WITH {len(students)} STUDENTS (PARALLEL)".center(78) + "║")
    print("║" + " " * 78 + "║")
    print("╚" + "=" * 78 + "╝\n")
    
    # Init
    bus = MessageBus()
    await bus.connect()
    
    orch = OrchestratorAgent(
        config={"content_timeout": 5.0, "rec_timeout": 5.0},
        message_bus=bus
    )
    
    # Tracking results
    results = []
    stats = {
        "total_students": len(students),
        "processed": 0,
        "success": 0,
        "failed": 0,
        "total_content_items": 0,
        "total_recommendations": 0,
        "start_time": datetime.now(timezone.utc),
        "details": []
    }
    
    # Process each student
    print(f"Processing {len(students)} students...\n")
    print(f"{'ID':<8} {'Name':<15} {'At-Risk':<12} {'Risk':<8} {'Items':<8} {'Recs':<8} {'Time':<8}")
    print("─" * 78)
    
    for student_data in students:
        student_id = student_data["student_id"]
        
        try:
            # Create event
            event = {
                "event_type": "StudentStateUpdated",
                "payload": {
                    "student_id": student_id,
                    "skill_mastery": student_data["skill_mastery"],
                    "risk_level": student_data["risk_level"],
                    "at_risk_skills": student_data["at_risk_skills"]
                },
                "correlation_id": f"student-{student_id}"
            }
            
            # Measure time
            t_start = datetime.now(timezone.utc)
            
            # Run BDI cycle
            await orch.perceive(event)
            intentions = await orch.reason()
            result = await orch.act(intentions)
            
            t_elapsed = (datetime.now(timezone.utc) - t_start).total_seconds()
            
            # Extract stats
            if result:
                payload = result[0]["payload"]
                num_items = len(payload.get("content_items", []))
                num_recs = len(payload.get("recommendations", []))
                
                stats["success"] += 1
                stats["total_content_items"] += num_items
                stats["total_recommendations"] += num_recs
                
                # Print row
                at_risk_str = f"{len(student_data['at_risk_skills'])}"
                print(
                    f"{student_id:<8} {student_data['name']:<15} {at_risk_str:<12} "
                    f"{student_data['risk_level']:<8} {num_items:<8} {num_recs:<8} {t_elapsed:.2f}s"
                )
                
                # Store detail
                stats["details"].append({
                    "student_id": student_id,
                    "name": student_data["name"],
                    "at_risk_count": len(student_data["at_risk_skills"]),
                    "risk_level": student_data["risk_level"],
                    "content_items": num_items,
                    "recommendations": num_recs,
                    "time_sec": round(t_elapsed, 3)
                })
            else:
                stats["failed"] += 1
                print(f"{student_id:<8} {student_data['name']:<15} FAILED")
            
            stats["processed"] += 1
            
            # Progress indicator
            if stats["processed"] % 10 == 0:
                progress = stats["processed"] / len(students) * 100
                print(f"  ✓ {progress:.0f}% processed")
        
        except Exception as e:
            stats["failed"] += 1
            print(f"{student_id:<8} {student_data['name']:<15} ERROR: {str(e)[:30]}")
    
    stats["end_time"] = datetime.now(timezone.utc)
    stats["total_time_sec"] = (stats["end_time"] - stats["start_time"]).total_seconds()
    
    await bus.disconnect()
    
    return stats


# ─── DISPLAY RESULTS ───────────────────────────────────────────

def display_results(stats: Dict):
    """Hiển thị tóm tắt kết quả"""
    
    print("\n" + "=" * 78)
    print("✨ RESULTS SUMMARY")
    print("=" * 78 + "\n")
    
    # Overview
    print(f"📊 OVERVIEW:")
    print(f"   Total students: {stats['total_students']}")
    print(f"   Processed: {stats['processed']}")
    print(f"   Success: {stats['success']} ✅")
    print(f"   Failed: {stats['failed']} ❌")
    print(f"   Success rate: {(stats['success']/stats['total_students']*100):.1f}%\n")
    
    # Aggregates
    print(f"📈 AGGREGATES:")
    print(f"   Total content items: {stats['total_content_items']}")
    print(f"   Total recommendations: {stats['total_recommendations']}")
    print(f"   Avg items/student: {stats['total_content_items']/stats['success']:.1f}")
    print(f"   Avg recs/student: {stats['total_recommendations']/stats['success']:.1f}\n")
    
    # Timing
    print(f"⏱️  TIMING:")
    print(f"   Start: {stats['start_time'].strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"   End: {stats['end_time'].strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"   Total time: {stats['total_time_sec']:.2f}s")
    print(f"   Avg time/student: {stats['total_time_sec']/stats['processed']:.2f}s\n")
    
    # By Risk Level
    if stats["details"]:
        print(f"📊 BY RISK LEVEL:")
        by_risk = {}
        for detail in stats["details"]:
            risk = detail["risk_level"]
            if risk not in by_risk:
                by_risk[risk] = {"count": 0, "total_items": 0, "total_recs": 0}
            by_risk[risk]["count"] += 1
            by_risk[risk]["total_items"] += detail["content_items"]
            by_risk[risk]["total_recs"] += detail["recommendations"]
        
        for risk in ["HIGH", "MEDIUM", "LOW"]:
            if risk in by_risk:
                data = by_risk[risk]
                print(f"   {risk:<8}: {data['count']:>3} students | {data['total_items']:>3} items | {data['total_recs']:>3} recs")
        print()
    
    # Top students by at-risk
    print(f"🔴 TOP 5 AT-RISK STUDENTS:")
    top_at_risk = sorted(stats["details"], key=lambda x: x["at_risk_count"], reverse=True)[:5]
    for i, detail in enumerate(top_at_risk, 1):
        print(f"   {i}. {detail['name']:15} | At-risk: {detail['at_risk_count']} | Risk: {detail['risk_level']}")
    print()


# ─── EXPORT RESULTS ───────────────────────────────────────────

def export_results(stats: Dict):
    """Export results to JSON & CSV"""
    
    # JSON
    json_file = Path(__file__).parent / "results_100_students.json"
    with open(json_file, "w") as f:
        export_data = {
            "summary": {
                "total_students": stats["total_students"],
                "processed": stats["processed"],
                "success": stats["success"],
                "failed": stats["failed"],
                "success_rate": round(stats["success"]/stats["total_students"]*100, 1),
                "total_time_sec": round(stats["total_time_sec"], 2),
                "avg_time_per_student": round(stats["total_time_sec"]/stats["processed"], 3),
                "total_content_items": stats["total_content_items"],
                "total_recommendations": stats["total_recommendations"]
            },
            "details": stats["details"]
        }
        json.dump(export_data, f, indent=2)
    print(f"✅ Exported to: {json_file}")
    
    # CSV
    csv_file = Path(__file__).parent / "results_100_students.csv"
    with open(csv_file, "w", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["student_id", "name", "at_risk_count", "risk_level", "content_items", "recommendations", "time_sec"]
        )
        writer.writeheader()
        writer.writerows(stats["details"])
    print(f"✅ Exported to: {csv_file}")


# ─── MAIN ──────────────────────────────────────────────────────

async def main():
    """Main"""
    try:
        # 1. Generate data
        print("🔄 Generating synthetic data...")
        students = generate_student_data(100)
        print(f"   ✅ Generated {len(students)} students")
        
        # Show sample
        print(f"\n📝 SAMPLE STUDENTS:")
        for s in students[:3]:
            print(f"   • ID {s['student_id']}: {s['name']} | Risk: {s['risk_level']:6} | At-risk: {len(s['at_risk_skills'])}")
        print()
        
        # 2. Process all students
        stats = await process_all_students(students)
        
        # 3. Display results
        display_results(stats)
        
        # 4. Export
        export_results(stats)
        
        print("\n" + "=" * 78)
        print("✨ ALL TESTS COMPLETED!")
        print("=" * 78 + "\n")
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
