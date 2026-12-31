# Deployment and MLOps Guide

## Local start

```powershell
python -m pip install -r requirements.txt
python backend\main.py
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The Vite proxy sends `/api` requests to `127.0.0.1:8000`.

## Model API

- `GET /api/health`
- `GET /api/model`
- `POST /api/predict`

Example:

```json
{
  "Target_Score": 3,
  "Self_Score": 2,
  "Section": "Section A: Technical & Engineering",
  "Competency": "SQL & Data Literacy",
  "Track": "Developer",
  "Department": "Engineering & Data"
}
```

## Docker option

Build and run the API:

```powershell
docker build -t ahllix-api .
docker run --rm -p 8000:8000 ahllix-api
```

## Reproducibility

Use the project virtual environment, run both notebooks top to bottom, and retain notebook outputs and model metadata. The selected artifact and JSON metadata are under `models/`.

## MLOps controls

- Experiment metadata: notebook metrics and JSON model card.
- Monitoring: API latency, input validation failures, prediction distribution, data drift.
- Access: local development only; add authentication and authorization before hosting.
- Versioning: tag the data, notebook commit, artifact checksum, and code release together.
- Rollback: retain the prior joblib artifact and metadata; switch through a configured model path.
- CI: run backend tests and frontend lint/build on every change.
