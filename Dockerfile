# Exam Navigator — container image (REQ-102).
# FastAPI app served by uvicorn on port 8000 (ARM64-friendly, small footprint).
FROM python:3.13-slim

ARG SOURCE_COMMIT=unknown

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Only what the app needs at runtime (RVW-017): never .git, docs, tests or the source PDFs.
COPY main.py ./
COPY src/ ./src/
COPY data/amateurfunk-ilr/ilr-questions.data.json ./data/amateurfunk-ilr/
COPY data/amateurfunk-ilr/questions/ ./data/amateurfunk-ilr/questions/
COPY data/amateurfunk-ilr/rl/ ./data/amateurfunk-ilr/rl/

# Run as an unprivileged user (RVW-019).
RUN useradd --create-home --uid 10001 app
USER app

EXPOSE 8000
HEALTHCHECK CMD python -c "import os,sys,urllib.request; sys.exit(0 if urllib.request.urlopen('http://localhost:' + os.environ.get('PORT','8000') + '/').status == 200 else 1)"
CMD ["python", "main.py"]
