FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    DJANGO_SETTINGS_MODULE=portfolio.settings

WORKDIR /app

COPY backend/requirements.txt ./
ARG PIP_INDEX_URL=https://pypi.org/simple
ENV PIP_DISABLE_PIP_VERSION_CHECK=1
RUN pip install --no-cache-dir --timeout 120 --retries 15 -r requirements.txt

COPY backend/ ./
COPY qamsari-cv.pdf /app/seed-media/cv/qamsari-cv.pdf

# Keep a pristine copy of the current local database and media so first-run
# named volumes can be seeded with the existing portfolio content.
RUN mkdir -p /app/seed-db /app/seed-media \
    && if [ -f /app/db.sqlite3 ]; then cp /app/db.sqlite3 /app/seed-db/db.sqlite3; fi \
    && if [ -d /app/media ]; then cp -a /app/media/. /app/seed-media/; fi \
    && rm -rf /app/db.sqlite3 /app/media /app/__pycache__ /app/api/__pycache__ \
       /app/portfolio/__pycache__ /app/api/migrations/__pycache__

COPY docker/backend-entrypoint.sh /usr/local/bin/backend-entrypoint.sh
RUN chmod +x /usr/local/bin/backend-entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["/usr/local/bin/backend-entrypoint.sh"]
CMD ["sh", "-c", "exec gunicorn portfolio.wsgi:application --bind 0.0.0.0:8000 --workers ${GUNICORN_WORKERS:-2} --threads ${GUNICORN_THREADS:-2} --timeout 60 --access-logfile - --error-logfile -"]
