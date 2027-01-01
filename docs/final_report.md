# AHLLIX Capstone Final Report

## 1. Executive summary

AHLLIX (Adaptive Human Leadership & Learning Intelligence Exchange) is a local, exploratory workforce-development prototype built around a synthetic 420-record, multi-industry cohort. Its employee and manager views present assessment and calibration inputs descriptively; the executive view reports aggregate notebook evaluation and audit results. The application does not make employee-level model predictions or employment decisions.

The two notebooks implement Steps 1–3 (data understanding, feature engineering, exploratory analysis, and fold-table generation) and Steps 4–5 (model comparison, explainability, and ethics/fairness auditing). The supplied evaluation results are cross-validated research evidence on synthetic data only.

## 2. Cohort and source data

The `v4-ml-cohort` contains 420 synthetic employee records: 70 pilot and 350 expansion records, across 12 managers, 4 departments, 5 industry segments, and 4 regional hubs. The source data is identified in the Step 1 notebook as Gemini-AI-generated synthetic data.

| Source | Rows | Grain |
| --- | ---: | --- |
| `cohort_audit_and_labels-v4.csv` | 420 | One row per employee; cohort labels and profile attributes |
| `raw_skills_gap_responses-v4.csv` | 8,400 | 20 skills per employee |
| `Manager_Calibration` workbook sheet | 5,460 | 13 competencies per employee |
| `Mortgage_AI_Readiness` workbook sheet | 5,040 | 12 responsibilities per employee |
| `Commitments_90D` workbook sheet | 420 | One row per employee |
| Grit and MBTI response CSVs | 3,360 each | 8 responses per employee |
| Love Languages and StrengthsFinder response CSVs | 2,520 each | 6 responses per employee |

The active source files are under `data/raw/`; the notebooks read matching copies under `notebooks/data/raw/`. The versioned data dictionary lists the active files and their columns. Files under `data/raw/archive/` are not part of the current v4 workflow.

## 3. Modeling approach

Step 3 creates a leakage-controlled core feature set (`X_core`, 44 features), a 57-feature sensitivity set, and a 15-feature Top-K ablation, with five stratified outer folds. Step 4 uses fold-isolated preprocessing and three-fold inner model selection. It evaluates classification for `Calibration_Risk_Label` and `High_Readiness_Label`, and regression for `Readiness_Composite_Score`.

The classification champions are selected from the `X_core` candidates using a composite ranking of PR-AUC, ROC-AUC, fold-threshold macro F1, and calibrated Brier score. Ridge is the selected regression candidate based on RMSE. The fitted fold artifacts are not deployment-ready models.

## 4. Notebook results

The cohort contains 28 positive calibration-risk labels (6.7%) and 11 high-readiness labels (2.6%), making classification results sensitive to a small number of examples.

| Target | Selected candidate | Out-of-fold results |
| --- | --- | --- |
| `Calibration_Risk_Label` | HistGBM | PR-AUC 0.0820; ROC-AUC 0.4813; macro F1 0.2194; calibrated Brier 0.0623 |
| `High_Readiness_Label` | RandomForest | PR-AUC 0.2622; ROC-AUC 0.8946; macro F1 0.6795; calibrated Brier 0.0215 |
| `Readiness_Composite_Score` | Ridge | RMSE 0.4146; MAE 0.3252; R² 0.6085 |

The calibration-risk classifier has weak discrimination: its out-of-fold ROC-AUC is near chance, its mean train-to-validation PR-AUC gap is 0.4698, and the Step 5 audit reports 318 false positives. These results do not support individual triage or operational use. The high-readiness outcome is also rare and has no external validation.

## 5. Ethics and fairness audit

Step 5 reports department and tenure-band group metrics and flags those groups for mitigation review. Its confusion matrix for the calibration-risk champion is TN 74, FP 318, FN 5, and TP 23. The source data does not contain protected demographic attributes, so this is not a demographic fairness assessment and cannot establish fair treatment across legally protected groups.

The notebook's mitigations include retaining fold-isolated evaluation, checking for leakage, reviewing subgroup calibration and error rates, excluding psychometric sensitivity features from automated scoring, and routing any future borderline cases to human review. No model output is served for individual employees.

## 6. Application and deployment

The Python API reads the active workbook and CSV files from `data/raw/`; the React/Vite frontend presents employee profiles, manager summaries, and aggregate evaluation/audit results. `GET /api/profile/{employee_id}` retrieves an individual source-data profile. `GET /api/model` serves the Step 4 manifest and Step 5 audit. `POST /api/predict` returns `410 Gone`.

The app can be run locally or through the Docker image. The API binds to `127.0.0.1`; the current prototype has no authentication or authorization and must not be exposed publicly as-is.

## 7. Limitations and responsible use

- All data is synthetic; there is no external or prospective validation.
- Rare positive labels make classification metrics and thresholds unstable.
- The calibration-risk result has weak discrimination and a large overfit gap.
- Department and tenure are organizational slices, not protected-class substitutes.
- Personality and survey responses are not validated diagnoses or measures of employee merit.
- Metrics, labels, and descriptive profiles must not be used for hiring, promotion, compensation, performance management, ranking, or access to development.

Any future operational proposal requires a separately approved purpose, representative and lawfully collected data, independent validation, protected-group impact assessment, strong access controls, monitoring, appeal paths, and meaningful human oversight.
