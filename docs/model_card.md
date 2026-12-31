# Model Card: Future-of-Work Composite Regressor

## Intended use

Educational local demonstration for comparing future-of-work assessment inputs and model behaviour. It is not approved for employment decisions.

## Model

- Task: regression
- Target: `Manager_Score`, 1–4
- Candidates: Ridge, Random Forest, Extra Trees, Gradient Boosting
- Selection: smallest holdout RMSE, ties by MAE
- Validation: employee-disjoint 75/25 train/holdout split and five-fold grouped cross-validation
- Random seed: 42
- Artifact: `models/manager_calibration_baseline.joblib`
- Metrics: `models/manager_calibration_baseline.json`

## Features

Target score, employee self-score, section, competency, track, and department.

The manager-minus-self delta is not an input because it is directly derived from the target and is excluded to prevent target leakage.

## Excluded fields

The target components are not used to infer blank ML target fields. Employee identity, readiness, role-fit, role transformation, attrition, promotion, and other downstream outcomes are excluded.

## Limitations

Synthetic data, small sample, no protected attributes, no external validation, possible assessment bias, and no evidence of real-world causality.

## Responsible-use controls

Descriptive UI, human review, no automated decisions, no ranking, local-only access, monitoring, versioned artifact, and rollback.
