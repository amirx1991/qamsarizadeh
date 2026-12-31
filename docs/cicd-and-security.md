# CI/CD, Security & Backup Strategy

## GitHub Actions Workflows

| Workflow | Trigger Paths | Purpose |
| --- | --- | --- |
| `.github/workflows/cv.yml` | `apps/cv/**`, `docker/cv-*.Dockerfile` | Django checks/tests, frontend lint/typecheck/tests/build, GHCR push, K8s deploy |
| `.github/workflows/assistance.yml` | `apps/assistance/**`, `docker/assistance.Dockerfile` | Lint/typecheck/tests/build, GHCR push, K8s deploy |
| `.github/workflows/infrastructure.yml` | `infrastructure/**`, `docker/**`, `scripts/**` | YAML validator + `kustomize build` across all bases/overlays |
| `.github/workflows/production-release.yml` | Tags `v*.*.*` or manual `workflow_dispatch` | Gated production release pipeline with immutable tags, auto-rollback on failed rollout, and live health smoke checks |

### Required GitHub Repository Configuration

- **Variables**:
  - `ENABLE_K8S_DEPLOY`: Set to `true` once cluster kubeconfig is configured.
- **Secrets (per Environment: `staging`, `production`)**:
  - `KUBE_CONFIG_DATA`: Base64-encoded kubeconfig scoped to the target namespaces.

## Security Controls

- **Non-root containers**: All three runtime Dockerfiles drop to UID/GID `1001`.
- **Kubernetes PodSecurity**: `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, `seccompProfile: RuntimeDefault`, `automountServiceAccountToken: false`.
- **Security Headers**: Applied both in Next.js/Django and at the NGINX Ingress edge (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS).
- **Dependency Audits**: `npm audit --audit-level=high` and `pip-audit` execute in CI.
- **Fail-Closed Operator API**: `apps/assistance` returns `503` when `ASSISTANCE_ADMIN_TOKEN` is unset and `401` on invalid bearer tokens.

## Backup & Restore (CV Persistent Data)

- Automated daily SQLite backup template: `infrastructure/kubernetes/base/cv/backup-cronjob.yaml`.
- On-demand backup script:
  ```bash
  ./scripts/backup-cv.sh qamsari-cv-prod ./backups
  ```
- For multi-replica HA, switch `cv-backend` from SQLite to managed PostgreSQL via `DATABASE_URL` and add `psycopg[binary]` to `apps/cv/backend/requirements.txt`.
