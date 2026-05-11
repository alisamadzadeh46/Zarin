# syntax=docker/dockerfile:1.7
FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_DEFAULT_TIMEOUT=60 \
    PIP_RETRIES=2 \
    LC_ALL=C.UTF-8 \
    LANG=C.UTF-8 \
    TZ=UTC

# Optional network override (used only if local wheels are absent)
ARG PIP_INDEX_URL=https://pypi.org/simple
ARG PIP_TRUSTED_HOST=pypi.org
ENV PIP_INDEX_URL=${PIP_INDEX_URL} \
    PIP_TRUSTED_HOST=${PIP_TRUSTED_HOST}

WORKDIR /app

COPY requirements.txt .
# Wheels dir is optional — if it exists with content, install fully offline.
COPY wheels* /tmp/wheels/

# Install offline if wheels are present, else fall back to PyPI.
RUN if [ -n "$(ls -A /tmp/wheels 2>/dev/null)" ]; then \
        echo ">>> Installing OFFLINE from /tmp/wheels"; \
        pip install --no-index --find-links=/tmp/wheels -r requirements.txt; \
    else \
        echo ">>> Installing ONLINE from $PIP_INDEX_URL"; \
        pip install --upgrade pip setuptools wheel && \
        pip install -r requirements.txt; \
    fi \
 && rm -rf /tmp/wheels

COPY . .

RUN mkdir -p /app/staticfiles /app/media

EXPOSE 8000

CMD ["uvicorn", "config.asgi:application", "--host", "0.0.0.0", "--port", "8000"]
