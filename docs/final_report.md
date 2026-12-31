# AHLLIX Capstone Final Report

## 1. Executive summary

AHLLIX (Adaptive Human Leadership & Learning Intelligence Exchange) is an end-to-end, local banking workforce-experience prototype built around 12 synthetic employee records across 3 managers. It demonstrates problem framing, data quality review, preprocessing, feature engineering, exploratory analysis, model comparison, explainability, fairness auditing, local deployment, and responsible communication.

The project responds to the Philippines workforce-development context described in the brief (the stated October 2026 unemployment rate is 5.7%) by treating reskilling, coaching quality, manager calibration, and career mobility as development systems rather than as employment-eligibility predictions.

The primary model is a regression pipeline for manager-calibration `Manager_Score`. It is an educational calibration signal, not an attrition, promotion, role-fit, performance, compensation, or termination system.

## 2. Problem framing

- **Domain:** banking employee experience and talent development.
- **Task:** supervised regression.
- **Target:** `Manager_Score` on a 1–4 scale.
- **Primary metrics:** MAE and RMSE.
- **Secondary metrics:** R² and maximum absolute error.
- **Business KPI:** repeatable, governed employee-development insight with human review.
- **Outcomes explicitly excluded:** hiring, promotion, firing, pay, and performance-ranking decisions.

## 3. Data and preprocessing

The source set is `synthetic_manager_mortgage_inputs_v3.xlsx` plus five updated `raw_*_responses.csv` files. It contains 12 synthetic employees, 156 manager-calibration rows, 144 mortgage-readiness rows, and raw assessments. Data quality, duplicate handling, missing values, range clipping, and the complete column dictionary are documented in the notebooks and `docs/data_dictionary.csv`.

Engineered features include:

- target and self-rating;
- manager-calibration section and competency;
- employee track and department;
- standardized numeric features;
- one-hot encoded department, career level, and work setting.

The target and its four pillar components are kept separate. No downstream ML target or readiness field is inferred.

## 4. Analysis and modelling

The EDA notebook provides distributions, correlation analysis, PCA, mutual-information feature ranking, outlier rules, and development-domain summaries. The modeling notebook compares Ridge, Random Forest, Extra Trees, and Gradient Boosting using five-fold employee-grouped cross-validation and a 25% employee-disjoint holdout.

The final joblib pipeline is selected from the measured holdout RMSE/MAE. Metrics and the selected model are embedded in `models/manager_calibration_baseline.json`.

## 5. Explainability

Permutation importance is included for every run. SHAP is attempted for compatible model pipelines. SHAP and permutation results explain model behavior and must not be interpreted as causal evidence or employee merit.

## 6. Bias and fairness

The source contains no gender, race, age, or socioeconomic protected attributes, so demographic parity, equalized odds, disparate impact, and protected-group error-rate conclusions cannot be computed responsibly. The notebook reports descriptive MAE and prediction slices for department, track, and section.

Those slices are not a demographic fairness audit. Production use requires lawful protected-group data collection, employee consent, representativeness review, demographic parity/equalized-odds/disparate-impact measures, threshold review, and human oversight.

## 7. Limitations

- The 12 employee records are synthetic and not representative of a real workforce.
- The model is based on a supplied educational composite.
- Small group slices limit inference.
- Assessment fields may encode cultural and measurement bias.
- Deployment is local and not operational HR validation.

## 8. Deployment

The standard-library Python API exposes `/api/health`, `/api/overview`, `/api/experience`, `/api/model`, and `POST /api/predict`. The React/Vite frontend provides employee and manager workspaces and executive summaries.

## 9. Responsible-use recommendation

Do not use the model or UI for employment decisions. If future production is approved, require purpose limitation, consent, independent validation, protected-group auditing, explainability, security, access controls, monitoring, rollback, employee appeals, and meaningful human review.

## 10. Real-world evidence and references

- Amazon's experimental recruiting system was discontinued after it was found to disadvantage women in a model that learned from historical hiring patterns (Reuters, 2018). This supports avoiding automated employment ranking and removing historical-bias proxies.
- The U.S. Consumer Financial Protection Bureau warns that firms remain responsible for discriminatory outcomes when using algorithms in lending and credit decisions (Consumer Financial Protection Bureau, 2022). AHLLIX therefore excludes lending decisions and consequential employment decisions.
- The UK's Equality and Human Rights Commission provides guidance that algorithmic systems can create direct or indirect discrimination and must be assessed across protected characteristics (Equality and Human Rights Commission, 2022).
- The World Economic Forum's *Future of Jobs Report 2025* identifies analytical thinking, resilience, flexibility, and technology literacy among priority workforce capabilities. AHLLIX uses these themes only as development prompts, not as employee ranking criteria.

### Harvard-style references

- Duckworth, A.L., Peterson, C., Matthews, M.D. and Kelly, D.R. (2007) 'Grit: perseverance and passion for long-term goals', *Journal of Personality and Social Psychology*, 92(6), pp. 1087-1101. doi:10.1037/0022-3514.92.6.1087.
- Consumer Financial Protection Bureau (2022) *Circular 2022-03: adverse action notification requirements in connection with credit decisions based on complex algorithms*. Available at: https://www.consumerfinance.gov/compliance/circulars/circular-2022-03/ (Accessed: 24 December 2026).
- Equal Employment Opportunity Commission (2023) *The Americans with Disabilities Act and the use of software, algorithms, and artificial intelligence to assess job applicants and employees*. Available at: https://www.eeoc.gov/laws/guidance/americans-disabilities-act-and-use-software-algorithms-and-artificial-intelligence (Accessed: 24 December 2026).
- World Economic Forum (2025) *The Future of Jobs Report 2025*. Available at: https://www.weforum.org/publications/the-future-of-jobs-report-2025/ (Accessed: 24 December 2026).
