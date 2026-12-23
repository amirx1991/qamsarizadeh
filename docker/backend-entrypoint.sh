#!/bin/sh
set -eu

DB_PATH="${SQLITE_PATH:-/data/db.sqlite3}"
mkdir -p "$(dirname "$DB_PATH")" /app/media /app/staticfiles

# First boot: seed the persistent volume with the bundled database (if any).
if [ ! -f "$DB_PATH" ] && [ -f /app/seed-db/db.sqlite3 ]; then
  echo "Seeding database from bundled snapshot..."
  cp /app/seed-db/db.sqlite3 "$DB_PATH"
fi

# First boot: seed media files without overwriting anything already uploaded.
if [ -d /app/seed-media ]; then
  cp -an /app/seed-media/. /app/media/ 2>/dev/null || true
fi

python manage.py migrate --noinput
python manage.py seed_default_cv

if [ "${DJANGO_COLLECTSTATIC:-true}" = "true" ]; then
  python manage.py collectstatic --noinput --clear >/dev/null
fi

# Optional: create/update the admin superuser from environment variables.
if [ -n "${DJANGO_SUPERUSER_USERNAME:-}" ] && [ -n "${DJANGO_SUPERUSER_PASSWORD:-}" ]; then
  python - <<'PY'
import os

import django

django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()
username = os.environ["DJANGO_SUPERUSER_USERNAME"]
password = os.environ["DJANGO_SUPERUSER_PASSWORD"]
email = os.environ.get("DJANGO_SUPERUSER_EMAIL", "")

user, _ = User.objects.get_or_create(username=username, defaults={"email": email})
user.email = email or user.email
user.is_staff = True
user.is_superuser = True
user.set_password(password)
user.save()
print(f"Superuser '{username}' is ready.")
PY
fi

exec "$@"
