# Bias and Fairness Analysis

## Protected groups

The workbook does not contain gender, race, ethnicity, age, disability, religion, sexual orientation, or socioeconomic status. Therefore, this project cannot calculate or claim demographic parity, equalized odds, equal opportunity, or disparate-impact parity.

## Available descriptive slices

The modeling notebook performs an exploratory holdout error audit by:

- department;
- track;
- section.

These variables describe organizational context and are not substitutes for protected-class auditing.

## Findings

The holdout has 39 records after the 25% split and cannot support high-confidence fairness conclusions. The available slice analysis reports mean absolute error and mean prediction only for model monitoring. It should not be used to rank employees or teams.

## Mitigation plan

1. Stop implementation for consequential decisions.
2. Obtain explicit purpose, consent, and governance approval.
3. Collect only necessary protected attributes with employee-safe controls.
4. Use sufficiently large samples across every protected and intersectional group.
5. Recompute demographic parity, equalized odds, equal opportunity, and disparate impact.
6. Compare reweighting and post-processing thresholds in a controlled validation environment.
7. Require independent review of any difference and document trade-offs.
8. Keep humans accountable, provide an appeal mechanism, and monitor drift and outcomes.
9. Remove, restrict, or stop the system if harmful disparities persist.

## Real-world case study lessons

- **Amazon recruiting (2018):** Reuters reported that Amazon discontinued an experimental recruiting tool after discovering that historical hiring data had trained it to penalize women. The relevant lesson is that high predictive accuracy can still encode historical discrimination. AHLLIX explicitly excludes hiring and promotion decisions.
- **Apple Card and credit decisions (2019):** Public scrutiny showed that algorithmic credit decisions can produce unequal outcomes even when protected attributes are not direct model inputs. The Consumer Financial Protection Bureau has warned lenders that they remain responsible for discriminatory algorithmic results. AHLLIX therefore makes no lending or credit prediction.
- **Employment assessment guidance:** The U.S. Equal Employment Opportunity Commission warns that algorithmic employment assessments may create disparate impact and may fail to account for disability-related accommodations. AHLLIX must not be deployed for hiring, promotion, or performance decisions.

## Harvard-style references

- Barocas, S., Hardt, M. and Narayanan, A. (2023) *Fairness and Machine Learning: Limitations and Opportunities*. Cambridge, MA: MIT Press.
- Equal Employment Opportunity Commission (2023) *The Americans with Disabilities Act and the use of software, algorithms, and artificial intelligence to assess job applicants and employees*. Available at: https://www.eeoc.gov/laws/guidance/americans-disabilities-act-and-use-software-algorithms-and-artificial-intelligence (Accessed: 24 December 2026).
- Consumer Financial Protection Bureau (2022) *Circular 2022-03: adverse action notification requirements in connection with credit decisions based on complex algorithms*. Available at: https://www.consumerfinance.gov/compliance/circulars/circular-2022-03/ (Accessed: 24 December 2026).
- Reuters (2018) 'Amazon scraps secret AI recruiting tool that showed bias against women'. Available at: https://www.reuters.com/article/us-amazon-com-jobs-automation-insight-idUSKCN1MK08G/ (Accessed: 24 December 2026).
