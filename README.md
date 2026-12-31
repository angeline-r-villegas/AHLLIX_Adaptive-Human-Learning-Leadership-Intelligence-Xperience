<<<<<<< HEAD
# AHLLIX_Adaptive-Human-Learning-Leadership-Intelligence-Xperience
Adaptive Talent &amp; Leadership Intelligence: Talent enablement and manager calibration piloted with 70 banking employees and scaled to a 420-employee cohort across Finance, BPO, Tech, Healthcare, and Retail in 4 Philippine hubs (NCR Manila, Cebu, Clark/Pampanga, and Davao).
=======
# AHLLIX — Adaptive Human Leadership & Learning Intelligence Exchange

AHLLIX (Adaptive Human Leadership & Learning Intelligence Exchange) is an exploratory full-stack people-development prototype. It includes RPG-inspired employee journeys, a searchable manager character-sheet roster, and workforce summaries backed by a local synthetic mortgage-banking workbook. It is not a deployed HR decision system and does not make validated employee-level employment predictions.

## Run locally

The Python API uses only the Python standard library. The React interface uses the dependencies already listed in `frontend/package.json`.

1. In a terminal at the project root, start the API:

   ```powershell
   python backend\main.py
   ```

2. In a second terminal, start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite. Its `/api` requests are proxied to the Python API on `127.0.0.1:8000`.

## Frontend structure

The React source is organized by responsibility so each screen can be edited
independently:

```text
frontend/src/
├── App.jsx                         # App shell, data loading, navigation
├── components/
│   ├── AnimeAvatar.jsx
│   ├── AssessmentInterpretations.jsx
│   └── AvatarWorkshop.jsx
├── data/
│   └── avatarThemes.js
├── pages/
│   ├── CharacterSheet.jsx
│   ├── EmployeeCharacterSheet.jsx
│   ├── ExecutiveDashboard.jsx
│   ├── FAQ.jsx
│   ├── Intro.jsx
│   ├── ManagerCharacterSheet.jsx
│   ├── ManagerConsole.jsx
│   ├── ManagerLanding.jsx
│   └── SkillTree.jsx
└── utils/
    └── avatar.js
```

`App.jsx` owns the shared employee/manager shell and selects the active page.
Screen content lives under `pages/`; shared visual pieces live under
`components/`. Avatar theme data and MBTI path helpers are separated into
`data/` and `utils/`.

## MBTI avatar images

The app uses the employee's four-letter MBTI type to select an image from
`frontend/public/avatars/`. All 16 types are mapped to the image files in that
folder (for example, `INTJ.jpg`, `ENFJ.jpg`, and `ENFP.jpeg`). If an image is
missing or the employee has an invalid MBTI value, it falls back to the
built-in illustrated avatar and keeps the cosmetic style choices available.

To run the backend unit tests:

```powershell
python -m unittest backend.test_main
```

To build and lint the frontend:

```powershell
cd frontend
npm run build
npm run lint
```

## Run the capstone notebooks

Install the notebook dependencies from the project root:

```powershell
python -m pip install -r requirements.txt
```

Open `notebooks/01_data_enrichment_eda.ipynb` in VS Code and run its cells from top to bottom. Then do the same for `notebooks/02_model_training_shap_fairness.ipynb`. Select the Python environment where the dependencies above were installed.

Run each notebook from top to bottom to regenerate its tables, charts, metrics, and model artifact. The modeling notebook saves `models/manager_calibration_baseline.joblib` and `models/manager_calibration_baseline.json`.

- `01_data_enrichment_eda.ipynb` explores the 12-employee updated roster, raw assessments, manager calibration, mortgage AI readiness, and data quality.
- `02_model_training_shap_fairness.ipynb` compares regression baselines for 1–4 `Manager_Score`, adds SHAP/permutation explainability, and reports available descriptive slices. It does not create or validate promotion, readiness, attrition, or employment-risk predictions.

## What the dashboard reports

- Employee and manager character sheets, strengths, skills, MBTI, grit, love-language, calibration, and mortgage readiness inputs from `data/raw/synthetic_manager_mortgage_inputs_v3.xlsx` and the updated `raw_*_responses.csv` files.
- Manager-view employee search and filtering by manager name across the workbook roster.
- Seven collapsed-by-default assessment panels on each character sheet, with recorded inputs and contextual, non-predictive interpretations.
- Descriptive department skill assessment averages, career levels, and manager assessment summaries.
- The workbook's ML target fields are blank and are not inferred or used to generate predictions, recommendations, readiness scores, or risk rankings.

The API is available at `GET /api/health`, `GET /api/overview`, `GET /api/experience`, `GET /api/model`, and `POST /api/predict`. The predict endpoint requires the 10 documented model features and returns an educational 1–5 composite only. It binds to localhost for this development prototype.

## Capstone deliverables

- Final report: [docs/final_report.md](docs/final_report.md)
- Data dictionary: [docs/data_dictionary.csv](docs/data_dictionary.csv)
- Bias and fairness analysis: [docs/bias_and_fairness.md](docs/bias_and_fairness.md)
- Model card: [docs/model_card.md](docs/model_card.md)
- Deployment and MLOps guide: [docs/deployment_guide.md](docs/deployment_guide.md)
- Generative AI use statement: [docs/genai_use.md](docs/genai_use.md)
- Technical slide source: [docs/technical_deck.md](docs/technical_deck.md)
- Executive slide source: [docs/business_deck.md](docs/business_deck.md)
- Docker local API: [Dockerfile](Dockerfile)

## Data notes and limitations

- The updated raw files contain 12 synthetic employee records across 3 managers. They are not representative of a real workforce.
- The workbook and raw response files describe demonstration assessments. The backend reports populated input fields descriptively and does not infer employment outcomes.
- MBTI and other assessment fields are synthetic inputs, not validated diagnoses or limits on employee development.
- Character-sheet interpretations compare only like-scale results where appropriate; they are reflection prompts, not job-fit or performance judgments.

For any future employment-related analytics, obtain appropriate consent and governance review, validate data quality and representativeness, assess group-level impacts, and keep consequential decisions under meaningful human oversight. Personality or inferred risk scores should not be used for hiring, promotion, performance management, or access to development.
>>>>>>> d9a463e (Initial commit)
