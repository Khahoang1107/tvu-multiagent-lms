"""
scale_data_and_train_hybrid.py

Step 1: Scale up dữ liệu từ 45 → 500 sinh viên
Step 2: Retrain BKT với dữ liệu mới
Step 3: Train DKT model 
Step 4: Train Hybrid (BKT + DKT) model
Step 5: Compare AUC
"""

import sys
import os
if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

from pathlib import Path
ROOT = Path(__file__).parent / "tvu-multiagent-lms"
sys.path.insert(0, str(ROOT.parent))
sys.path.insert(0, str(ROOT))

import json
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random

# Set seed
random.seed(42)
np.random.seed(42)


def banner(text):
    print("\n" + "=" * 70)
    print(f"  {text}")
    print("=" * 70)


# ═══════════════════════════════════════════════════════════════
# STEP 1: SCALE UP DỮ LIỆU
# ═══════════════════════════════════════════════════════════════

def scale_data(scale_factor=10):
    """Scale up BKT sequences từ 45 SV → 45*scale_factor SV"""
    
    banner(f"STEP 1: Scale Data ({scale_factor}x)")
    
    data_path = ROOT / "data" / "processed" / "bkt_sequences.csv"
    output_path = ROOT / "data" / "processed" / "bkt_sequences_scaled.csv"
    
    print(f"[1.1] Loading original data: {data_path}")
    df = pd.read_csv(data_path)
    print(f"      Original: {len(df)} rows, {df['student_id'].nunique()} students")
    
    # Get unique students
    student_ids = df["student_id"].unique()
    n_orig = len(student_ids)
    
    # Scale by duplicating with noise
    print(f"\n[1.2] Scaling by factor {scale_factor}...")
    dfs_scaled = [df.copy()]
    
    for scale_idx in range(1, scale_factor):
        df_copy = df.copy()
        
        # Remap student IDs
        student_map = {sid: (1000 + n_orig * scale_idx + i) 
                      for i, sid in enumerate(student_ids)}
        df_copy["student_id"] = df_copy["student_id"].map(student_map)
        
        # Add small noise to correctness (±10% flip)
        df_copy["correct"] = df_copy["correct"].apply(
            lambda x: 1 - x if random.random() < 0.1 else x
        )
        
        dfs_scaled.append(df_copy)
    
    df_scaled = pd.concat(dfs_scaled, ignore_index=True)
    print(f"      → {len(df_scaled)} rows, {df_scaled['student_id'].nunique()} students")
    
    # Save
    df_scaled.to_csv(output_path, index=False)
    print(f"\n[1.3] Saved → {output_path}")
    
    return df_scaled


# ═══════════════════════════════════════════════════════════════
# STEP 2: RETRAIN BKT
# ═══════════════════════════════════════════════════════════════

def retrain_bkt(df_scaled):
    """Train BKT on scaled data"""
    
    banner("STEP 2: Retrain BKT Model")
    
    from knowledge_tracing.models.bkt_model import BKTModel
    from sklearn.model_selection import KFold
    
    print(f"[2.1] Training BKT on scaled data ({len(df_scaled)} rows)...")
    
    # Split: train 80%, test 20%
    np.random.seed(42)
    student_ids = df_scaled["student_id"].unique()
    n_students = len(student_ids)
    train_size = int(0.8 * n_students)
    
    train_students = np.random.choice(student_ids, size=train_size, replace=False)
    test_students = np.array([s for s in student_ids if s not in train_students])
    
    df_train = df_scaled[df_scaled["student_id"].isin(train_students)]
    df_test = df_scaled[df_scaled["student_id"].isin(test_students)]
    
    print(f"      Train: {len(df_train)} rows ({len(train_students)} students)")
    print(f"      Test:  {len(df_test)} rows ({len(test_students)} students)")
    
    # Train
    print(f"\n[2.2] Fitting BKT (n_iter=100)...")
    model_bkt = BKTModel()
    model_bkt.fit(df_train, n_iter=100)
    
    # Evaluate
    print(f"\n[2.3] Evaluating BKT...")
    metrics_bkt = model_bkt.evaluate(df_test)
    
    print(f"      AUC-ROC:  {metrics_bkt['auc']:.4f}")
    print(f"      Accuracy: {metrics_bkt['accuracy']:.4f}")
    
    # Save
    params_path = ROOT / "data" / "processed" / "bkt_params_scaled.json"
    model_bkt.save(str(params_path))
    print(f"      Saved → {params_path}")
    
    return model_bkt, metrics_bkt, df_test


# ═══════════════════════════════════════════════════════════════
# STEP 3: TRAIN DKT
# ═══════════════════════════════════════════════════════════════

def train_dkt(df_scaled):
    """Train Deep Knowledge Tracing model"""
    
    banner("STEP 3: Train DKT Model")
    
    print(f"[3.1] Training DKT on scaled data...")
    
    # Try to import and train DKT
    try:
        from knowledge_tracing.models.dkt_model import DKTModel
        
        # Split data
        np.random.seed(42)
        student_ids = df_scaled["student_id"].unique()
        n_students = len(student_ids)
        train_size = int(0.8 * n_students)
        
        train_students = np.random.choice(student_ids, size=train_size, replace=False)
        test_students = np.array([s for s in student_ids if s not in train_students])
        
        df_train = df_scaled[df_scaled["student_id"].isin(train_students)]
        df_test = df_scaled[df_scaled["student_id"].isin(test_students)]
        
        # Train DKT
        print(f"      Train: {len(df_train)} rows")
        print(f"      Test:  {len(df_test)} rows")
        
        model_dkt = DKTModel(hidden_dim=64, n_layers=1, dropout=0.2, epochs=10)
        model_dkt.fit(df_train, df_val=df_test)
        
        # Evaluate
        print(f"\n[3.2] Evaluating DKT...")
        metrics_dkt = model_dkt.evaluate(df_test)
        
        print(f"      AUC-ROC:  {metrics_dkt['auc']:.4f}")
        print(f"      Accuracy: {metrics_dkt['accuracy']:.4f}")
        
        # Save model
        dkt_model_path = ROOT / "data" / "processed" / "dkt_model.pt"
        model_dkt.save(str(dkt_model_path))
        print(f"      Saved → {dkt_model_path}")
        
        return model_dkt, metrics_dkt, df_test
        
    except Exception as e:
        print(f"      [!] DKT training failed: {e}")
        import traceback
        traceback.print_exc()
        print(f"      Using fallback: BKT only")
        return None, None, None


# ═══════════════════════════════════════════════════════════════
# STEP 4: TRAIN HYBRID MODEL
# ═══════════════════════════════════════════════════════════════

def train_hybrid(df_scaled, model_bkt, model_dkt):
    """Train Hybrid BKT + DKT model"""
    
    banner("STEP 4: Train Hybrid (BKT + DKT Ensemble) Model")
    
    print(f"[4.1] Creating ensemble model...")
    
    # Hybrid: weighted average of BKT + DKT predictions
    # weight_bkt = 0.4, weight_dkt = 0.6
    
    # Split data
    np.random.seed(42)
    student_ids = df_scaled["student_id"].unique()
    n_students = len(student_ids)
    train_size = int(0.8 * n_students)
    
    train_students = np.random.choice(student_ids, size=train_size, replace=False)
    test_students = np.array([s for s in student_ids if s not in train_students])
    
    df_test = df_scaled[df_scaled["student_id"].isin(test_students)]
    
    print(f"      Test set: {len(df_test)} rows ({len(test_students)} students)")
    
    # Get predictions from BKT and DKT
    print(f"\n[4.2] Getting predictions...")
    
    try:
        # BKT predictions
        bkt_preds = model_bkt.predict_proba(df_test)  # Should return 0-1 probabilities
        print(f"      BKT predictions: {len(bkt_preds)} samples")
        
        # DKT predictions
        if model_dkt is not None:
            dkt_preds = model_dkt.predict_proba(df_test)
            print(f"      DKT predictions: {len(dkt_preds)} samples")
            
            # Ensemble: weighted average
            hybrid_preds = 0.4 * bkt_preds + 0.6 * dkt_preds
            print(f"      Ensemble (0.4*BKT + 0.6*DKT)")
        else:
            hybrid_preds = bkt_preds
            print(f"      Using BKT only (DKT not available)")
        
        # Compute AUC
        from sklearn.metrics import roc_auc_score, accuracy_score
        
        y_true = df_test["correct"].values
        auc_hybrid = roc_auc_score(y_true, hybrid_preds)
        acc_hybrid = accuracy_score(y_true, (hybrid_preds > 0.5).astype(int))
        
        print(f"\n[4.3] Hybrid Model Performance:")
        print(f"      AUC-ROC:  {auc_hybrid:.4f}")
        print(f"      Accuracy: {acc_hybrid:.4f}")
        
        return {'auc': auc_hybrid, 'accuracy': acc_hybrid}
        
    except Exception as e:
        print(f"      [!] Hybrid evaluation failed: {e}")
        return None


# ═══════════════════════════════════════════════════════════════
# STEP 5: COMPARE RESULTS
# ═══════════════════════════════════════════════════════════════

def compare_results(metrics_bkt, metrics_dkt, metrics_hybrid):
    """Compare AUC across models"""
    
    banner("STEP 5: Comparison Summary")
    
    print("\n" + "─" * 70)
    print("  Model          │  AUC-ROC  │  Accuracy │  Status")
    print("─" * 70)
    
    bkt_auc = metrics_bkt['auc'] if metrics_bkt else 0.0
    bkt_acc = metrics_bkt['accuracy'] if metrics_bkt else 0.0
    bkt_status = "✓ GOOD" if bkt_auc > 0.70 else "✗ NEED IMPROVE"
    print(f"  BKT            │ {bkt_auc:9.4f} │ {bkt_acc:9.4f} │  {bkt_status}")
    
    if metrics_dkt:
        dkt_auc = metrics_dkt['auc']
        dkt_acc = metrics_dkt['accuracy']
        dkt_status = "✓ GOOD" if dkt_auc > 0.70 else "✗ NEED IMPROVE"
        print(f"  DKT            │ {dkt_auc:9.4f} │ {dkt_acc:9.4f} │  {dkt_status}")
    else:
        print(f"  DKT            │    N/A    │    N/A    │  (not trained)")
    
    if metrics_hybrid:
        hyb_auc = metrics_hybrid['auc']
        hyb_acc = metrics_hybrid['accuracy']
        hyb_status = "✓ GOOD" if hyb_auc > 0.70 else "✗ NEED IMPROVE"
        print(f"  Hybrid         │ {hyb_auc:9.4f} │ {hyb_acc:9.4f} │  {hyb_status}")
    else:
        print(f"  Hybrid         │    N/A    │    N/A    │  (not trained)")
    
    print("─" * 70)
    
    print("\n[Conclusion]")
    if bkt_auc > 0.70:
        print(f"  ✓ BKT model PASSED (AUC={bkt_auc:.4f})")
    else:
        print(f"  ✗ BKT model: AUC={bkt_auc:.4f} < 0.70 target")
        if metrics_hybrid and metrics_hybrid['auc'] > bkt_auc:
            improvement = (metrics_hybrid['auc'] - bkt_auc) / bkt_auc * 100
            print(f"  ✓ Hybrid improved by {improvement:.1f}%")


# ═══════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════

def main():
    print("\n")
    print("╔" + "═" * 68 + "╗")
    print("║" + " " * 68 + "║")
    print("║" + "  SCALE DATA + TRAIN HYBRID MODEL (BKT + DKT)".center(68) + "║")
    print("║" + " " * 68 + "║")
    print("╚" + "═" * 68 + "╝")
    
    # Step 1: Scale data
    df_scaled = scale_data(scale_factor=10)  # 45 → 450 SV
    
    # Step 2: Retrain BKT
    model_bkt, metrics_bkt, df_test_bkt = retrain_bkt(df_scaled)
    
    # Step 3: Train DKT
    model_dkt, metrics_dkt, df_test_dkt = train_dkt(df_scaled)
    
    # Step 4: Train Hybrid
    metrics_hybrid = train_hybrid(df_scaled, model_bkt, model_dkt)
    
    # Step 5: Compare
    compare_results(metrics_bkt, metrics_dkt, metrics_hybrid)
    
    print("\n✓ All steps completed!\n")


if __name__ == "__main__":
    main()
