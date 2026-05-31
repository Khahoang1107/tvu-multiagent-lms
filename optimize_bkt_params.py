"""
optimize_bkt_params.py - Tối ưu hóa tham số BKT để đạt AUC > 0.70
Sử dụng Grid Search + 5-fold Cross-Validation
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
from sklearn.model_selection import KFold

from knowledge_tracing.models.bkt_model import BKTModel


# ── Config ────────────────────────────────────────────────────
DATA_PATH    = ROOT / "data" / "processed" / "bkt_sequences.csv"
PARAMS_PATH  = ROOT / "data" / "processed" / "bkt_params.json"
BEST_PARAMS_PATH = ROOT / "data" / "processed" / "bkt_params_optimized.json"


def load_data():
    """Load training data"""
    df = pd.read_csv(DATA_PATH)
    print(f"[DATA] {len(df)} records, {df['student_id'].nunique()} students, {df['skill_id'].nunique()} skills")
    return df


def cv_score(df, n_folds=5, n_iter=50):
    """
    Compute 5-fold CV AUC score.
    Train BKT with n_iter iterations.
    """
    kf = KFold(n_splits=n_folds, shuffle=True, random_state=42)
    student_ids = df["student_id"].unique()
    
    fold_aucs = []
    for fold, (tr_idx, te_idx) in enumerate(kf.split(student_ids)):
        df_train = df[df["student_id"].isin(student_ids[tr_idx])]
        df_test  = df[df["student_id"].isin(student_ids[te_idx])]
        
        model = BKTModel()
        model.fit(df_train, n_iter=n_iter)
        metrics = model.evaluate(df_test)
        fold_aucs.append(metrics["auc"])
    
    cv_auc = np.mean(fold_aucs)
    cv_std = np.std(fold_aucs)
    
    return cv_auc, cv_std


def grid_search_optimize(df):
    """
    Grid Search: thử n_iter từ 30 đến 100
    Tìm n_iter optimal để maximize AUC
    """
    
    print("\n" + "="*60)
    print("  GRID SEARCH OPTIMIZATION")
    print("  Trying different n_iter values with 5-fold CV")
    print("="*60)
    
    # Grid space: test n_iter
    n_iter_values = [30, 40, 50, 60, 70, 80, 100]
    
    best_auc = 0
    best_n_iter = None
    results = []
    
    for n_iter in n_iter_values:
        print(f"\n[Testing] n_iter={n_iter} with 5-fold CV...", end=" ", flush=True)
        
        try:
            cv_auc, cv_std = cv_score(df, n_folds=5, n_iter=n_iter)
            
            results.append({
                'n_iter': n_iter,
                'cv_auc': cv_auc,
                'cv_std': cv_std
            })
            
            status = "✓" if cv_auc > 0.70 else "✗"
            print(f"{status} AUC={cv_auc:.4f}±{cv_std:.3f}")
            
            if cv_auc > best_auc:
                best_auc = cv_auc
                best_n_iter = n_iter
                
        except Exception as e:
            print(f"ERROR: {e}")
    
    # Results
    results_df = pd.DataFrame(results).sort_values('cv_auc', ascending=False)
    print("\n" + "="*60)
    print("  RESULTS (sorted by AUC)")
    print("="*60)
    print(results_df.to_string(index=False))
    
    return best_n_iter, best_auc


def retrain_with_best_params(df, best_n_iter):
    """Retrain BKT on full data with best n_iter"""
    print("\n" + "="*60)
    print(f"  RETRAINING WITH BEST n_iter={best_n_iter}")
    print("="*60)
    
    model = BKTModel()
    model.fit(df, n_iter=best_n_iter)
    model.save(str(BEST_PARAMS_PATH))
    
    # Evaluate on full data
    metrics = model.evaluate(df)
    print(f"\n[FINAL] Full data AUC: {metrics['auc']:.4f}")
    print(f"[FINAL] Accuracy: {metrics['accuracy']:.4f}")
    print(f"[SAVED] -> {BEST_PARAMS_PATH}")
    
    return model


def main():
    print("="*60)
    print("  BKT PARAMETER OPTIMIZATION")
    print("  (Finding optimal n_iter for EM algorithm)")
    print("="*60)
    
    # Load data
    df = load_data()
    
    # Grid Search
    best_n_iter, best_auc = grid_search_optimize(df)
    
    if best_n_iter is None:
        print("\n[!] Optimization failed")
        return
    
    print("\n" + "="*60)
    print(f"  BEST CONFIG: n_iter={best_n_iter} → AUC={best_auc:.4f}")
    print("="*60)
    
    # Retrain with best params
    if best_auc > 0.50:
        model = retrain_with_best_params(df, best_n_iter)
        print("\n✓ Optimization complete!")
    else:
        print("\n[!] Best AUC too low (<0.50), skipping retraining")


if __name__ == "__main__":
    main()
