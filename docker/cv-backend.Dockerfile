ARG DOCKER_REGISTRY=docker.arvancloud.ir/library

FROM ${DOCKER_REGISTRY}/python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /wheels
COPY apps/cv/backend/requirements.txt ./
ARG PIP_INDEX_URL=https://pypi.org/simple
RUN pip wheel --wheel-dir=/wheels/dist --timeout 120 --retries 15 -r requirements.txt

FROM ${DOCKER_REGISTRY}/python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    DJANGO_SETTINGS_MODULE=portfolio.settings

WORKDIR /app

RUN groupadd --system --gid 1001 django \
    && useradd --system --uid 1001 --gid django --home-dir /app --no-create-home django \
    && mkdir -p /data /app/media /app/staticfiles /app/seed-db /app/seed-media \
    && chown -R django:django /data /app

COPY --from=builder /wheels/dist /wheels/dist
COPY apps/cv/backend/requirements.txt ./
RUN pip install --no-cache-dir --no-index --find-links=/wheels/dist -r requirements.txt \
    && rm -rf /wheels

COPY --chown=django:django apps/cv/backend/ ./
COPY --chown=django:django apps/cv/assets/qamsari-cv.pdf /app/seed-media/cv/qamsari-cv.pdf

RUN if [ -f /app/db.sqlite3 ]; then cp /app/db.sqlite3 /app/seed-db/db.sqlite3; fi \
    && if [ -d /app/media ]; then cp -a /app/media/. /app/seed-media/; fi \
    && rm -rf /app/db.sqlite3 /app/media /app/.venv /app/.env /app/__pycache__ \
       /app/api/__pycache__ /app/portfolio/__pycache__ /app/api/migrations/__pycache__ \
    && mkdir -p /app/media \
    && chown -R django:django /app /data

COPY --chown=django:django docker/cv-backend-entrypoint.sh /usr/local/bin/cv-backend-entrypoint.sh
RUN chmod +x /usr/local/bin/cv-backend-entrypoint.sh

USER 1001:1001
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/v1/health/', timeout=3)" || exit 1

ENTRYPOINT ["/usr/local/bin/cv-backend-entrypoint.sh"]
CMD ["sh", "-c", "exec gunicorn portfolio.wsgi:application --bind 0.0.0.0:8000 --workers ${GUNICORN_WORKERS:-2} --threads ${GUNICORN_THREADS:-2} --timeout 60 --access-logfile - --error-logfile -"]
