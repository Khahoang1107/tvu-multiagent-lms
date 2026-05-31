"""
debug_bkt_em.py - Diagnose why BKT EM not learning parameters
"""

import sys
sys.path.insert(0, 'tvu-multiagent-lms')

import pandas as pd
import numpy as np
from knowledge_tracing.models.bkt_model import BKTModel, BKTParams

print("=" * 70)
print("DEBUG: BKT EM FITTING")
print("=" * 70)

# Load data
submissions = pd.read_csv('tvu-multiagent-lms/data/raw/submissions.csv')
submissions['correct'] = (submissions['grade_raw'] >= 5.0).astype(int)
submissions['order_id'] = submissions.groupby('user_id').cumcount() + 1

bkt_data = submissions[['user_id', 'item_id', 'correct', 'order_id']].copy()
bkt_data.rename(columns={'user_id': 'student_id', 'item_id': 'skill_id'}, inplace=True)

print(f"\n[DIAGNOSIS 1] Data Overview:")
print(f"  Total records: {len(bkt_data)}")
print(f"  Skills: {bkt_data['skill_id'].nunique()}")
print(f"  Students: {bkt_data['student_id'].nunique()}")

# Check data per skill
print(f"\n[DIAGNOSIS 2] Records per skill:")
for skill_id, count in bkt_data['skill_id'].value_counts().head(10).items():
    correct_count = (bkt_data[bkt_data['skill_id'] == skill_id]['correct'] == 1).sum()
    print(f"  {skill_id:<25} {count:3d} records ({correct_count:3d} correct)")

# Test single skill manually
print(f"\n[DIAGNOSIS 3] Manual test - fit ONE skill:")
skill = 'web_asgn_cc1'
skill_df = bkt_data[bkt_data['skill_id'] == skill].copy()
print(f"  Skill: {skill}")
print(f"  Records: {len(skill_df)}")
print(f"  Students: {skill_df['student_id'].nunique()}")
print(f"  Correct: {skill_df['correct'].sum()} / {len(skill_df)}")
print(f"  Sequence sample: {skill_df['correct'].tolist()[:10]}")

# Initialize BKT and fit
bkt = BKTModel()
print(f"\n[DIAGNOSIS 4] DEFAULT params:")
print(f"  p_l0 (prior): {bkt.DEFAULT_PARAMS.p_l0}")
print(f"  p_t (learn):  {bkt.DEFAULT_PARAMS.p_t}")
print(f"  p_g (guess):  {bkt.DEFAULT_PARAMS.p_g}")
print(f"  p_s (slip):   {bkt.DEFAULT_PARAMS.p_s}")

# Fit full data
print(f"\n[DIAGNOSIS 5] Fitting all data (n_iter=50)...")
bkt.fit(bkt_data, n_iter=50)

# Check if params changed
print(f"\n[DIAGNOSIS 6] LEARNED params (sample):")
for i, (skill_id, params) in enumerate(list(bkt.skill_params.items())[:5]):
    print(f"  {skill_id:<25}")
    print(f"    p_l0={params.p_l0:.4f} p_t={params.p_t:.4f} p_g={params.p_g:.4f} p_s={params.p_s:.4f}")

# Check if all same
unique_l0 = set([round(p.p_l0, 4) for p in bkt.skill_params.values()])
unique_t  = set([round(p.p_t, 4) for p in bkt.skill_params.values()])
unique_g  = set([round(p.p_g, 4) for p in bkt.skill_params.values()])
unique_s  = set([round(p.p_s, 4) for p in bkt.skill_params.values()])

print(f"\n[DIAGNOSIS 7] Parameter variation:")
print(f"  Unique p_l0 values: {unique_l0}")
print(f"  Unique p_t values:  {unique_t}")
print(f"  Unique p_g values:  {unique_g}")
print(f"  Unique p_s values:  {unique_s}")

if len(unique_l0) == 1 and len(unique_t) == 1:
    print(f"\n  ❌ PROBLEM: All skills have IDENTICAL parameters!")
    print(f"     EM fitting is NOT learning!")
else:
    print(f"\n  ✅ OK: Parameters learned correctly")

# Test prediction
print(f"\n[DIAGNOSIS 8] Test prediction:")
state = bkt.predict_student(1001, 'web_asgn_cc1', [1, 0, 1, 1])
print(f"  Student 1001, web_asgn_cc1, responses=[1, 0, 1, 1]")
print(f"  P(mastery): {state.p_mastery}")
print(f"  History: {state.history}")

print("\n" + "=" * 70)
print("END DEBUG")
print("=" * 70)
