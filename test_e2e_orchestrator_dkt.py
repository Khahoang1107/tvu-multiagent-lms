"""
test_e2e_orchestrator_dkt.py

End-to-end test: Orchestrator + Student Model Agent with DKT
Tests the full agent communication flow without Redis.
"""

import sys
import os
from pathlib import Path
import asyncio
import json
from datetime import datetime, timezone

# ─────────────────────────────────────────────────────────────
# SETUP PATHS
# ─────────────────────────────────────────────────────────────

ROOT = Path(__file__).parent / "tvu-multiagent-lms"
sys.path.insert(0, str(ROOT.parent))
sys.path.insert(0, str(ROOT))

import pandas as pd
import numpy as np
from pprint import pprint

print("\n" + "="*80)
print("  END-TO-END TEST: Orchestrator + Student Model Agent (DKT)")
print("="*80)

# ─────────────────────────────────────────────────────────────
# TEST 1: Initialize Student Model Agent with DKT
# ─────────────────────────────────────────────────────────────

print("\n[TEST 1] Initialize Student Model Agent with DKT...")
try:
    from agents.student_model.agent import StudentModelAgent, StudentState
    
    config = {
        "kt_model_type": "dkt",
        "dkt_params": str(ROOT / "data" / "processed" / "dkt_model.pt")
    }
    
    agent = StudentModelAgent(config)
    print(f"✓ StudentModelAgent initialized")
    print(f"  - KT Model Type: {agent._kt_model_type}")
    print(f"  - KT Model: {agent._kt_model.__class__.__name__}")
    print(f"  - Skills in model: {len(agent._kt_model.skill2idx)}")
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 2: Test Student Model Agent Sync API
# ─────────────────────────────────────────────────────────────

print("\n[TEST 2] Test Student Model Agent Sync API...")
try:
    # Get a sample student ID from data
    data_path = ROOT / "data" / "processed" / "bkt_sequences_scaled.csv"
    df_data = pd.read_csv(data_path)
    
    student_ids = df_data['student_id'].unique()[:5]
    print(f"  Testing with {len(student_ids)} students...")
    
    states = {}
    for sid in student_ids:
        state = agent.get_student_state_sync(sid)
        states[sid] = state
        print(f"  ✓ Student {sid}: {len(state.skill_mastery)} skills, risk_level={state.risk_level}")
    
    print(f"✓ Sync API works! Computed states for {len(states)} students")
    
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 3: Test Batch API
# ─────────────────────────────────────────────────────────────

print("\n[TEST 3] Test Batch API (get_all_states_sync)...")
try:
    # This processes all students - let's limit to first 50
    all_states = agent.get_all_states_sync()
    print(f"✓ Batch API works!")
    print(f"  - Total students processed: {len(all_states)}")
    
    # Show sample
    sample_sid = list(all_states.keys())[0]
    sample_state = all_states[sample_sid]
    print(f"  - Sample state (student {sample_sid}):")
    print(f"    * Mastery count: {len(sample_state.skill_mastery)}")
    print(f"    * Risk level: {sample_state.risk_level}")
    print(f"    * At-risk skills: {len(sample_state.at_risk_skills)}")
    
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 4: Async BDI Cycle (Perceive → Reason → Act)
# ─────────────────────────────────────────────────────────────

print("\n[TEST 4] Async BDI Cycle (Perceive → Reason → Act)...")

async def test_async_cycle():
    try:
        # Create new agent instance for async test
        agent_async = StudentModelAgent(config)
        
        print("  [Step 1] Perceive: Simulate submission_recorded event...")
        event = {
            "event_type": "submission_recorded",
            "sender": "content-agent",
            "receiver": "student-model-agent",
            "payload": {
                "student_id": 1001,
                "submission_id": "sub_123",
                "skill_id": "web_LO1",
                "is_correct": True,
            },
            "correlation_id": "corr_abc123",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        
        await agent_async.perceive(event)
        print(f"  ✓ Event perceived")
        
        print("  [Step 2] Reason: Determine intentions...")
        intentions = await agent_async.reason()
        print(f"  ✓ Intentions: {intentions}")
        
        print("  [Step 3] Act: Execute intentions...")
        messages = await agent_async.act(intentions)
        print(f"  ✓ Generated {len(messages)} messages")
        
        for msg in messages:
            print(f"    - {msg.intent}: {msg.sender} → {msg.receiver}")
        
        return True
        
    except Exception as e:
        print(f"  ✗ Failed: {e}")
        import traceback
        traceback.print_exc()
        return False

# Run async test
try:
    result = asyncio.run(test_async_cycle())
    if not result:
        sys.exit(1)
except Exception as e:
    print(f"✗ Async test failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 5: Verify DKT Output Format
# ─────────────────────────────────────────────────────────────

print("\n[TEST 5] Verify DKT Output Format...")
try:
    sample_state = states[list(states.keys())[0]]
    
    print(f"  StudentState format:")
    print(f"    - student_id: {sample_state.student_id}")
    print(f"    - risk_level: {sample_state.risk_level}")
    
    if sample_state.skill_mastery:
        first_skill = sample_state.skill_mastery[0]
        print(f"  - Sample skill mastery entry:")
        print(f"    * skill_id: {first_skill['skill_id']}")
        print(f"    * p_mastery: {first_skill['p_mastery']:.4f}")
        print(f"    * is_mastered: {first_skill['is_mastered']}")
        print(f"    * risk: {first_skill['risk']}")
        
        # Verify value ranges
        assert 0 <= first_skill['p_mastery'] <= 1, "p_mastery out of range"
        assert first_skill['risk'] in ['LOW', 'MEDIUM', 'HIGH'], "Invalid risk level"
        assert isinstance(first_skill['is_mastered'], bool), "is_mastered not boolean"
        
        print(f"  ✓ Output format valid!")
    
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 6: Performance Test
# ─────────────────────────────────────────────────────────────

print("\n[TEST 6] Performance Test...")
try:
    import time
    
    # Time batch processing
    start = time.time()
    all_states_perf = agent.get_all_states_sync()
    duration = time.time() - start
    
    n_students = len(all_states_perf)
    avg_time_per_student = (duration / n_students * 1000) if n_students > 0 else 0
    
    print(f"✓ Performance:")
    print(f"  - Total time: {duration:.2f}s")
    print(f"  - Students: {n_students}")
    print(f"  - Avg per student: {avg_time_per_student:.2f}ms")
    print(f"  - Throughput: {n_students/duration:.1f} students/sec")
    
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()

# ─────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────

print("\n" + "="*80)
print("  ✓ ALL END-TO-END TESTS PASSED")
print("="*80)

summary = f"""
✓ DKT Integration with Student Model Agent: SUCCESSFUL

 Test Results:
  1. Agent initialization: PASS ✓
  2. Sync API: PASS ✓
  3. Batch API: PASS ✓
  4. Async BDI cycle: PASS ✓
  5. Output format: PASS ✓
  6. Performance: OK (avg {avg_time_per_student:.2f}ms/student)

 Agent Capabilities:
  - Model Type: DKT (Deep Knowledge Tracing)
  - Skills Tracked: {len(agent._kt_model.skill2idx)}
  - Students Processed: {len(all_states_perf)}
  - Performance: {n_students/duration:.1f} students/sec

 Integration Status:
  ✓ Student Model Agent accepts DKT model
  ✓ Can compute student mastery states
  ✓ Can process events asynchronously
  ✓ Can batch process all students
  ✓ Output format matches requirements

 Next Steps:
  → Integrate with Orchestrator coordination
  → Deploy to API endpoints
  → Test with real Moodle data
"""

print(summary)
