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
| `nginx`  | Public entry point (port `HTTP_PORT`, default `80`). Serves `/_next/static`, `/images`, `/media` directly from disk, proxies CV routes to Django/Next.js, and serves `api.qamsarizadeh.ir` through the shared `cv-assistance-ingress` Docker network. Gzip + keepalive enabled; HTML proxying is unbuffered so the loading screen streams immediately. |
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

## Assistance app subdomain and LinkedIn OAuth

The CV nginx serves `api.qamsarizadeh.ir` from the separate assistance stack: `/api/`, `/webhooks/`, and `/health` go to the assistance API; other paths go to its frontend. Both Compose projects join the externally shared `cv-assistance-ingress` Docker network. The CV Compose project creates the network; start it first, then start assistance. The assistance API and frontend use Docker DNS aliases (`assistance-api` and `assistance-frontend`) and do not need host-published ports. Set `ASSISTANCE_API_UPSTREAM` and `ASSISTANCE_FRONTEND_UPSTREAM` only if you change those aliases. Point the `api` DNS record to this Docker host. TLS for `https://api.qamsarizadeh.ir` must terminate at this nginx or at the reverse proxy/load balancer in front of it; this Compose nginx itself listens on HTTP port 80. Locally, if another service already occupies port 80, start this Compose project with `HTTP_PORT=8081 docker compose up -d` and test using that port; production should publish port 80 behind the TLS terminator.

In the assistance project's `.env`, set `LINKEDIN_REDIRECT_URI=https://api.qamsarizadeh.ir/api/v1/linkedin/callback` and `PAIOS_FRONTEND_URL=https://api.qamsarizadeh.ir`; register that exact HTTPS callback URL in the LinkedIn Developer app. The assistance frontend must use `PAIOS_PUBLIC_API_URL=https://api.qamsarizadeh.ir`. To deploy, bring up this CV Compose project first to create the ingress network, then bring up the assistance Compose project. The CV nginx can start before the assistance containers; Docker DNS resolves their aliases when they become available.
