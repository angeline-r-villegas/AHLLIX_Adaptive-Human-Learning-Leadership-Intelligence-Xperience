FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend ./backend
COPY src ./src
COPY data ./data
COPY models ./models
COPY notebooks/data/models_v4/step4_run_manifest_v4.json ./notebooks/data/models_v4/
COPY notebooks/data/audit_v5/step5_ethics_audit_v4.json ./notebooks/data/audit_v5/

EXPOSE 8000
CMD ["python", "backend/main.py"]
