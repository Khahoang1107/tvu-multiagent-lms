FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    USE_TF=0 \
    TRANSFORMERS_NO_TF=1 \
    HF_HOME=/opt/huggingface

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential curl espeak-ng fonts-dejavu-core libgomp1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY deploy/requirements-mas.txt /tmp/requirements-mas.txt
COPY services/lms-api/requirements.txt /tmp/requirements-lms.txt
RUN pip install --upgrade pip && \
    pip install --index-url https://download.pytorch.org/whl/cpu torch==2.0.1+cpu && \
    pip install -r /tmp/requirements-mas.txt -r /tmp/requirements-lms.txt

# RAG retrieval uses local_files_only at runtime, so cache the model in the image.
RUN python -c "from transformers import AutoTokenizer,AutoModel; n='sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2'; AutoTokenizer.from_pretrained(n); AutoModel.from_pretrained(n)"

COPY . /app

RUN mkdir -p /app/services/lms-api/data/generated_videos \
    /app/services/lms-api/data/uploads \
    /app/services/lms-api/database \
    /app/services/multiagent/data

EXPOSE 8000 8001 8002
