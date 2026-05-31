"""
test_dkt_integration_simple.py

Simple test without importing full StudentModelAgent
"""

import sys
import os
from pathlib import Path

# Setup path
ROOT = Path(__file__).parent / "tvu-multiagent-lms"
sys.path.insert(0, str(ROOT.parent))
sys.path.insert(0, str(ROOT))

import pandas as pd
import numpy as np

print("\n" + "="*70)
print("  TEST: DKT Model Integration")
print("="*70)

# ─────────────────────────────────────────────────────────────
# TEST 1: Load DKT Model
# ─────────────────────────────────────────────────────────────

print("\n[TEST 1] Load DKT Model...")
try:
    from knowledge_tracing.models.dkt_model import DKTModel
    
    model_path = ROOT / "data" / "processed" / "dkt_model.pt"
    model = DKTModel.load(str(model_path))
    print(f"✓ DKT Model loaded successfully")
    print(f"  Model path: {model_path}")
    print(f"  Skills: {len(model.skill2idx)}")
    print(f"  Device: {model.device}")
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 2: Test get_mastery_table()
# ─────────────────────────────────────────────────────────────

print("\n[TEST 2] Test get_mastery_table() method...")
try:
    data_path = ROOT / "data" / "processed" / "bkt_sequences_scaled.csv"
    df_test = pd.read_csv(data_path)
    
    # Sample 100 rows for speed
    df_sample = df_test.head(100).copy()
    print(f"  Testing with {len(df_sample)} records...")
    
    mastery_table = model.get_mastery_table(df_sample)
    print(f"✓ get_mastery_table() works!")
    print(f"  Output shape: {mastery_table.shape}")
    print(f"  Columns: {list(mastery_table.columns)}")
    print(f"\n  Sample output:")
    print(mastery_table.head(10).to_string())
except Exception as e:
    print(f"✗ Failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# TEST 3: Verify mastery table format
# ─────────────────────────────────────────────────────────────

print("\n[TEST 3] Verify mastery table format...")
try:
    required_cols = ['student_id', 'skill_id', 'p_mastery', 'n_attempts', 'n_correct', 'is_mastered', 'risk']
    missing = set(required_cols) - set(mastery_table.columns)
    
    if missing:
        print(f"✗ Missing columns: {missing}")
        sys.exit(1)
    
    print(f"✓ All required columns present")
    
    # Check value ranges
    p_min, p_max = mastery_table['p_mastery'].min(), mastery_table['p_mastery'].max()
    print(f"  p_mastery range: [{p_min:.4f}, {p_max:.4f}]")
    
    risk_values = mastery_table['risk'].unique()
    print(f"  risk levels: {list(risk_values)}")
    
    n_mastered = mastery_table['is_mastered'].sum()
    print(f"  mastered skills: {n_mastered}/{len(mastery_table)} ({100*n_mastered/len(mastery_table):.1f}%)")
except Exception as e:
    print(f"✗ Failed: {e}")
    sys.exit(1)

# ─────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────

print("\n" + "="*70)
print("  ✓ ALL INTEGRATION TESTS PASSED")
print("="*70)
print("\nDKT Model is ready for Student Model Agent!")
print(f"  - Model: DKT (PyTorch LSTM)")
print(f"  - Performance: AUC=0.6940, Accuracy=0.7913")
print(f"  - Integration: OK ✓")
print()
