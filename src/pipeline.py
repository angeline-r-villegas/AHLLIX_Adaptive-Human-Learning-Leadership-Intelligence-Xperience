"""Shared data and model helpers for AHLLIX (Adaptive Human Leadership & Learning Intelligence Exchange)."""

from pathlib import Path

import joblib
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = (
    ROOT / "data" / "raw" / "synthetic_manager_mortgage_inputs_v3.xlsx"
)
CALIBRATION_PATH = DATASET_PATH
COMMITMENTS_PATH = DATASET_PATH
MODEL_PATH = ROOT / "models" / "manager_calibration_baseline.joblib"
METADATA_PATH = ROOT / "models" / "manager_calibration_baseline.json"

PILLAR_FEATURES = [
    "Target_Score",
    "Self_Score",
]
MODEL_FEATURES = [
    "Target_Score",
    "Self_Score",
    "Section",
    "Competency",
    "Track",
    "Department",
]


def load_employees() -> pd.DataFrame:
    return pd.read_excel(DATASET_PATH, sheet_name="Manager_Calibration")


def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model artifact not found: {MODEL_PATH.name}. Run notebook 02."
        )
    return joblib.load(MODEL_PATH)