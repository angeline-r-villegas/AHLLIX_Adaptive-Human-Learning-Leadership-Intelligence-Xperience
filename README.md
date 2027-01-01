# AHLLIX

## Adaptive Human Leadership & Learning Intelligence Exchange

**End-to-end full-stack capstone application:** AHLLIX is a complete React, Python, and Jupyter-based workforce-development prototype. It connects a React/Vite frontend, a Python HTTP API and shared data pipeline, and an end-to-end machine-learning capstone notebook into one local full-stack system.

The project uses a synthetic 420-employee, multi-industry cohort for learning and leadership calibration research. It includes employee character sheets, manager consoles, executive views, cohort-level model metrics, fairness artifacts, and an ethical-use boundary. The system does not make or expose individual employment predictions.

**Frontend access:** Start the application with the instructions below, then open **http://localhost:5173** in a browser.

**Demo video:** [Watch the AHLLIX full-stack capstone walkthrough](https://app.screencast.com/3Mh52h0BaNEJ2).

## Capstone scope

- 420 synthetic employees and 12 managers
- 4 departments and 5 industry segments
- 4 Philippine regional hubs
- 70 employee pilot cohort expanded to a 350 employee expansion cohort
- 28 calibration-risk research labels
- 11 high-readiness research labels
- Data and model seed: `20261226`
- Schema: `v4-ml-cohort`

## Why synthetic data generated via Gemini AI was chosen

- **No public dataset matches the multi-table schema:** Kaggle, UCI, and public HR/API datasets rarely combine 20-skill self-versus-target ratings, situational scenario choices, 13-item manager calibration deltas, 12-item mortgage AI-readiness task modes, 90-day enablement commitments, and four psychometric instruments under a unified `Employee_ID` key.
- **Privacy, compliance, and PII protection:** Real HR performance reviews, manager calibration notes, and psychometric responses (MBTI, Grit, StrengthsFinder, and Love Languages) carry confidentiality, labor-law, and Data Privacy Act risks. Gemini-generated synthetic cohort data enables end-to-end modeling without exposing real employees.
- **Reproducible stress testing and controlled imbalance:** The explicit `random_seed` (`20261226`) and `v4-ml-cohort` schema preserve realistic multi-hub segmentation (NCR Manila 57.1%, Cebu Hub 19.8%, Clark/Pampanga 14.3%, Davao/Regional 8.8%) and Banking and Finance representation (62.1%). The synthetic cohort supports controlled rare-event modeling, including `High_Readiness_Label=1` at 2.6% and `Calibration_Risk_Label=1` at 6.7%.
- **Methodological caveat and external validation plan:** Synthetic data cannot substitute for real-world generalization on its own. Class imbalance and composite-score relationships require strict leakage checks, stratified cross-validation, PR-AUC/Brier calibration, and future validation using appropriately governed de-identified enterprise pilot data.

The consolidated notebook, [`notebooks/AHLLIX_Capstone.ipynb`](notebooks/AHLLIX_Capstone.ipynb), covers Steps 1-5:

1. Problem understanding and framing
2. Dataset collection and understanding
3. Data preprocessing, exploratory analysis, feature engineering, PCA, t-SNE, and feature selection
4. Tuned model implementation, calibration, regression, sensitivity analysis, and model comparison
5. Explainability, fairness auditing, mitigation planning, limitations, and artifact export

The completed repository also includes the remaining capstone communication and delivery steps:

6. **Final presentation and communication**
   - A technical presentation for technical peers
   - A business-facing presentation for executives and decision-makers
   - Recommended presentation length: 8-12 slides per deck
7. **GitHub publication and reproducible project structure**
   - Public repository, source code, notebooks, data, model artifacts, documentation, and reproducible setup
   - Final report and executable full-stack application
8. **Optional deployment and MLOps**
   - Local full-stack deployment with a React frontend and Python API
   - Deployment and security guidance in the deployment guide
   - Cloud deployment, CI/CD, and monitoring remain future operational enhancements
   - The completed full-stack demo is available at [Screencast](https://app.screencast.com/3Mh52h0BaNEJ2)
9. **Optional generative AI**
   - A written generative-AI use statement documents project assistance
   - Optional demo examples and LLM-enhanced features are not used for employment decisions

## Repository structure

```text
AHLLIX/
|-- backend/
|   |-- main.py                 # Python HTTP API and route handlers
|   `-- test_main.py            # API, profile, cohort, and data tests
|-- data/
|   |-- raw/                    # Active application CSV and Excel sources
|   |   `-- archive/            # Legacy source files retained for reference
|   `-- processed/              # Processed application data
|-- demo/
|   `-- README.md               # Demo video link and walkthrough description
|-- docs/
|   |-- AHLLIX Final Technical Report.pdf
|   |-- model_card.md           # Model scope, use, evaluation, and limitations
|   |-- bias_and_fairness.md    # Fairness metrics and mitigation findings
|   |-- data_dictionary.csv     # Source data field documentation
|   |-- deployment_guide.md     # Local, Docker, security, and deployment guidance
|   |-- genai_use.md            # Generative-AI use disclosure
|   |-- AHLLIX Capstone Technical Presentation.pptx
|   `-- AHLLIX Capstone Business Presentation.pptx
|-- frontend/
|   |-- public/                 # Static images and avatar assets
|   |-- src/
|   |   |-- components/         # Shared UI components
|   |   |-- data/               # Avatar and UI reference data
|   |   |-- pages/              # Employee, manager, executive, and FAQ views
|   |   |-- utils/              # Reusable avatar and journey utilities
|   |   |-- App.jsx             # Application shell and navigation
|   |   |-- main.jsx            # React entry point
|   |   `-- index.css           # Global frontend styles
|   |-- package.json
|   `-- vite.config.ts
|-- notebooks/
|   |-- AHLLIX_Capstone.ipynb   # Consolidated Steps 1-5 notebook
|   |-- data/
|   |   |-- raw/                # Notebook source tables
|   |   |-- processed/          # Step 3 analytical and fold artifacts
|   |   |-- models_v4/          # Step 4 model summaries and model files
|   |   `-- audit_v5/           # Step 5 fairness and ethics artifacts
|   `-- reports/                # Notebook reports and generated documents
|-- src/
|   `-- pipeline.py             # Shared dataset and analytics loading
|-- models/                     # Legacy baseline model artifacts
|-- scripts/
|   `-- generate_notebooks.py   # Notebook generation utility
|-- Dockerfile
|-- requirements.txt
`-- README.md
```

## Frontend library structure

The frontend is a React 19 single-page application built with Vite.

```text
frontend/src/
|-- App.jsx
|-- main.jsx
|-- App.css
|-- index.css
|-- assets/
|-- components/
|   |-- AnimeAvatar.jsx
|   |-- AssessmentInterpretations.jsx
|   |-- AvatarWorkshop.jsx
|   |-- HumanEdgeBanner.jsx
|   `-- QuestMap.jsx
|-- data/
|   `-- avatarThemes.js
|-- pages/
|   |-- CharacterSheet.jsx
|   |-- EmployeeCharacterSheet.jsx
|   |-- ExecutiveDashboard.jsx
|   |-- FAQ.jsx
|   |-- Intro.jsx
|   |-- ManagerCharacterSheet.jsx
|   |-- ManagerConsole.jsx
|   |-- ManagerLanding.jsx
|   `-- SkillTree.jsx
`-- utils/
    |-- avatar.js
    `-- journeyProgress.js
```

## Backend library structure

The backend is a Python standard-library HTTP service backed by pandas and the shared pipeline module.

```text
backend/
|-- main.py
`-- test_main.py

src/
`-- pipeline.py
```

The backend loads the active workbook and CSV source tables, builds employee profiles and manager/department aggregates, and exposes read-only cohort and evaluation endpoints.

## Notebook and library structure

The consolidated notebook uses NumPy, pandas, matplotlib, seaborn, scikit-learn, joblib, PyArrow, and optional SHAP or LIME explainability libraries. Generated artifacts are stored under `notebooks/data/`.

```text
notebooks/
|-- AHLLIX_Capstone.ipynb
`-- data/
    |-- raw/
    |-- processed/
    |-- models_v4/
    `-- audit_v5/
```

## Active application data

The application reads these files from `data/raw/`:

- `cohort_audit_and_labels-v4.csv`
- `raw_grit_responses-v4.csv`
- `raw_love_languages_responses-v4.csv`
- `raw_mbti_responses-v4.csv`
- `raw_skills_gap_responses-v4.csv`
- `raw_strengthsfinder_responses-v4.csv`
- `synthetic_manager_mortgage_inputs_v4-v4.xlsx`

The workbook contains `Summary`, `Manager_Calibration`, `Mortgage_AI_Readiness`, and `Commitments_90D` sheets. The matching notebook sources are kept under `notebooks/data/raw/`.

## Run the full-stack application locally

Use Python 3.12 or later and Node.js with npm.

### 1. Install and start the Python API

From the project root:

```powershell
py -m pip install -r requirements.txt
py backend\main.py
```

The API listens on `http://127.0.0.1:8000` by default.

### 2. Install and start the React frontend

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` requests to the Python API at `http://127.0.0.1:8000`.

## API endpoints

- `GET /api/health` - API health
- `GET /api/overview` - aggregate workforce summaries
- `GET /api/experience` - employee directory, manager summaries, and cohort analytics
- `GET /api/profile/{employee_id}` - employee profile
- `GET /api/model` - notebook manifest and ethics audit marked `evaluation_only`
- `POST /api/predict` - retired; returns `410 Gone`

## Run the capstone notebook

Open [`notebooks/AHLLIX_Capstone.ipynb`](notebooks/AHLLIX_Capstone.ipynb) in VS Code or Jupyter and run all cells from top to bottom.

The notebook uses the active paths under `C:\AHLLIX\notebooks\data`. If the repository is stored elsewhere, update the `DATA_DIR`, `OUT_DIR`, `PROC_DIR`, `MODEL_DIR`, and `AUDIT_DIR` path constants in the setup cells.

The notebook writes:

- `notebooks/data/processed/` - Step 3 analytical tables and feature-selection artifacts
- `notebooks/data/models_v4/` - Step 4 summary, OOF prediction, fold, and manifest artifacts
- `notebooks/data/audit_v5/` - Step 5 fairness, explainability, error, and ethics artifacts

Notebook model files are cross-validation evaluation artifacts, not deployed employee predictors.

## Validation

Run backend tests:

```powershell
py -m unittest backend.test_main
```

Run frontend checks:

```powershell
cd frontend
npm run lint
npm run build
```

## Docker

Build and run the Python API image:

```powershell
docker build -t ahllix-api .
docker run --rm -p 127.0.0.1:8000:8000 ahllix-api
```

The Docker image serves the API only. Run the frontend separately with Vite.

## Documentation

### Demo

- [Full-stack demo walkthrough](https://app.screencast.com/3Mh52h0BaNEJ2) - live application demonstration and capstone walkthrough
- [Demo folder](demo/README.md) - local README containing the Screencast demo link

### Capstone reports

- [AHLLIX Final Technical Report](<docs/AHLLIX Final Technical Report.pdf>) - updated capstone methodology, technical results, evaluation, limitations, and recommendations
- [Model card](docs/model_card.md) - model purpose, data, intended use, evaluation, and limitations
- [Bias and fairness analysis](docs/bias_and_fairness.md) - subgroup metrics, disparity findings, and mitigation actions
- [Generative AI use statement](docs/genai_use.md) - disclosure of generative-AI assistance used in the project

### Data and deployment references

- [Data dictionary](docs/data_dictionary.csv) - source fields, meanings, types, and cohort definitions
- [Deployment guide](docs/deployment_guide.md) - local API, frontend, Docker, security, and deployment considerations
- [Consolidated capstone notebook](notebooks/AHLLIX_Capstone.ipynb) - complete Steps 1-5 notebook for preprocessing, modeling, explainability, and ethical auditing
- [Backend API implementation](backend/main.py) - local endpoints and full-stack data integration
- [Backend test suite](backend/test_main.py) - API, cohort, profile, model-artifact, and responsible-use checks

### Presentation deliverables

- [Technical presentation](<docs/AHLLIX Capstone Technical Presentation.pptx>) - capstone architecture, modeling workflow, evaluation, and audit
- [Business presentation](<docs/AHLLIX Capstone Business Presentation.pptx>) - executive overview, workforce use cases, findings, and adoption considerations

## Responsible-use boundary

All employee records are synthetic. The capstone metrics are not externally validated and must not be used to rank people or make hiring, promotion, compensation, performance-management, or access-to-development decisions. Any future operational use requires representative real data, purpose review, independent validation, protected-group auditing, security controls, and meaningful human oversight.
