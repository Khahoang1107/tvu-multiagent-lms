#!/usr/bin/env python3
"""
Test Content Agent + Recommendation Agent chạy cùng nhau
"""

import sys
import asyncio
import logging
from pathlib import Path

# Add project to path
sys.path.insert(0, str(Path(__file__).parent / "tvu-multiagent-lms"))

from agents.content.agent import ContentAgent
from agents.recommendation.agent import RecommendationAgent

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
log = logging.getLogger(__name__)


async def test_agents_together():
    """Test 2 agents hoạt động cùng nhau"""
    
    print("\n" + "="*70)
    print("🧪 TEST: CONTENT AGENT + RECOMMENDATION AGENT")
    print("="*70)
    
    # 1️⃣ Khởi tạo agents
    print("\n1️⃣ Initializing agents...")
    content_agent = ContentAgent()
    rec_agent = RecommendationAgent()
    print("   ✅ Content Agent ready")
    print("   ✅ Recommendation Agent ready")
    
    # 2️⃣ Simulate: Content Agent nhận yêu cầu tìm tài liệu
    print("\n2️⃣ Content Agent: Finding content for 'calculus'...")
    content_event = {
        "event_type": "find_content_for_skill",
        "payload": {
            "skill_id": "calculus",
            "student_id": 1,
            "bloom_level": "understand",
        },
        "correlation_id": "test-001",
    }
    
    await content_agent.perceive(content_event)
    intentions = await content_agent.reason()
    messages = await content_agent.act(intentions)
    
    print(f"   ✅ Found {len(messages)} message(s)")
    content_items = []
    for msg in messages:
        print(f"      Intent: {msg.intent}")
        print(f"      Items: {msg.content['total']}")
        content_items = msg.content["content_items"]
        
        # 3️⃣ Feed content items vào Rec Agent
        print(f"\n3️⃣ Recommendation Agent: Receiving content...")
        rec_event = {
            "event_type": "content_found",
            "payload": {
                "skill_id": "calculus",
                "content_items": content_items,
            },
            "correlation_id": "test-001",
        }
        await rec_agent.perceive(rec_event)
        print(f"   ✅ Cached {len(content_items)} items")
    
    # 4️⃣ Rec Agent tạo gợi ý
    print(f"\n4️⃣ Recommendation Agent: Generating recommendations...")
    rec_event = {
        "event_type": "generate_recommendations",
        "payload": {
            "student_id": 1,
            "skill_mastery": {"calculus": 0.3, "algebra": 0.5},
            "at_risk_skills": ["calculus"],
        },
        "correlation_id": "test-001",
    }
    
    await rec_agent.perceive(rec_event)
    intentions = await rec_agent.reason()
    messages = await rec_agent.act(intentions)
    
    print(f"   ✅ Generated {len(messages)} message(s)")
    for msg in messages:
        print(f"      Intent: {msg.intent}")
        print(f"      Recommendations: {msg.content['total']}")
        for rec in msg.content["recommendations"]:
            print(f"        • {rec['title']} ({rec['item_type']}) - {rec['reason']}")
    
    print("\n" + "="*70)
    print("✨ TEST COMPLETED SUCCESSFULLY!")
    print("="*70 + "\n")


if __name__ == "__main__":
    asyncio.run(test_agents_together())
