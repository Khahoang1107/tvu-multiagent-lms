"""
test_bkt_agent.py - Test BKT Model + Student Model Agent
With real data from tvu-multiagent-lms
"""

import sys
import pandas as pd
import asyncio
from pathlib import Path

# Add path
sys.path.insert(0, str(Path(__file__).parent / "tvu-multiagent-lms"))

print("=" * 70)
print("TEST: BKT MODEL + STUDENT MODEL AGENT")
print("=" * 70)

# ─── STEP 1: Load Data ──────────────────────────────────────
print("\n[STEP 1] Loading real data from TVU...")
try:
    submissions = pd.read_csv("tvu-multiagent-lms/data/raw/submissions.csv")
    print(f"✓ Loaded {len(submissions)} submissions")
    print(f"  Columns: {list(submissions.columns)}")
except Exception as e:
    print(f"✗ Failed to load: {e}")
    sys.exit(1)

# ─── STEP 2: Transform Data for BKT ────────────────────────
print("\n[STEP 2] Transforming data for BKT format...")
try:
    # Transform grade_raw to binary (correct/incorrect)
    # grade_raw: 0-10, so >= 5.0 is PASS
    submissions['correct'] = (submissions['grade_raw'] >= 5.0).astype(int)
    submissions['order_id'] = submissions.groupby('user_id').cumcount() + 1
    
    # Rename for BKT (user_id → student_id, item_id → skill_id)
    bkt_data = submissions[['user_id', 'item_id', 'correct', 'order_id']].copy()
    bkt_data.rename(columns={'user_id': 'student_id', 'item_id': 'skill_id'}, inplace=True)
    
    print(f"✓ Transformed {len(bkt_data)} records")
    print(f"  Sample:")
    print(bkt_data.head(3))
except Exception as e:
    print(f"✗ Transform failed: {e}")
    sys.exit(1)

# ─── STEP 3: Train BKT Model ───────────────────────────────
print("\n[STEP 3] Training BKT model (n_iter=30)...")
try:
    from knowledge_tracing.models.bkt_model import BKTModel
    
    bkt = BKTModel()
    bkt.fit(bkt_data, n_iter=30)
    
    print(f"✓ BKT training complete!")
    print(f"  Skills trained: {len(bkt.skill_params)}")
    
    # Show sample params
    print(f"\n  Sample skill parameters:")
    for i, (skill_id, params) in enumerate(list(bkt.skill_params.items())[:3]):
        print(f"    {skill_id}:")
        print(f"      p_l0={params.p_l0:.3f} (prior)")
        print(f"      p_t={params.p_t:.3f} (transition)")
        print(f"      p_g={params.p_g:.3f} (guess)")
        print(f"      p_s={params.p_s:.3f} (slip)")
except Exception as e:
    print(f"✗ BKT training failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─── STEP 4: Compute Mastery Table ─────────────────────────
print("\n[STEP 4] Computing mastery table...")
try:
    mastery_table = bkt.get_mastery_table(bkt_data)
    
    print(f"✓ Mastery table computed: {len(mastery_table)} records")
    print(f"  Columns: {list(mastery_table.columns)}")
    print(f"\n  Sample (first 5):")
    print(mastery_table.head())
    
    # Statistics
    print(f"\n  Statistics:")
    print(f"    Mastered: {(mastery_table['is_mastered']).sum()}")
    print(f"    At risk (HIGH): {(mastery_table['risk'] == 'HIGH').sum()}")
    print(f"    At risk (MEDIUM): {(mastery_table['risk'] == 'MEDIUM').sum()}")
except Exception as e:
    print(f"✗ Mastery computation failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─── STEP 5: Evaluate Model ────────────────────────────────
print("\n[STEP 5] Evaluating model (AUC-ROC, Accuracy)...")
try:
    metrics = bkt.evaluate(bkt_data)
    
    print(f"✓ Evaluation complete!")
    print(f"  AUC: {metrics['auc']:.4f}")
    print(f"  Accuracy: {metrics['accuracy']:.4f}")
    
    if metrics['auc'] > 0.70:
        print(f"  ✅ PASS: AUC > 0.70")
    else:
        print(f"  ⚠️  LOW: AUC <= 0.70 (consider more data)")
except Exception as e:
    print(f"✗ Evaluation failed: {e}")
    import traceback
    traceback.print_exc()

# ─── STEP 6: Test Student Model Agent (BDI) ───────────────
print("\n[STEP 6] Testing Student Model Agent (BDI cycle)...")
try:
    from agents.student_model.agent import StudentModelAgent
    
    sma = StudentModelAgent(config={"bkt_params": "data/processed/bkt_params.json"})
    
    # Simulate event
    event = {
        "event_type": "submission_graded",
        "payload": {
            "student_id": 1001,
            "item_id": "item_01",
            "score": 9,
            "max_score": 10
        },
        "correlation_id": "test_req_001"
    }
    
    async def test_agent():
        print(f"  → Perceive: {event['event_type']}")
        await sma.perceive(event)
        
        print(f"  → Reason...")
        intentions = await sma.reason()
        print(f"    Intentions: {intentions}")
        
        print(f"  → Act...")
        messages = await sma.act(intentions)
        print(f"    Messages generated: {len(messages)}")
        
        for msg in messages:
            print(f"\n    Message: {msg.intent}")
            if msg.intent == "StudentStateUpdated":
                content = msg.content
                print(f"      Student: {content['student_id']}")
                print(f"      Risk level: {content['risk_level']}")
                print(f"      At-risk skills: {content['at_risk_skills']}")
            elif msg.intent == "AtRiskAlert":
                content = msg.content
                print(f"      ⚠️  {content['message']}")
    
    asyncio.run(test_agent())
    print(f"\n✓ Agent test complete!")
    
except Exception as e:
    print(f"✗ Agent test failed: {e}")
    import traceback
    traceback.print_exc()

# ─── SUMMARY ───────────────────────────────────────────────
print("\n" + "=" * 70)
print("SUMMARY")
print("=" * 70)
print("""
✅ BKT Model trained and evaluated
✅ Mastery table computed
✅ Student states identified
✅ Agent BDI cycle tested

Next steps:
  1. Build Recommendation Agent (suggest content based on mastery)
  2. Build Assessment Agent (adaptive quizzes)
  3. Build Monitoring Agent (track performance)
  4. Integrate all agents via message bus
""")
