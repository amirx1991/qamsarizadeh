# Deploy with Docker + nginx

## Quick start

```bash
cp .env.example .env
# edit .env: at least change DJANGO_SECRET_KEY and DJANGO_SUPERUSER_PASSWORD
# set PUBLIC_BASE_URL (and CORS_ORIGINS / CSRF_TRUSTED_ORIGINS) to your real domain
docker compose up -d --build
```

Open:

- Site: `http://localhost` (or `PUBLIC_BASE_URL`)
- Django admin: `http://localhost/admin/` using `DJANGO_SUPERUSER_USERNAME` / `DJANGO_SUPERUSER_PASSWORD`

Check status and logs:

```bash
docker compose ps
docker compose logs -f
```

## Architecture

| Service  | Role |
| -------- | ---- |
| `nginx`  | Public entry point (port `HTTP_PORT`, default `80`). Serves `/_next/static`, `/images`, `/media` directly from disk, proxies `/api`, `/admin`, `/static` to Django and `/` to Next.js. The exact LinkedIn OAuth callback path is proxied to the assistance API configured by `ASSISTANCE_API_UPSTREAM`. Gzip + keepalive enabled; HTML proxying is unbuffered so the loading screen streams immediately. |
| `frontend` | Next.js 16 standalone server. Renders the static shell (fun CSS loading screen) instantly, then streams portfolio data from Django (cached 5 minutes). Publishes static assets into the shared `next_static` volume for nginx. |
| `backend`  | Django + Gunicorn + WhiteNoise. Uses SQLite on persistent volume `db_data`; uploaded media lives on `media_data` (also served by nginx). On first boot, existing local `db.sqlite3` and `media/` are copied into the volumes; existing data is never overwritten afterwards. |

## Updating content

- Use Django admin at `/admin/` for profile, journey, projects, GitHub pinning, and CV uploads. Changes are picked up by Next.js within 5 minutes (fetch cache), or immediately after `docker compose restart frontend`.
- The bundled `qamsari-cv.pdf` is copied into the media volume and registered as the current CV only when the database has no current CV. This also repairs an existing deployment with persistent volumes but no active CV; pull the update and run `docker compose up -d --build backend`.
- Sync GitHub repos: `docker compose exec backend python manage.py sync_github_repos`

## Common commands

```bash
docker compose up -d --build      # build + start
docker compose restart frontend   # clear Next.js in-memory state quickly
docker compose down               # stop (volumes kept)
docker compose down -v            # stop and delete database/media volumes (destructive!)
docker compose exec backend python manage.py createsuperuser
```

## Notes for production

- Put HTTPS in front of nginx (or extend nginx with TLS) and use `https://...` in `PUBLIC_BASE_URL`, `CORS_ORIGINS`, and `CSRF_TRUSTED_ORIGINS`.
- Change `DJANGO_SECRET_KEY` and the admin password in `.env`.
- SQLite is fine for a personal portfolio; for heavier write traffic switch `DATABASE_URL`/Postgres and add the `psycopg` package.

## LinkedIn OAuth callback proxy

The LinkedIn OAuth callback is handled by the separate assistance API. Set `ASSISTANCE_API_UPSTREAM` in this project's `.env` to that API's origin (default `http://host.docker.internal:8000` assumes the assistance Compose stack runs on the same host and publishes port 8000). The CV nginx forwards only `/api/v1/linkedin/callback`; all other `/api/` paths continue to Django. If the stacks use separate Docker networks or hosts, use a reachable assistance API origin instead.

In the assistance project's `.env`, set `LINKEDIN_REDIRECT_URI=https://qamsarizadeh.ir/api/v1/linkedin/callback` and register that exact HTTPS URL in the LinkedIn Developer app. The supplied URL had a double slash and plain HTTP; the canonical production callback uses one slash and HTTPS. Put TLS termination in front of this nginx deployment as described above.
