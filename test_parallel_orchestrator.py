"""
🧪 TEST SCRIPT: Content + Recommendation Agents PARALLEL

Chạy bằng: python test_parallel_orchestrator.py
"""

import asyncio
import sys
import logging
from pathlib import Path

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(name)s | %(levelname)s | %(message)s"
)

# Add project to path
project_root = Path(__file__).parent / "tvu-multiagent-lms"
sys.path.insert(0, str(project_root))

# Import orchestrator
from agents.orchestrator.orchestrator_parallel import OrchestratorAgent, test_parallel_orchestrator
from core.message_bus import MessageBus


async def demo_simple():
    """Demo đơn giản: 1 student, xem kết quả."""
    print("\n")
    print("╔" + "=" * 68 + "╗")
    print("║" + " " * 68 + "║")
    print("║" + "  📚 DEMO: CONTENT + RECOMMENDATION AGENTS (SONG SONG)".center(68) + "║")
    print("║" + " " * 68 + "║")
    print("╚" + "=" * 68 + "╝")
    print()
    
    # Init
    bus = MessageBus()
    await bus.connect()
    
    orch = OrchestratorAgent(
        config={"content_timeout": 5.0, "rec_timeout": 5.0},
        message_bus=bus
    )
    
    # Test event
    students = [
        {
            "student_id": 101,
            "name": "Nguyễn Văn A",
            "skill_mastery": {
                "calculus": 0.2,
                "algebra": 0.6,
                "geometry": 0.3
            },
            "at_risk_skills": ["calculus", "geometry"]
        },
        {
            "student_id": 102,
            "name": "Trần Thị B",
            "skill_mastery": {
                "calculus": 0.5,
                "algebra": 0.4,
                "statistics": 0.1
            },
            "at_risk_skills": ["statistics"]
        }
    ]
    
    for student_data in students:
        print(f"👤 Processing: {student_data['name']} (ID: {student_data['student_id']})")
        print(f"   ⚠️  At-risk skills: {student_data['at_risk_skills']}")
        print()
        
        event = {
            "event_type": "StudentStateUpdated",
            "payload": {
                "student_id": student_data["student_id"],
                "skill_mastery": student_data["skill_mastery"],
                "risk_level": "HIGH",
                "at_risk_skills": student_data["at_risk_skills"]
            },
            "correlation_id": f"demo-{student_data['student_id']}"
        }
        
        # Run BDI cycle
        await orch.perceive(event)
        intentions = await orch.reason()
        results = await orch.act(intentions)
        
        # Show results
        if results:
            r = results[0]
            print(f"   ✅ Generated learning path:")
            print(f"      📚 {len(r['payload']['content_items'])} content items")
            print(f"      🎯 {len(r['payload']['recommendations'])} recommendations")
            print()
    
    await bus.disconnect()


async def main():
    """Main: chạy test."""
    try:
        # Demo 1: Simple case
        await demo_simple()
        
        # Demo 2: Full test
        print("\n" + "─" * 70)
        print("🔄 Running full test...")
        print("─" * 70)
        await test_parallel_orchestrator()
        
        print("\n✨ All tests completed successfully!")
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
