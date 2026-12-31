# Personal CV & Assistance Platform

Monorepo housing two independent, production-ready web applications managed with **Spec Kit (Spec-Driven Development)**, containerized with non-root **Docker** images, and deployed via **Kubernetes + NGINX Ingress + cert-manager + GitHub Actions**.

| Application | Domain | Service | Stack |
| --- | --- | --- | --- |
| **CV & Portfolio** (`apps/cv`) | `https://qamsarizadeh.ir` | `cv-service:3000` + `cv-backend-service:8000` | Next.js 16, TypeScript, Tailwind CSS 4, Django 5.2/DRF |
| **Assistance Portal** (`apps/assistance`) | `https://assistance.qamsarizadeh.ir` | `assistance-service:3000` | Next.js 16, TypeScript, Tailwind CSS 4 |

## Repository Structure

```text
/
  apps/
    cv/
      frontend/          # Next.js 16 portfolio & CV UI
      backend/           # Django 5.2 + DRF CMS & API
      assets/            # Resume HTML/CSS sources, portrait, PDFs
    assistance/          # Independent Assistance web application
  specs/
    cv/                  # Spec Kit spec.md, plan.md, tasks.md
    assistance/          # Spec Kit spec.md, plan.md, tasks.md
    infrastructure/      # Spec Kit spec.md, plan.md, tasks.md
  .specify/
    memory/constitution.md
  infrastructure/
    kubernetes/
      base/{cv,assistance}/
      overlays/{staging,production}/{cv,assistance}/
    ingress/
    cert-manager/
  docker/                # Non-root Dockerfiles & entrypoints
  .github/workflows/     # Path-filtered CI/CD pipelines
  docs/                  # Architecture, K8s, TLS, CI/CD, troubleshooting
  scripts/               # Validation, backup & deploy helpers
  docker-compose.yml     # Local multi-service development stack
  CONTRIBUTING.md
```

## Quick Start (Local Development)

### Using Docker Compose

```bash
cp .env.example .env
# Edit .env with strong local values (DJANGO_SECRET_KEY, DJANGO_SUPERUSER_PASSWORD, ASSISTANCE_ADMIN_TOKEN)
docker compose up -d --build
```

- CV site: `http://localhost` (backend health: `http://localhost/api/v1/health/`)
- Assistance site: `http://localhost:3001` (health: `http://localhost:3001/api/health`)

### Running Apps Directly

- **CV Backend**:
  ```bash
  cd apps/cv/backend
  .venv/bin/python manage.py migrate
  .venv/bin/python manage.py runserver
  ```
- **CV Frontend**:
  ```bash
  cd apps/cv/frontend
  npm run dev
  ```
- **Assistance App**:
  ```bash
  cd apps/assistance
  npm install
  npm run dev   # http://localhost:3001
  ```

## Documentation Index

- [Architecture & Spec Kit Workflow](docs/architecture.md)
- [Kubernetes, Ingress, DNS & TLS](docs/deployment-kubernetes.md)
- [CI/CD, Security & Backups](docs/cicd-and-security.md)
- [Troubleshooting & Rollback](docs/troubleshooting.md)
- [Legacy Compose Deployment Notes](DEPLOY.md)
