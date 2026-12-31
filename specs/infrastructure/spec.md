# Feature Specification: Shared Infrastructure, Kubernetes, Ingress & CI/CD

**Feature Branch**: `infra-platform`  
**Status**: Approved for Implementation  
**Owner**: `infrastructure/`, `docker/`, `.github/workflows/`

## 1. Purpose & Scope

Provide production-ready, maintainable, least-privilege infrastructure-as-code for deploying both independent applications (`qamsarizadeh.ir` and `assistance.qamsarizadeh.ir`) on Kubernetes with NGINX Ingress Controller, cert-manager + Let's Encrypt TLS, Kustomize overlays (staging & production), non-root Docker images, and path-filtered GitHub Actions CI/CD pipelines.

## 2. Routing & Networking Requirements

- **Production Hosts**:
  - `qamsarizadeh.ir` (and optional `www.qamsarizadeh.ir` redirect):
    - `/` → `cv-service:3000`
    - `/api/`, `/admin/`, `/static/`, `/media/` → `cv-backend-service:8000`
  - `assistance.qamsarizadeh.ir`:
    - `/` → `assistance-service:3000`
- **Staging Hosts**:
  - `staging.qamsarizadeh.ir` → staging `cv-service:3000` (and `/api/`, `/admin/`, `/static/`, `/media/` → `cv-backend-service:8000`)
  - `staging-assistance.qamsarizadeh.ir` → staging `assistance-service:3000`
- **TLS & Redirects**:
  - All hosts enforce HTTPS via cert-manager `ClusterIssuer` (`letsencrypt-prod` and `letsencrypt-staging`).
  - HTTP (port 80) redirects automatically to HTTPS (301/308) via NGINX Ingress annotation `ssl-redirect: "true"`.
  - Independent TLS Secrets per host/environment (`cv-tls`, `assistance-tls`).
- **Namespace Isolation**:
  - Production: `qamsari-cv-prod` and `qamsari-assistance-prod` (or `qamsari-prod` with strict NetworkPolicies; using dedicated namespaces per app per environment ensures strong blast-radius isolation).
  - Staging: `qamsari-cv-staging` and `qamsari-assistance-staging`.

## 3. Kubernetes Workload Requirements

- Every Deployment MUST define:
  - RollingUpdate strategy (`maxUnavailable: 0`, `maxSurge: 1` where compatible with storage)
  - Readiness probe and Liveness probe against dedicated `/health` endpoints
  - Resource `requests` and `limits`
  - Non-root `securityContext` (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: drop: ["ALL"]`)
  - `automountServiceAccountToken: false` and dedicated minimal `ServiceAccount`
  - `imagePullPolicy: IfNotPresent` (immutable SHA/version tags recommended)
- Persistent storage (PVC) for CV SQLite DB and uploaded media (`ReadWriteOnce`, `strategy: Recreate` only if single-replica SQLite RWO requires it; documented clearly with Postgres upgrade note for multi-replica HA).
- Secrets MUST be templated as `*.example` or managed via External Secrets / Sealed Secrets / CI-injected K8s Secrets—never committed with real credentials.

## 4. Containerization Requirements

- `docker/cv-frontend.Dockerfile`: Multi-stage Next.js standalone build on `node:22-alpine`, non-root user (`1001`).
- `docker/cv-backend.Dockerfile`: Multi-stage Python 3.12-slim build with Gunicorn, non-root user (`1001`), writable volume mounts `/data` and `/app/media`.
- `docker/assistance.Dockerfile`: Multi-stage Next.js standalone build on `node:22-alpine`, non-root user (`1001`).
- `docker-compose.yml`: Updated for local monorepo development referencing the new `apps/cv/` and `apps/assistance/` paths.

## 5. CI/CD Requirements (GitHub Actions)

- Independent workflows:
  - `.github/workflows/cv.yml`: Triggers on changes in `apps/cv/**`, `docker/cv-*.Dockerfile`, or manual dispatch. Runs Django tests, frontend lint/typecheck/tests/build, builds & pushes CV Docker images to GHCR, and optionally deploys to staging/production via `kubectl`.
  - `.github/workflows/assistance.yml`: Triggers on changes in `apps/assistance/**`, `docker/assistance.Dockerfile`, or manual dispatch. Runs lint/typecheck/tests/build, builds & pushes Assistance Docker image to GHCR, and optionally deploys to staging/production.
  - `.github/workflows/infrastructure.yml`: Triggers on changes in `infrastructure/**`, `docker/**`, `.github/workflows/**`. Validates YAML syntax, Kustomize build (via downloaded `kustomize` in CI), and runs container/dependency security checks (`trivy` / config checks).
- Least-privilege `permissions:` block on every workflow.
- Zero secrets printed in logs.

## 6. Security & Backup Strategy

- Security headers configured via NGINX Ingress snippets and application headers.
- Dependency checks (`npm audit --audit-level=high`, `pip-audit` or equivalent advisories in CI).
- NetworkPolicy templates restricting pod-to-pod traffic.
- Documented backup & restore strategy (`scripts/backup-cv.sh` + CronJob template) for CV SQLite/media PVC.
