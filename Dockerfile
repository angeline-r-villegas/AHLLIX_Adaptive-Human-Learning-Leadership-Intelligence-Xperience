FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend ./backend
COPY src ./src
COPY data ./data
COPY models ./models

EXPOSE 8000
CMD ["python", "backend/main.py"]
