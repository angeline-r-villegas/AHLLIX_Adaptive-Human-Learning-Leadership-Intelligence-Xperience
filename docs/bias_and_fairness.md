# Bias and Fairness Analysis

## Scope and data limitations

The Step 5 audit evaluates the synthetic `v4-ml-cohort` model results. The source does not include protected demographic attributes such as race, ethnicity, gender, age, disability, religion, or socioeconomic status. Therefore, this work cannot establish demographic parity, equal opportunity, equalized odds, or disparate impact across protected groups.

The notebook reports group metrics for department and tenure band. These are organizational slices, not substitutes for protected-group analysis. The cohort is synthetic and small, with only 28 calibration-risk positives and 11 high-readiness positives.

## Findings

The primary audit target is `Calibration_Risk_Label`, with HistGBM as the selected `X_core` candidate. The Step 5 artifact records:

- Confusion matrix: TN 74, FP 318, FN 5, TP 23.
- Mean train-to-validation PR-AUC gap: 0.4698.
- Reported department metrics: DPD 0.0606, DIR 0.9273, equalized-odds gap 0.2857.
- Reported tenure-band metrics: DPD 0.0872, DIR 0.8997, equalized-odds gap 0.1071.
- All four departments and all four tenure bands appear in the artifact's flagged-group list.

The audit's mitigation triggers include DPD above 0.10, equalized-odds gap above 0.10, or ECE above 0.12. The reported equalized-odds gaps exceed the trigger for department and tenure slices. These findings require review; they do not demonstrate demographic discrimination or fairness.

## Mitigation and use controls

1. Do not use the current model for employment decisions or employee-level triage.
2. Preserve the leakage checks, fold-isolated calibration, and subgroup error review when reproducing the analysis.
3. Keep psychometric sensitivity features out of automated scoring; reserve them, if used at all, for optional human-led coaching.
4. Investigate proxy features and subgroup calibration before considering any new model.
5. Collect protected attributes only with an approved purpose, lawful basis, privacy controls, and sufficiently large groups.
6. Require independent validation, documented threshold decisions, meaningful human review, and an employee appeal process before any operational proposal.
7. Stop or restrict use if harmful disparities or unstable results persist.

## Conclusion

The audit is a research diagnostic on synthetic data, not a certification. The weak calibration-risk discrimination, large overfit gap, many false positives, rare labels, and absence of protected demographic data make operational use inappropriate.
