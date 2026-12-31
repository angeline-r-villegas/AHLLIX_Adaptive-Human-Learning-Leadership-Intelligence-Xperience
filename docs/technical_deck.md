# Technical Presentation (10 Slides)

1. **AHLLIX: Adaptive Human Leadership & Learning Intelligence Exchange — Banking Workforce Experience Prototype** — problem, scope, and responsible-use boundary.
2. **Problem Framing** — regression; target `Manager_Score`; MAE/RMSE/R²; no employment decisions.
3. **Dataset** — 12 synthetic employees, 3 managers, updated calibration workbook and response CSVs.
4. **Data Quality and EDA** — missing values, duplicates, distributions, ranges, correlations.
5. **Feature Engineering** — pillar mean/range, tenure band, technical composite, scaling and encoding.
6. **PCA and Feature Selection** — PCA visualization and mutual-information filter ranking.
7. **Model Comparison** — Ridge, Random Forest, Extra Trees, Gradient Boosting; 5-fold employee-grouped CV and employee-disjoint holdout.
8. **Explainability** — permutation importance plus SHAP with fallback; no causal claims.
9. **Fairness and Ethics** — unavailable protected attributes; descriptive department/track/section slices only.
10. **Deployment and Reproducibility** — API, React UI, notebooks, model artifact, tests, monitoring, and next steps.
