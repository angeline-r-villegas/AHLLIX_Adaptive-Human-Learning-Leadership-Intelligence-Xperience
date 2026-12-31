# Model Card: v4 Notebook Evaluation

## Intended use

Research and educational reporting on a synthetic 420-record cohort. The dashboard displays cohort-level out-of-fold evaluation results and audit findings. It is not an employee-scoring or employment-decision system.

## Model tasks and selected candidates

Step 4 compared classifiers for `Calibration_Risk_Label` and `High_Readiness_Label`, and regressors for `Readiness_Composite_Score`. The selected `X_core` candidates were:

| Target | Champion | OOF metric snapshot |
| --- | --- | --- |
| `Calibration_Risk_Label` | HistGBM | PR-AUC 0.0820, ROC-AUC 0.4813, calibrated Brier 0.0623 |
| `High_Readiness_Label` | RandomForest | PR-AUC 0.2622, ROC-AUC 0.8946, calibrated Brier 0.0215 |
| `Readiness_Composite_Score` | Ridge | RMSE 0.4146, MAE 0.3252, R² 0.6085 |

The classification champions were selected using a composite of PR-AUC, ROC-AUC, fold-threshold macro F1, and calibrated Brier score. The regression champion was selected by the notebook's RMSE-based comparison.

## Validation and limitations

- The notebook uses five outer folds and three-fold inner model selection on synthetic data.
- There are 28 positive calibration-risk labels and 11 high-readiness labels in 420 records; rare labels make results threshold-sensitive.
- The calibration-risk champion has weak out-of-fold discrimination and a mean train-to-validation PR-AUC gap of 0.4698. Its audited confusion counts include 318 false positives.
- The fairness audit flags department and tenure groups for mitigation. The source cohort does not provide protected demographic attributes, so this audit does not establish demographic fairness.
- The cohort is synthetic and has no external validation. Metrics are not evidence of real-world performance or causality.

## Features and artifacts

The notebook compares 44 core features with sensitivity and Top-K ablations. The primary `X_core` feature set excludes psychometric supporting-layer variables. `X_sensitivity` is a separate research ablation only; neither it nor any fold model is deployed for individual scoring.

The JSON run manifest and ethics audit are stored under `notebooks/data/models_v4/` and `notebooks/data/audit_v5/`. Saved fold models are cross-validation artifacts, not models fitted for deployment.

## Responsible-use controls

- The API does not serve individual model scores; `POST /api/predict` is retired.
- The interface identifies cohort labels as source data and distinguishes them from model predictions.
- Keep use descriptive and human-led. Do not rank employees or use these results for hiring, promotion, performance management, or access to development.
- Re-evaluate data quality, external validity, calibration, and group impacts before considering any operational use.
