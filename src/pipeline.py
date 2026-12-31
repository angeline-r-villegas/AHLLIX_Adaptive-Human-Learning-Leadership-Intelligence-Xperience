"""Shared v4 dataset and evaluation-artifact paths for AHLLIX."""

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
RAW_DATA_PATH = ROOT / "data" / "raw"
DATASET_PATH = RAW_DATA_PATH / "synthetic_manager_mortgage_inputs_v4-v4.xlsx"
COHORT_PATH = RAW_DATA_PATH / "cohort_audit_and_labels-v4.csv"
MODEL_MANIFEST_PATH = (
    ROOT / "notebooks" / "data" / "models_v4" / "step4_run_manifest_v4.json"
)
AUDIT_REPORT_PATH = (
    ROOT / "notebooks" / "data" / "audit_v5" / "step5_ethics_audit_v4.json"
)


@lru_cache(maxsize=1)
def load_employees() -> pd.DataFrame:
    return pd.read_excel(DATASET_PATH, sheet_name="Commitments_90D")


def load_model_analytics() -> dict[str, Any]:
    paths = (MODEL_MANIFEST_PATH, AUDIT_REPORT_PATH)
    missing = [path.name for path in paths if not path.exists()]
    if missing:
        raise FileNotFoundError(
            "Notebook evaluation artifacts are missing: " + ", ".join(missing)
        )

    with MODEL_MANIFEST_PATH.open("r", encoding="utf-8") as file:
        manifest = json.load(file)
    with AUDIT_REPORT_PATH.open("r", encoding="utf-8") as file:
        audit = json.load(file)
    return {"manifest": manifest, "audit": audit}
