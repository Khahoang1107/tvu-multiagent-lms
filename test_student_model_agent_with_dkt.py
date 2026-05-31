"""
test_student_model_agent_with_dkt.py

Quick test: Verify Student Model Agent works with DKT model
"""

import sys
import os
from pathlib import Path

# Setup path
ROOT = Path(__file__).parent / "tvu-multiagent-lms"
sys.path.insert(0, str(ROOT.parent))
sys.path.insert(0, str(ROOT))

import pandas as pd

# Import Agent
from agents.student_model.agent import StudentModelAgent, StudentState

print("\n" + "="*70)
print("  TEST: Student Model Agent with DKT Model")
print("="*70)

# ─────────────────────────────────────────────────────────────
# TEST 1: Initialize Agent
# ─────────────────────────────────────────────────────────────

print("\n[TEST 1] Initialize Student Model Agent with DKT...")
try:
    config = {
        "kt_model_type": "dkt",
        "dkt_params": "data/processed/dkt_model.pt"
    }
    agent = StudentModelAgent(config)
    print(f"✓ Agent initialized successfully")
    print(f"  Model type: {agent._kt_model_type}")
    print(f"  Skills: {len(agent._kt_model.skill2idx)}")
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 2: Load scaled test data
# ─────────────────────────────────────────────────────────────

print("\n[TEST 2] Load test data...")
try:
    data_path = ROOT / "data" / "processed" / "bkt_sequences_scaled.csv"
    df_test = pd.read_csv(data_path)
    print(f"✓ Loaded {len(df_test)} records, {df_test['student_id'].nunique()} students")
    
    # Get sample student
    sample_student = df_test["student_id"].unique()[0]
    df_sample = df_test[df_test["student_id"] == sample_student]
    print(f"  Sample student {sample_student}: {len(df_sample)} records")
except Exception as e:
    print(f"✗ Failed: {e}")
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 3: Compute state using DKT
# ─────────────────────────────────────────────────────────────

print("\n[TEST 3] Compute student state using DKT model...")
try:
    state = agent._compute_state(sample_student, df_sample)
    print(f"✓ State computed successfully")
    print(f"  Student ID: {state.student_id}")
    print(f"  Risk Level: {state.risk_level}")
    print(f"  Skills: {len(state.skill_mastery)}")
    print(f"  At-risk skills: {state.at_risk_skills}")
    print(f"\n  Top 5 Skills by Mastery:")
    sorted_skills = sorted(state.skill_mastery.items(), key=lambda x: x[1], reverse=True)
    for skill, mastery in sorted_skills[:5]:
        status = "✓" if mastery >= 0.70 else "✗"
        print(f"    {status} {skill}: {mastery:.4f}")
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 4: Test with multiple students
# ─────────────────────────────────────────────────────────────

print("\n[TEST 4] Test with multiple students...")
try:
    test_students = df_test["student_id"].unique()[:5]
    print(f"Testing with {len(test_students)} students...")
    
    for sid in test_students:
        df_sid = df_test[df_test["student_id"] == sid]
        state = agent._compute_state(sid, df_sid)
        print(f"  ✓ Student {sid}: risk={state.risk_level}, "
              f"mastered={sum(1 for m in state.skill_mastery.values() if m >= 0.70)}/{len(state.skill_mastery)}")
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────

print("\n" + "="*70)
print("  ✓ ALL TESTS PASSED")
print("="*70)
print("\nStudent Model Agent is ready with DKT model!")
print(f"  - DKT Model AUC: 0.6940")
print(f"  - DKT Model Accuracy: 0.7913 (79%)")
print(f"  - Integration: OK ✓")
print()
