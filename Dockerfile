FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend ./backend
COPY src ./src
COPY data/raw/cohort_audit_and_labels-v4.csv \
    data/raw/raw_grit_responses-v4.csv \
    data/raw/raw_love_languages_responses-v4.csv \
    data/raw/raw_mbti_responses-v4.csv \
    data/raw/raw_skills_gap_responses-v4.csv \
    data/raw/raw_strengthsfinder_responses-v4.csv \
    data/raw/synthetic_manager_mortgage_inputs_v4-v4.xlsx \
    ./data/raw/
COPY notebooks/data/models_v4/step4_run_manifest_v4.json ./notebooks/data/models_v4/
COPY notebooks/data/audit_v5/step5_ethics_audit_v4.json ./notebooks/data/audit_v5/

EXPOSE 8000
ENV AHLLIX_HOST=0.0.0.0
CMD ["python", "backend/main.py"]
