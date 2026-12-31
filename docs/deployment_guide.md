# Deployment and MLOps Guide

## Local start

Install the project dependencies from the repository root:

```powershell
python -m pip install -r requirements.txt
```

Start the API in one terminal:

```powershell
python backend\main.py
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The Vite proxy sends `/api` requests to `127.0.0.1:8000`.

## API

- `GET /api/health` reports API health.
- `GET /api/experience` returns the v4 cohort profiles, manager summaries, and notebook evaluation/audit artifacts.
- `GET /api/overview` returns aggregate workforce summaries.
- `GET /api/model` returns the Step 4 manifest and Step 5 ethics audit with `status: evaluation_only`.
- `POST /api/predict` returns `410 Gone`. The saved notebook models are fold-specific cross-validation artifacts, not production predictors.

## Docker option

Build and run the API:

```powershell
docker build -t ahllix-api .
docker run --rm -p 8000:8000 ahllix-api
```

The image includes the v4 source data and the Step 4/5 JSON evaluation summaries. It does not include the fold-specific model binaries.

## Reproducibility

Run both notebooks from top to bottom. Step 3 writes processed tables to `notebooks/data/processed/`; Step 4 writes the run manifest to `notebooks/data/models_v4/`; Step 5 writes the ethics audit to `notebooks/data/audit_v5/`.

## MLOps controls

- Model reporting: show only cohort-level cross-validation metrics and audit summaries.
- No employee-level prediction endpoint or deployment-ready model is currently provided.
- Access: local development only; add authentication and authorization before hosting.
- Versioning: tag the data, notebook revision, evaluation artifacts, and code release together.
- CI: run backend tests and frontend lint/build on every change.
